-- Broadcast a minimal, non-sensitive notification for every WhatsApp table mutation.
-- Public channel is intentional for the no-user-auth frontend architecture.
-- The payload contains table/operation metadata only; it never includes row data.
begin;

create or replace function public.whatsapp_broadcast_inbox_table_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $function$
begin
  perform realtime.send(
    jsonb_build_object(
      'table', TG_TABLE_NAME,
      'operation', TG_OP,
      'occurred_at', clock_timestamp()
    ),
    'inbox_update',
    'whatsapp-inbox',
    false
  );

  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$function$;

revoke all on function public.whatsapp_broadcast_inbox_table_change() from public, anon, authenticated;

drop trigger if exists whatsapp_contacts_broadcast_inbox_change on public.whatsapp_contacts;
create trigger whatsapp_contacts_broadcast_inbox_change
after insert or update or delete on public.whatsapp_contacts
for each row execute function public.whatsapp_broadcast_inbox_table_change();

drop trigger if exists whatsapp_messages_broadcast_inbox_change on public.whatsapp_messages;
create trigger whatsapp_messages_broadcast_inbox_change
after insert or update or delete on public.whatsapp_messages
for each row execute function public.whatsapp_broadcast_inbox_table_change();

drop trigger if exists whatsapp_message_statuses_broadcast_inbox_change on public.whatsapp_message_statuses;
create trigger whatsapp_message_statuses_broadcast_inbox_change
after insert or update or delete on public.whatsapp_message_statuses
for each row execute function public.whatsapp_broadcast_inbox_table_change();

drop trigger if exists whatsapp_message_media_broadcast_inbox_change on public.whatsapp_message_media;
create trigger whatsapp_message_media_broadcast_inbox_change
after insert or update or delete on public.whatsapp_message_media
for each row execute function public.whatsapp_broadcast_inbox_table_change();

drop trigger if exists whatsapp_settings_broadcast_inbox_change on public.whatsapp_settings;
create trigger whatsapp_settings_broadcast_inbox_change
after insert or update or delete on public.whatsapp_settings
for each row execute function public.whatsapp_broadcast_inbox_table_change();

commit;
