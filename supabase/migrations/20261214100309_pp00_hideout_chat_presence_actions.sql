-- Encrypted, transient delivery for tabs without a working WebSocket.
alter table gather_private.hide_players add column in_background boolean not null default false;
create unlogged table gather_private.hide_delivery (
 seq bigint generated always as identity primary key,
 sender int not null, recipient int, sent bigint not null, iv text not null, cipher text not null
);
alter table gather_private.hide_delivery enable row level security;
revoke all on gather_private.hide_delivery from public,anon,authenticated;
create index hide_delivery_expiry on gather_private.hide_delivery(sent);
CREATE OR REPLACE FUNCTION public.gather_hideout(session_token text, a jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 t bigint:=floor(extract(epoch from clock_timestamp())*1000);
 p jsonb; me gather_private.hide_players; target gather_private.hide_players;
 cfg gather_private.hide_config; op text:=coalesce(a->>'op','sync');
 z int:=(a->>'room')::int; x int:=(a->>'x')::int; y int:=(a->>'y')::int;
 px numeric:=(a->>'px')::numeric; py numeric:=(a->>'py')::numeric;
 kind text:=a->>'kind'; bonus int; fees bigint[]; result jsonb;
begin
 if coalesce(length(session_token),0)<24 or pg_column_size(a)>4096 then raise exception 'invalid request'; end if;
 select v.value into p from gather_private.season2_store s cross join lateral jsonb_each(s.state->'players') v
 where s.enabled and v.value->>'tokenHash'=encode(extensions.digest(session_token,'sha256'),'hex')
 and (v.value->>'sessionUntil')::bigint>t limit 1;
 if p->>'id' is null then raise exception '登入已失效'; end if;
 if op='leave' then
  update gather_private.hide_players set seen=0 where account=p->>'id';
  return '{}'::jsonb;
 end if;
 delete from gather_private.hide_delivery where sent<t-120000;
 if op='chat' then
  perform pg_advisory_xact_lock(781127302);
  select * into me from gather_private.hide_players where account=p->>'id';
  if me.id is null or not coalesce((a->>'iv') ~ '^[A-Za-z0-9+/]{16}$'
    and length(a->>'cipher') between 24 and 1402 and (a->>'cipher') ~ '^[A-Za-z0-9+/]+={0,2}$',false) then raise exception '訊息格式錯誤';end if;
  if exists(select 1 from gather_private.hide_delivery where sender=me.id and sent>t-500) then raise exception '傳送太快，請稍後再試';end if;
  if a->>'to' is not null and not exists(select 1 from gather_private.hide_players h
    where h.id=(a->>'to')::int and h.id<>me.id and h.seen>t-(case when h.in_background then 180000 else 18000 end))
    then raise exception '對方已離線';end if;
  insert into gather_private.hide_delivery(sender,recipient,sent,iv,cipher)
    values(me.id,(a->>'to')::int,t,a->>'iv',a->>'cipher');
  return '{"accepted":true}'::jsonb;
 end if;
 if not coalesce(z between 0 and 9 and px between 0 and 24 and py between 0 and 14,false) then raise exception 'invalid pose'; end if;
 -- Serialize discrete actions; idle reads do not increment the shared revision.
 if op<>'sync' then perform pg_advisory_xact_lock(781127301);end if;
 select * into cfg from gather_private.hide_config;
 insert into gather_private.hide_players(account,label,seen) values(p->>'id',concat(p->>'name',' · ',p->>'unit'),t)
 on conflict(account) do update set seen=excluded.seen,label=excluded.label returning * into me;
 if op<>'sync' and (a->>'rev')::bigint is distinct from cfg.rev then raise exception '場景已更新，請再試一次';end if;
 fees:=array(select unnest(me.misses) intersect select f from unnest(me.misses) f where f>t order by 1);
 if op in ('hide','move','look') then
  if not coalesce(x between 0 and 24 and y between 0 and 14,false) then raise exception 'invalid tile';end if;
  select * into target from gather_private.hide_players h where h.mask @> jsonb_build_object('room',z,'x',x,'y',y);
 end if;
 if op in ('hide','move') then
  if target.id is not null or cfg.blocked ? concat(z,':',x,':',y) then raise exception '此處不能偽裝';end if;
  if op='hide' then
   if me.mask is not null or kind is null or kind not in ('plant','chair','bin','box','water','printer','wafer','cone','pc','coffee','catbed','locker') or abs(px-x)>.51 or abs(py-y)>.51 then raise exception '無法偽裝';end if;
   me.mask:=jsonb_build_object('room',z,'at',t,'kind',kind,'key',gen_random_uuid());
  elsif me.mask is null or z<>(me.mask->>'room')::int or abs(x-(me.mask->>'x')::int)+abs(y-(me.mask->>'y')::int)<>1 then raise exception '只能移動一格';
  end if;
  me.mask:=me.mask||jsonb_build_object('x',x,'y',y,'dir',case when a->>'dir'='-1' then -1 else 1 end);
 elsif op='unhide' then
  if me.mask is null or (me.mask->>'at') is distinct from (a->>'startedAt') then raise exception '偽裝已結束';end if;
  me.mask:=null;
 elsif op='style' then
  if not coalesce((a->>'look')::int between 0 and 29,false) then raise exception 'invalid style';end if;
  me.outfit:=(a->>'look')::int;
 elsif op='peace' then me.peaceful:=(a->>'value')::boolean;
 elsif op='look' then
  if me.mask is not null or (px-x)^2+(py-y)^2>4.5 or cardinality(fees)>=5 then raise exception '無法調查';end if;
  if (target.mask->>'key') is distinct from (a->>'suspect') then raise exception '物品有變動';end if;
  if target.id is null then fees:=array_append(fees,coalesce(fees[cardinality(fees)],t)+600000);
  else
   bonus:=30+least(500,2*((t-(target.mask->>'at')::bigint)/60000));
   update gather_private.hide_players set xp=xp+bonus,mask=null,pose=null where id=target.id;
   me.xp:=me.xp+150;
   insert into gather_private.hide_events(payload) values((target.mask-'key')||jsonb_build_object('id',target.id,'by',me.id,'bonus',bonus,'found',t));
  end if;
 elsif op<>'sync' then raise exception 'invalid action';end if;
 update gather_private.hide_players set in_background=coalesce((a->>'background')::boolean,false),mask=me.mask,xp=me.xp,misses=fees,outfit=me.outfit,peaceful=me.peaceful,
 pose=case when me.mask is null then jsonb_build_object('room',z,'x',px,'y',py) end where id=me.id;
 if op<>'sync' then update gather_private.hide_config set rev=rev+1 where singleton=true returning * into cfg;end if;
 select jsonb_build_object('t',t,'rev',cfg.rev,'self',me.id,'fees',fees,'xp',me.xp,
 'chatKey',encode(extensions.digest(concat(cfg.secret,':public-chat'),'sha256'),'hex'),
 'cursor',(select coalesce(max(seq),0) from gather_private.hide_delivery),
 'mail',(select coalesce(jsonb_agg(q order by q.seq),'[]') from
    (select seq,sender,recipient,iv,cipher from gather_private.hide_delivery
     where seq>(a->>'after')::bigint and sent>=t-120000 and sender<>me.id
     and (recipient is null or recipient=me.id) order by seq) q),
 'topic',encode(extensions.digest(cfg.secret::text,'sha256'),'hex'),
 'people',jsonb_agg(jsonb_build_object('id',h.id,'name',h.label,'look',h.outfit,'peace',h.peaceful,
 'online',h.seen>t-(case when h.in_background then 180000 else 18000 end),'pose',case when h.seen>t-(case when h.in_background then 180000 else 18000 end) then h.pose end,
 'pair',encode(extensions.digest(concat(cfg.secret,':',least(me.id,h.id),':',greatest(me.id,h.id)),'sha256'),'hex'))),
 'mine',me.mask,'props',(select coalesce(jsonb_agg(b.mask order by b.mask->>'key'),'[]') from gather_private.hide_players b where b.mask is not null and b.id<>me.id),
 'events',(select coalesce(jsonb_agg(q.payload order by q.seq desc),'[]') from (select seq,payload from gather_private.hide_events order by seq desc limit 50) q)
 ) into result from gather_private.hide_players h;
 return result;
end $function$;