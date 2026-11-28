import { supabase } from "./supabase-client.js";

const SUPABASE_URL = "https://bkyqbbigfvfaobblxziu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HIzGXC7XaboKJQzF8sztiQ_Qoh4B4Gr";
const INBOX_URL = SUPABASE_URL + "/functions/v1/whatsapp-get-inbox";
const SEND_URL = SUPABASE_URL + "/functions/v1/whatsapp-send-message";
const PAGE_SIZE = 50;
const POLL_INTERVAL = 15000;

const el = (id) => document.getElementById(id);
const state = {
  account: null,
  conversations: [],
  listCursor: null,
  listHasMore: false,
  selectedContact: null,
  messages: [],
  detailCursor: null,
  detailHasMore: false,
  loadingOlder: false,
  sending: false,
  pollHandle: null,
  realtimeChannel: null,
  realtimeConnected: false,
  refreshTimer: null,
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function initials(contact) {
  const label = contact?.profile_name || contact?.wa_id || "?";
  return label.trim().slice(0, 1).toUpperCase();
}

function contactName(contact) {
  return contact?.profile_name?.trim() || contact?.wa_id || "Kontak";
}

function formatTime(value, includeDate = false) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay && !includeDate) {
    return new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(date);
  }
  if (!includeDate && date.getFullYear() === now.getFullYear()) {
    return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(date);
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
    ...(includeDate ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

function messagePreview(message) {
  if (!message) return "Belum ada pesan";
  if (message.message_content) return message.message_content;
  const types = {
    image: "Foto", video: "Video", audio: "Pesan suara",
    document: "Dokumen", sticker: "Stiker", location: "Lokasi",
    contacts: "Kontak", interactive: "Pesan interaktif",
  };
  return types[message.message_type] || "Pesan";
}

function encodeInboxCursor(cursor) {
  return btoa(JSON.stringify(cursor)).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/g, "");
}

function decodeInboxCursor(value, mode) {
  if (!value) return null;
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    const parsed = JSON.parse(atob(padded));
    if (!parsed || parsed.mode !== mode || typeof parsed.timestamp !== "string" || !Number.isFinite(Date.parse(parsed.timestamp)) || typeof parsed.id !== "string") throw new Error("INVALID_CURSOR");
    if (mode === "list" && (!Array.isArray(parsed.seen) || !parsed.seen.every((id) => typeof id === "string"))) throw new Error("INVALID_CURSOR");
    return parsed;
  } catch { throw new Error("Cursor pagination tidak valid."); }
}

async function getInboxAccount() {
  const { data, error } = await supabase.from("whatsapp_settings").select("id, name, phone_number_id").eq("is_active", true).limit(2);
  if (error) throw new Error("Gagal membaca pengaturan akun: " + error.message);
  if (!data || data.length !== 1) throw new Error("Harus ada tepat satu akun WhatsApp yang aktif.");
  return data[0];
}

async function requestInbox(params) {
  const account = await getInboxAccount();
  const mode = params.mode;
  const limit = Math.min(100, Math.max(1, Number(params.limit) || PAGE_SIZE));
  if (mode === "list") {
    const cursor = decodeInboxCursor(params.cursor, "list");
    const alreadySeen = new Set(cursor?.seen || []);
    const localSeen = new Set();
    const conversations = [];
    let scanCursor = cursor;
    let hasMore = false;
    while (conversations.length <= limit) {
      let query = supabase.from("whatsapp_messages")
        .select("id, contact_id, message_id, direction, message_type, message_content, message_timestamp, status")
        .eq("account_id", account.id).eq("phone_number_id", account.phone_number_id)
        .order("message_timestamp", { ascending: false }).order("id", { ascending: false }).limit(1000);
      if (scanCursor) query = query.or("message_timestamp.lt." + scanCursor.timestamp + ",and(message_timestamp.eq." + scanCursor.timestamp + ",id.lt." + scanCursor.id + ")");
      const excluded = [...alreadySeen, ...localSeen];
      if (excluded.length) query = query.not("contact_id", "in", "(" + excluded.join(",") + ")");
      const { data, error } = await query;
      if (error) throw new Error("Gagal membaca daftar percakapan: " + error.message);
      const rows = data || [];
      for (const message of rows) {
        if (alreadySeen.has(message.contact_id) || localSeen.has(message.contact_id)) continue;
        localSeen.add(message.contact_id);
        conversations.push(message);
        if (conversations.length > limit) { hasMore = true; break; }
      }
      if (hasMore || rows.length < 1000) break;
      const last = rows[rows.length - 1];
      scanCursor = { mode: "list", timestamp: new Date(last.message_timestamp).toISOString(), id: last.id, seen: [] };
    }
    const page = conversations.slice(0, limit);
    const contactIds = page.map((item) => item.contact_id);
    let contactsById = new Map();
    if (contactIds.length) {
      const { data: contacts, error } = await supabase.from("whatsapp_contacts")
        .select("id, wa_id, profile_name").eq("account_id", account.id)
        .eq("phone_number_id", account.phone_number_id).in("id", contactIds);
      if (error) throw new Error("Gagal membaca kontak: " + error.message);
      contactsById = new Map((contacts || []).map((contact) => [contact.id, contact]));
    }
    const result = page.flatMap((message) => {
      const contact = contactsById.get(message.contact_id);
      if (!contact) return [];
      return [{ contact, last_message: { id: message.id, message_id: message.message_id, direction: message.direction, message_type: message.message_type, message_content: message.message_content, timestamp: message.message_timestamp, status: message.status } }];
    });
    const last = page[page.length - 1];
    const nextCursor = hasMore && last ? encodeInboxCursor({ mode: "list", timestamp: new Date(last.message_timestamp).toISOString(), id: last.id, seen: [...alreadySeen, ...page.map((item) => item.contact_id)] }) : null;
    return { success: true, mode: "list", account, conversations: result, pagination: { next_cursor: nextCursor, has_more: hasMore } };
  }
  if (mode !== "detail" || !params.contact_id) throw new Error("Permintaan detail percakapan tidak valid.");
  const contactId = params.contact_id;
  const { data: contact, error: contactError } = await supabase.from("whatsapp_contacts")
    .select("id, wa_id, profile_name").eq("id", contactId).eq("account_id", account.id)
    .eq("phone_number_id", account.phone_number_id).maybeSingle();
  if (contactError) throw new Error("Gagal membaca kontak: " + contactError.message);
  if (!contact) throw new Error("Kontak tidak ditemukan.");
  const cursor = decodeInboxCursor(params.cursor, "detail");
  let query = supabase.from("whatsapp_messages")
    .select("id, contact_id, message_id, direction, message_type, message_content, message_timestamp, status, status_updated_at, error_code, error_message, context_message_id, raw_message, whatsapp_message_statuses(status, status_timestamp, recipient_wa_id, error_code, error_title, error_message), whatsapp_message_media(id, media_id, mime_type, filename, sha256, size_bytes, caption, storage_bucket, storage_path)")
    .eq("account_id", account.id).eq("phone_number_id", account.phone_number_id).eq("contact_id", contactId)
    .order("message_timestamp", { ascending: false }).order("id", { ascending: false }).limit(limit + 1);
  if (cursor) query = query.or("message_timestamp.lt." + cursor.timestamp + ",and(message_timestamp.eq." + cursor.timestamp + ",id.lt." + cursor.id + ")");
  const { data, error } = await query;
  if (error) throw new Error("Gagal membaca riwayat pesan: " + error.message);
  const rows = data || [];
  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);
  const oldest = page[page.length - 1];
  const nextCursor = hasMore && oldest ? encodeInboxCursor({ mode: "detail", timestamp: new Date(oldest.message_timestamp).toISOString(), id: oldest.id }) : null;
  const messages = page.reverse().map((message) => ({
    id: message.id, message_id: message.message_id, direction: message.direction, message_type: message.message_type,
    message_content: message.message_content, timestamp: message.message_timestamp, status: message.status,
    status_updated_at: message.status_updated_at, context_message_id: message.context_message_id,
    error: message.error_code || message.error_message ? { code: message.error_code || null, message: message.error_message || null } : null,
    statuses: (message.whatsapp_message_statuses || []).map((item) => ({ status: item.status, status_timestamp: item.status_timestamp, recipient_wa_id: item.recipient_wa_id || null, error_code: item.error_code || null, error_title: item.error_title || null, error_message: item.error_message || null })).sort((a, b) => Date.parse(a.status_timestamp) - Date.parse(b.status_timestamp)),
    media: (message.whatsapp_message_media || []).map((item) => ({ id: item.id, media_id: item.media_id || null, mime_type: item.mime_type || null, file_name: item.filename || null, sha256: item.sha256 || null, file_size: item.size_bytes || null, caption: item.caption || null, storage_bucket: item.storage_bucket || null, storage_path: item.storage_path || null, ...(item.storage_bucket && item.storage_path ? { url: supabase.storage.from(item.storage_bucket).getPublicUrl(item.storage_path).data.publicUrl } : {}) })),
  }));
  // Keep media retrieval on the existing server function so private storage objects
  // continue to receive short-lived signed URLs. Message/contact/status data above
  // is read directly from the public tables.
  if (messages.some((message) => message.media.some((media) => media.storage_bucket && media.storage_path))) {
    const mediaRequest = new URL(INBOX_URL);
    mediaRequest.searchParams.set("mode", "detail");
    mediaRequest.searchParams.set("contact_id", contactId);
    mediaRequest.searchParams.set("limit", String(limit));
    if (params.cursor) mediaRequest.searchParams.set("cursor", params.cursor);
    const response = await fetch(mediaRequest, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } });
    const payload = await response.json().catch(() => ({}));
    if (response.ok && payload.success === true) {
      const signedUrls = new Map();
      for (const item of payload.messages || []) {
        for (const media of item.media || []) if (media.id && media.url) signedUrls.set(media.id, media.url);
      }
      for (const message of messages) {
        for (const media of message.media) if (signedUrls.has(media.id)) media.url = signedUrls.get(media.id);
      }
    }
  }
  return { success: true, mode: "detail", account, contact, messages, pagination: { next_cursor: nextCursor, has_more: hasMore } };
}

function setConnection(connected, label) {
  el("connection-dot").classList.toggle("online", connected);
  el("connection-label").textContent = label;
}

function showNotice(message, isError = false) {
  const previous = document.querySelector(".notice");
  if (previous) previous.remove();
  const notice = document.createElement("div");
  notice.className = "notice" + (isError ? " error" : "");
  notice.textContent = message;
  const panel = el("chat-panel");
  panel.insertBefore(notice, el("composer").classList.contains("hidden") ? null : el("composer"));
  window.setTimeout(() => notice.remove(), 6500);
}

function renderConversations() {
  const query = el("search").value.trim().toLowerCase();
  const filtered = state.conversations.filter(({ contact }) => {
    return contactName(contact).toLowerCase().includes(query) ||
      String(contact.wa_id || "").toLowerCase().includes(query);
  });
  const list = el("conversation-list");

  if (!filtered.length) {
    list.innerHTML = '<div class="empty"><div class="empty-icon">⌕</div><strong>Tidak ada percakapan</strong><span>' +
      (query ? "Coba kata pencarian lain." : "Pesan masuk akan tampil di sini.") + "</span></div>";
    return;
  }

  list.innerHTML = filtered.map(({ contact, last_message }) => {
    const active = state.selectedContact?.id === contact.id;
    return `<button class="conversation ${active ? "active" : ""}" data-contact-id="${escapeHtml(contact.id)}">
      <span class="avatar">${escapeHtml(initials(contact))}</span>
      <span class="conversation-main">
        <span class="conversation-top">
          <span class="conversation-name">${escapeHtml(contactName(contact))}</span>
          <span class="conversation-time">${escapeHtml(formatTime(last_message?.timestamp))}</span>
        </span>
        <span class="conversation-preview">${escapeHtml(messagePreview(last_message))}</span>
      </span>
    </button>`;
  }).join("");

  list.querySelectorAll("[data-contact-id]").forEach((button) => {
    button.addEventListener("click", () => openConversation(button.dataset.contactId));
  });

  if (state.listHasMore) {
    const more = document.createElement("button");
    more.className = "load-older";
    more.textContent = "Muat percakapan sebelumnya";
    more.addEventListener("click", loadMoreConversations);
    list.append(more);
  }
}

async function loadConversations({ append = false } = {}) {
  const payload = await requestInbox({
    mode: "list",
    limit: PAGE_SIZE,
    ...(append && state.listCursor ? { cursor: state.listCursor } : {}),
  });
  state.account = payload.account;
  const incoming = payload.conversations || [];
  if (append) {
    const existing = new Set(state.conversations.map((item) => item.contact.id));
    state.conversations.push(...incoming.filter((item) => !existing.has(item.contact.id)));
  } else {
    state.conversations = incoming;
  }
  state.listCursor = payload.pagination?.next_cursor || null;
  state.listHasMore = Boolean(payload.pagination?.has_more);
  el("account-label").textContent = state.account?.name || "WhatsApp Inbox";
  renderConversations();
}

async function loadMoreConversations() {
  if (!state.listCursor) return;
  try {
    await loadConversations({ append: true });
  } catch (error) {
    showNotice(error.message, true);
  }
}

function conversationTime(item) {
  const value = new Date(item.last_message?.timestamp || 0).getTime();
  return Number.isFinite(value) ? value : 0;
}

async function refreshConversations() {
  const payload = await requestInbox({ mode: "list", limit: PAGE_SIZE });
  state.account = payload.account;
  const incoming = payload.conversations || [];
  const merged = new Map(state.conversations.map((item) => [item.contact.id, item]));
  incoming.forEach((item) => merged.set(item.contact.id, item));
  state.conversations = [...merged.values()].sort((a, b) => conversationTime(b) - conversationTime(a));
  state.listCursor = payload.pagination?.next_cursor || null;
  state.listHasMore = Boolean(payload.pagination?.has_more);
  el("account-label").textContent = state.account?.name || "WhatsApp Inbox";
  renderConversations();
}

function renderMedia(media) {
  if (!media?.url) {
    return '<div class="bubble-content">Lampiran' +
      (media?.file_name ? ": " + escapeHtml(media.file_name) : "") + " (pratinjau tidak tersedia)</div>";
  }
  const url = escapeHtml(media.url);
  const mime = String(media.mime_type || "");
  if (mime.startsWith("image/")) return `<a href="${url}" target="_blank" rel="noopener"><img class="media" src="${url}" alt="Lampiran gambar" loading="lazy"></a>`;
  if (mime.startsWith("video/")) return `<video class="media" src="${url}" controls preload="metadata"></video>`;
  if (mime.startsWith("audio/")) return `<audio class="media" src="${url}" controls preload="metadata"></audio>`;
  return `<a class="media-link" href="${url}" target="_blank" rel="noopener">${escapeHtml(media.file_name || "Buka lampiran")}</a>`;
}

function statusLabel(status) {
  const labels = {
    pending: "Menunggu", sent: "Terkirim", delivered: "Terkirim", read: "Dibaca",
    failed: "Gagal", received: "Diterima", unknown: "",
  };
  return labels[status] || "";
}

function renderMessage(message) {
  const outgoing = message.direction === "outbound";
  const content = message.message_content
    ? `<div class="bubble-content">${escapeHtml(message.message_content)}</div>`
    : "";
  const media = (message.media || []).map(renderMedia).join("");
  const error = message.error?.message
    ? `<div class="bubble-content" style="color:#a12b25;margin-top:5px">${escapeHtml(message.error.message)}</div>`
    : "";
  const status = outgoing ? statusLabel(message.status) : "";
  return `<div class="bubble-row ${outgoing ? "outbound" : "inbound"}" data-message-id="${escapeHtml(message.id)}">
    <div class="bubble">
      ${media}${content || (!media ? '<div class="bubble-content">Pesan tidak memiliki teks.</div>' : "")}${error}
      <div class="bubble-meta"><span>${escapeHtml(formatTime(message.timestamp, true))}</span>
      ${status ? `<span class="status" title="${escapeHtml(message.status)}">${escapeHtml(status)} ${message.status === "read" ? "✓✓" : message.status === "delivered" ? "✓✓" : message.status === "sent" ? "✓" : ""}</span>` : ""}
      </div>
    </div>
  </div>`;
}

function renderMessages({ prepend = false } = {}) {
  const container = el("messages");
  const olderButton = state.detailHasMore
    ? '<button class="load-older" id="load-older-messages">Muat pesan sebelumnya</button>'
    : "";
  const messageHtml = state.messages.map(renderMessage).join("");
  container.innerHTML = olderButton + (messageHtml || '<div class="empty"><strong>Belum ada pesan</strong><span>Riwayat pesan kontak ini kosong.</span></div>');
  const older = el("load-older-messages");
  if (older) older.addEventListener("click", loadOlderMessages);
  if (!prepend) container.scrollTop = container.scrollHeight;
}

function showChat(contact) {
  state.selectedContact = contact;
  el("inbox").classList.add("chat-open");
  el("chat-empty").classList.add("hidden");
  el("chat-header").classList.remove("hidden");
  el("messages").classList.remove("hidden");
  el("composer").classList.remove("hidden");
  el("chat-avatar").textContent = initials(contact);
  el("chat-name").textContent = contactName(contact);
  el("chat-phone").textContent = contact.wa_id || "";
  renderConversations();
}

async function openConversation(contactId) {
  const entry = state.conversations.find((item) => item.contact.id === contactId);
  if (!entry) return;
  showChat(entry.contact);
  state.messages = [];
  state.detailCursor = null;
  state.detailHasMore = false;
  el("messages").innerHTML = '<div class="empty"><strong>Memuat pesan</strong></div>';
  try {
    const payload = await requestInbox({ mode: "detail", contact_id: contactId, limit: PAGE_SIZE });
    if (state.selectedContact?.id !== contactId) return;
    state.selectedContact = payload.contact || entry.contact;
    state.messages = payload.messages || [];
    state.detailCursor = payload.pagination?.next_cursor || null;
    state.detailHasMore = Boolean(payload.pagination?.has_more);
    el("chat-name").textContent = contactName(state.selectedContact);
    el("chat-avatar").textContent = initials(state.selectedContact);
    el("chat-phone").textContent = state.selectedContact.wa_id || "";
    renderMessages();
  } catch (error) {
    el("messages").innerHTML = "";
    showNotice(error.message, true);
  }
}

async function loadOlderMessages() {
  if (!state.detailCursor || state.loadingOlder || !state.selectedContact) return;
  state.loadingOlder = true;
  const container = el("messages");
  const oldHeight = container.scrollHeight;
  const contactId = state.selectedContact.id;
  try {
    const payload = await requestInbox({
      mode: "detail", contact_id: contactId, limit: PAGE_SIZE, cursor: state.detailCursor,
    });
    if (state.selectedContact?.id !== contactId) return;
    const existing = new Set(state.messages.map((message) => message.id));
    const older = (payload.messages || []).filter((message) => !existing.has(message.id));
    state.messages = [...older, ...state.messages];
    state.detailCursor = payload.pagination?.next_cursor || null;
    state.detailHasMore = Boolean(payload.pagination?.has_more);
    renderMessages({ prepend: true });
    container.scrollTop = container.scrollHeight - oldHeight;
  } catch (error) {
    showNotice(error.message, true);
  } finally {
    state.loadingOlder = false;
  }
}

async function sendMessage() {
  const input = el("message-input");
  const message = input.value.trim();
  if (!message || state.sending || !state.selectedContact || !state.account?.phone_number_id) return;

  state.sending = true;
  el("send-btn").disabled = true;
  input.disabled = true;
  const requestId = crypto.randomUUID();
  try {
    const response = await fetch(SEND_URL, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone_number_id: state.account.phone_number_id,
        to: state.selectedContact.wa_id,
        message,
        client_request_id: requestId,
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success !== true) {
      const detail = payload.details?.error?.message || payload.details?.error?.error_user_msg;
      throw new Error([payload.error || "Pesan gagal dikirim.", detail].filter(Boolean).join(" — "));
    }
    input.value = "";
    input.style.height = "auto";
    await refreshSelectedConversation();
    await refreshConversations();
    if (payload.delivery_unknown || payload.saved_message?.status === "pending") {
      showNotice("Pesan tersimpan dengan status menunggu. Jangan kirim ulang sebelum statusnya diperiksa.");
    }
  } catch (error) {
    showNotice(error.message, true);
  } finally {
    state.sending = false;
    el("send-btn").disabled = false;
    input.disabled = false;
    input.focus();
  }
}

async function refreshSelectedConversation() {
  const contactId = state.selectedContact?.id;
  if (!contactId) return;
  const container = el("messages");
  const previousScrollTop = container.scrollTop;
  const wasNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 120;
  const payload = await requestInbox({ mode: "detail", contact_id: contactId, limit: PAGE_SIZE });
  if (state.selectedContact?.id !== contactId) return;
  const merged = new Map(state.messages.map((message) => [message.id, message]));
  (payload.messages || []).forEach((message) => merged.set(message.id, message));
  state.messages = [...merged.values()].sort((a, b) => {
    const timeDifference = new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime();
    return timeDifference || String(a.id).localeCompare(String(b.id));
  });
  state.detailCursor = payload.pagination?.next_cursor || null;
  state.detailHasMore = Boolean(payload.pagination?.has_more);
  renderMessages();
  if (!wasNearBottom) container.scrollTop = previousScrollTop;
}

function returnToList() {
  el("inbox").classList.remove("chat-open");
}

async function refreshInbox() {
  try {
    await refreshConversations();
    if (!state.realtimeConnected) setConnection(true, "Terhubung · sinkronisasi cadangan");
    if (state.selectedContact) await refreshSelectedConversation();
  } catch (error) {
    if (!state.realtimeConnected) setConnection(false, "Realtime terputus · mencoba menyambung");
    if (!state.conversations.length) {
      el("conversation-list").innerHTML = '<div class="empty"><strong>Inbox belum dapat dimuat</strong><span>' +
        escapeHtml(error.message) + "</span></div>";
    }
  }
}

function stopPolling() {
  if (state.pollHandle) {
    window.clearInterval(state.pollHandle);
    state.pollHandle = null;
  }
}

function startPolling() {
  if (state.realtimeConnected || state.pollHandle) return;
  state.pollHandle = window.setInterval(refreshInbox, POLL_INTERVAL);
}

function scheduleRealtimeRefresh() {
  if (state.refreshTimer) window.clearTimeout(state.refreshTimer);
  state.refreshTimer = window.setTimeout(() => {
    state.refreshTimer = null;
    refreshInbox();
  }, 250);
}

function startRealtime() {
  if (state.realtimeChannel) return;
  const channel = supabase.channel("whatsapp-inbox-postgres-changes");
  ["whatsapp_contacts", "whatsapp_messages", "whatsapp_message_statuses", "whatsapp_message_media", "whatsapp_settings"].forEach((table) => {
    channel.on("postgres_changes", { event: "*", schema: "public", table }, scheduleRealtimeRefresh);
  });
  state.realtimeChannel = channel.subscribe((status) => {
    if (status === "SUBSCRIBED") {
      state.realtimeConnected = true;
      stopPolling();
      setConnection(true, "Realtime aktif");
      refreshInbox();
      return;
    }
    if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
      state.realtimeConnected = false;
      setConnection(false, "Realtime terputus · mode cadangan");
      startPolling();
    }
  });
}

el("search").addEventListener("input", renderConversations);
el("send-btn").addEventListener("click", sendMessage);
el("back-btn").addEventListener("click", returnToList);
el("message-input").addEventListener("input", (event) => {
  const input = event.currentTarget;
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 120) + "px";
});
el("message-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

refreshInbox();
startPolling();
startRealtime();
