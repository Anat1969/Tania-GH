-- לחיות תניא: one table for everything the three voices write (notes, questions, marks, plan, letters).
-- Open read, no direct writes: every write goes through a checked function. Soft delete only.
create table if not exists public.tanya_notes (
  id uuid primary key default gen_random_uuid(),
  ref text not null,
  seat text not null,
  kind text not null,
  body text not null default '',
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists tanya_notes_ref_idx on public.tanya_notes (ref) where deleted_at is null;
alter table public.tanya_notes enable row level security;
drop policy if exists tanya_notes_read on public.tanya_notes;
create policy tanya_notes_read on public.tanya_notes for select to anon, authenticated using (deleted_at is null);

create or replace function public.tanya_add(p_ref text, p_seat text, p_kind text, p_body text)
returns public.tanya_notes
language plpgsql security definer set search_path = public as $$
declare r public.tanya_notes;
begin
  if p_ref is null or not (p_ref ~ '^(la|sy|it|ik|ka):[0-9]{1,2}$' or p_ref in ('plan', 'letter')) then raise exception 'bad ref'; end if;
  if p_seat is null or p_seat not in ('anat', 'roni', 'bina') then raise exception 'bad seat'; end if;
  if p_kind is null or p_kind not in ('note', 'question', 'learned', 'lived', 'ai', 'plan', 'letter') then raise exception 'bad kind'; end if;
  if length(coalesce(p_body, '')) > 8000 then raise exception 'too long'; end if;
  if p_kind in ('note', 'question', 'ai', 'letter') and length(trim(coalesce(p_body, ''))) = 0 then raise exception 'empty'; end if;
  if (select count(*) from public.tanya_notes where created_at > now() - interval '1 minute') >= 60 then raise exception 'rate limit'; end if;

  if p_kind in ('learned', 'lived') then
    update public.tanya_notes set deleted_at = now()
      where ref = p_ref and seat = p_seat and kind = p_kind and deleted_at is null returning * into r;
    if found then return r; end if;
  elsif p_kind = 'plan' then
    update public.tanya_notes set deleted_at = now() where kind = 'plan' and deleted_at is null;
  end if;
  insert into public.tanya_notes (ref, seat, kind, body) values (p_ref, p_seat, p_kind, coalesce(p_body, '')) returning * into r;
  return r;
end $$;

create or replace function public.tanya_del(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.tanya_notes set deleted_at = now() where id = p_id and deleted_at is null and kind in ('note', 'question', 'ai', 'letter');
$$;

revoke all on function public.tanya_add(text, text, text, text) from public;
revoke all on function public.tanya_del(uuid) from public;
grant execute on function public.tanya_add(text, text, text, text) to anon, authenticated;
grant execute on function public.tanya_del(uuid) to anon, authenticated;
grant select on public.tanya_notes to anon, authenticated;
