create schema ks;
revoke all on schema ks from public, anon, authenticated;
create table ks.staff(uid uuid primary key references auth.users on delete cascade,
 centre text check(centre in ('Lucknow Mandi','Basti Mandi','Gorakhpur Mandi')));
-- Only a database administrator can assign staff. NULL centre means administrator.
create table ks.tickets(
 id serial primary key, owner uuid not null, farmer text not null check(length(trim(farmer)) between 1 and 50),
 centre text not null check(centre in ('Lucknow Mandi','Basti Mandi','Gorakhpur Mandi')),
 crop text not null check(crop in ('Wheat','Paddy','Maize','Mustard')),
 day date not null,slot text not null check(slot in ('09:00','11:00','13:00','15:00')),
 quantity int not null check(quantity between 1 and 1000),status text not null default 'Booked',
 grade text,weight int,rate int,reference text unique,updated timestamptz default now());
alter table ks.staff enable row level security;
alter table ks.tickets enable row level security;
create unique index single_service on ks.tickets(centre) where status='Serving';
create unique index booking on ks.tickets(owner,centre,day,slot) where status!='Cancelled';
create index queue on ks.tickets(centre,day,slot,id);
create function public.ks_queue(b jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); a text:=b->>'action'; c text:=b->>'centre'; target int; t ks.tickets;
 assigned text; admin boolean; result jsonb; d date; s text:=b->>'slot';
begin
 if u is null then raise exception 'Sign in required'; end if;
 select centre into assigned from ks.staff where uid=u;
 admin:=found and assigned is null;
 if a='list' then
 select coalesce(jsonb_agg(to_jsonb(q)-'owner' order by day,slot,id),'[]') into result from ks.tickets q
 where admin or centre=assigned or (assigned is null and owner=u);
 return jsonb_build_object('rows',result,'role',case when admin then 'Admin' when assigned is not null then 'Operator' else 'Farmer' end,'centre',assigned);
 end if;
 if a='book' and assigned is null then
 d:=(b->>'day')::date;
 if d+ s::time <= now() at time zone 'Asia/Kolkata' or d>(now() at time zone 'Asia/Kolkata')::date+31 then raise exception 'Select a future slot within 31 days'; end if;
 perform pg_advisory_xact_lock(hashtext(c));
 if (select count(*) from ks.tickets where centre=c and day=d and slot=s and status!='Cancelled')>=10 then raise exception 'Slot is full'; end if;
 insert into ks.tickets(owner,farmer,centre,crop,day,slot,quantity) values(u,trim(b->>'farmer'),c,b->>'crop',d,s,(b->>'quantity')::int) returning id into target;
 else
 target:=(b->>'id')::int;
 select * into t from ks.tickets where id=target for update;
 if not found then raise exception 'Action unavailable';end if;
 if a='cancel' and t.status='Booked' and (admin or (assigned is null and t.owner=u)) then
 update ks.tickets set status='Cancelled',updated=now() where id=target;
 elsif a='call' and (admin or t.centre=assigned) and t.status='Booked' and t.day<=(now() at time zone 'Asia/Kolkata')::date
 and target=(select id from ks.tickets where centre=t.centre and status='Booked' order by day,slot,id limit 1) then
 update ks.tickets set status='Serving',updated=now() where id=target;
 elsif a='weigh' and (admin or t.centre=assigned) and t.status='Serving' and b->>'grade' in ('A','B','C')
 and (b->>'weight')::int between 1 and 100000 and (b->>'rate')::int between 1 and 100000 then
 update ks.tickets set status='Payment pending',grade=b->>'grade',weight=(b->>'weight')::int,rate=(b->>'rate')::int,updated=now() where id=target;
 elsif a='paid' and admin and t.status='Payment pending' and b->>'reference' ~ '^[-a-zA-Z0-9_]{3,40}$' then
 update ks.tickets set status='Paid',reference=b->>'reference',updated=now() where id=target;
 else raise exception 'Action unavailable';end if;
 end if;
 return jsonb_build_object('id',target);
exception when unique_violation then raise exception 'Duplicate booking, active service or payment reference';
end $$;
revoke all on function public.ks_queue(jsonb) from public,anon;
grant execute on function public.ks_queue(jsonb) to authenticated;
