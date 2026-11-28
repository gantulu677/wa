-- Grant full public CRUD access to all WhatsApp-prefixed tables.
-- RLS remains enabled; PUBLIC includes anon and authenticated roles.
begin;

do $$
declare
  t text;
  tables text[] := array[
    'whatsapp_contacts',
    'whatsapp_messages',
    'whatsapp_settings',
    'whatsapp_message_media',
    'whatsapp_message_statuses'
  ];
begin
  foreach t in array tables loop
    if to_regclass(format('public.%I', t)) is null then
      raise exception 'Required WhatsApp table public.% is missing', t;
    end if;
    execute format('drop policy if exists %I on public.%I', t || '_authenticated_access', t);
    execute format('drop policy if exists %I on public.%I', t || '_public_crud_access', t);
    execute format(
      'create policy %I on public.%I for all to public using (true) with check (true)',
      t || '_public_crud_access', t
    );
    execute format('grant select, insert, update, delete on table public.%I to public', t);
  end loop;
end
$$;

commit;
