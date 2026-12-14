-- Single PP00 office. No direct browser access to state or identity bindings.
create table gather_private.hide_players (
 id int generated always as identity(start with 14) primary key,
 account text unique not null, label text not null, outfit int not null default 0,
 xp int not null default 0, misses bigint[] not null default '{}',
 mask jsonb, pose jsonb, seen bigint not null default 0, peaceful boolean not null default false
);
create unique index hide_tile on gather_private.hide_players ((mask->>'room'),(mask->>'x'),(mask->>'y')) where mask is not null;
create table gather_private.hide_events (seq bigint generated always as identity primary key, payload jsonb not null);
create table gather_private.hide_config (singleton boolean primary key default true check(singleton),
 secret uuid not null default gen_random_uuid(),rev bigint not null default 0, blocked jsonb not null);
insert into gather_private.hide_config(blocked) values ('["0:0:0","0:0:5","0:0:6","0:0:7","0:0:14","0:1:0","0:1:5","0:1:6","0:1:7","0:1:8","0:1:11","0:2:0","0:2:1","0:2:3","0:2:5","0:2:6","0:2:7","0:2:10","0:3:0","0:3:1","0:3:2","0:3:3","0:3:4","0:3:9","0:3:10","0:3:11","0:4:0","0:4:1","0:4:2","0:4:3","0:4:4","0:4:9","0:4:10","0:4:11","0:5:0","0:5:2","0:5:3","0:5:4","0:5:9","0:5:10","0:5:11","0:6:0","0:6:2","0:6:3","0:6:4","0:6:9","0:6:10","0:6:11","0:7:3","0:7:5","0:7:10","0:8:1","0:8:5","0:8:11","0:9:1","0:9:3","0:10:5","0:11:0","0:11:1","0:11:11","0:11:12","0:12:0","0:12:1","0:12:11","0:13:0","0:13:1","0:13:11","0:14:11","0:15:1","0:15:3","0:15:9","0:16:3","0:16:11","0:17:0","0:17:3","0:17:5","0:17:10","0:18:0","0:18:2","0:18:3","0:18:4","0:18:9","0:18:10","0:18:11","0:19:2","0:19:3","0:19:4","0:19:9","0:19:10","0:19:11","0:20:0","0:20:1","0:20:2","0:20:3","0:20:4","0:20:9","0:20:10","0:20:11","0:21:0","0:21:1","0:21:2","0:21:3","0:21:4","0:21:9","0:21:10","0:21:11","0:22:0","0:22:1","0:22:3","0:22:5","0:22:6","0:22:7","0:22:10","0:23:0","0:23:5","0:23:6","0:23:7","0:23:9","0:23:12","0:24:0","0:24:5","0:24:6","0:24:7","0:24:14","1:1:1","1:1:13","1:2:9","1:3:2","1:4:2","1:5:2","1:5:7","1:5:8","1:6:2","1:6:6","1:6:7","1:7:2","1:8:2","1:9:2","1:10:0","1:10:2","1:11:0","1:11:1","1:11:7","1:11:8","1:12:0","1:12:1","1:12:6","1:12:7","1:13:0","1:13:1","1:14:0","1:15:2","1:16:2","1:17:7","1:17:8","1:18:6","1:18:7","1:20:9","1:21:0","1:21:1","1:21:2","1:21:4","1:21:11","1:22:0","1:22:1","1:22:2","1:23:0","1:23:1","1:23:2","1:23:13","2:1:1","2:1:13","2:2:9","2:8:6","2:8:7","2:8:8","2:9:7","2:10:0","2:10:6","2:10:7","2:10:8","2:11:0","2:11:1","2:11:7","2:12:0","2:12:1","2:12:2","2:12:6","2:12:7","2:12:8","2:13:0","2:13:1","2:13:7","2:14:0","2:14:6","2:14:7","2:14:8","2:15:7","2:16:6","2:16:7","2:16:8","2:21:0","2:21:1","2:21:2","2:21:4","2:21:11","2:22:0","2:22:1","2:22:2","2:23:0","2:23:1","2:23:2","2:23:13","3:1:1","3:1:13","3:2:9","3:6:5","3:8:10","3:9:10","3:10:0","3:10:6","3:10:7","3:11:0","3:11:1","3:11:6","3:11:7","3:12:0","3:12:1","3:12:2","3:12:6","3:12:7","3:13:0","3:13:1","3:13:6","3:13:7","3:14:0","3:15:2","3:16:2","3:17:2","3:18:2","3:19:2","3:20:2","3:21:2","3:21:4","3:21:11","3:23:13","4:1:1","4:1:13","4:2:9","4:5:3","4:7:3","4:8:10","4:9:10","4:10:0","4:10:3","4:10:10","4:11:0","4:11:1","4:11:10","4:12:0","4:12:1","4:12:6","4:12:10","4:13:0","4:13:1","4:13:10","4:14:0","4:14:3","4:14:10","4:15:10","4:16:10","4:17:3","4:19:3","4:21:4","4:21:11","4:23:13","5:1:1","5:1:13","5:2:9","5:5:4","5:5:5","5:5:10","5:8:4","5:8:5","5:8:10","5:10:0","5:11:0","5:11:1","5:11:4","5:11:5","5:11:10","5:12:0","5:12:1","5:13:0","5:13:1","5:14:0","5:14:4","5:14:5","5:14:10","5:17:4","5:17:5","5:17:10","5:20:4","5:20:5","5:20:10","5:21:0","5:21:1","5:21:2","5:21:4","5:21:11","5:22:0","5:22:1","5:22:2","5:23:0","5:23:1","5:23:2","5:23:13","6:1:1","6:1:13","6:2:9","6:4:3","6:4:6","6:4:9","6:4:12","6:5:3","6:5:6","6:5:9","6:5:12","6:8:3","6:8:6","6:8:9","6:8:12","6:9:3","6:9:6","6:9:9","6:9:12","6:10:0","6:10:11","6:11:0","6:11:1","6:11:11","6:12:0","6:12:1","6:12:11","6:13:0","6:13:1","6:13:11","6:14:0","6:14:11","6:16:3","6:16:6","6:16:9","6:16:12","6:17:3","6:17:6","6:17:7","6:17:9","6:17:12","6:20:3","6:20:6","6:20:9","6:20:12","6:21:3","6:21:4","6:21:6","6:21:9","6:21:11","6:21:12","6:23:13","7:1:1","7:1:13","7:2:9","7:3:8","7:4:3","7:4:12","7:5:6","7:7:3","7:7:12","7:10:0","7:10:3","7:10:12","7:11:0","7:11:1","7:12:0","7:12:1","7:12:9","7:13:0","7:13:1","7:13:3","7:13:12","7:14:0","7:16:3","7:16:12","7:19:3","7:19:6","7:19:12","7:21:4","7:21:11","7:23:13","8:1:1","8:1:13","8:2:4","8:2:9","8:2:10","8:3:4","8:3:10","8:4:4","8:4:7","8:4:10","8:5:4","8:5:10","8:6:4","8:6:10","8:7:4","8:7:10","8:9:4","8:9:10","8:10:0","8:10:4","8:10:10","8:11:0","8:11:1","8:11:4","8:11:10","8:12:0","8:12:1","8:12:4","8:12:10","8:13:0","8:13:1","8:13:4","8:13:10","8:14:0","8:14:4","8:14:10","8:15:4","8:15:10","8:16:4","8:16:10","8:18:4","8:18:10","8:19:4","8:19:10","8:20:4","8:20:10","8:21:4","8:21:6","8:21:7","8:21:8","8:21:10","8:21:11","8:22:4","8:22:6","8:22:7","8:22:8","8:22:10","8:23:6","8:23:7","8:23:8","8:23:13","9:1:1","9:1:13","9:2:9","9:7:6","9:7:9","9:9:6","9:9:9","9:10:0","9:11:0","9:11:1","9:12:0","9:12:1","9:12:6","9:13:0","9:13:1","9:14:0","9:15:6","9:15:9","9:17:6","9:17:9","9:21:4","9:21:11","9:23:13"]');
alter table gather_private.hide_players enable row level security;
alter table gather_private.hide_events enable row level security;
alter table gather_private.hide_config enable row level security;
revoke all on gather_private.hide_players,gather_private.hide_events,gather_private.hide_config from public,anon,authenticated;

create function public.gather_hideout(session_token text, a jsonb)
returns jsonb language plpgsql security definer set search_path='' as $fn$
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
 update gather_private.hide_players set mask=me.mask,xp=me.xp,misses=fees,outfit=me.outfit,peaceful=me.peaceful,
 pose=case when me.mask is null then jsonb_build_object('room',z,'x',px,'y',py) end where id=me.id;
 if op<>'sync' then update gather_private.hide_config set rev=rev+1 returning * into cfg;end if;
 select jsonb_build_object('t',t,'rev',cfg.rev,'self',me.id,'fees',fees,'xp',me.xp,
 'topic',encode(extensions.digest(cfg.secret::text,'sha256'),'hex'),
 'people',jsonb_agg(jsonb_build_object('id',h.id,'name',h.label,'look',h.outfit,'peace',h.peaceful,
 'online',h.seen>t-18000,'pose',case when h.seen>t-18000 then h.pose end,
 'pair',case when h.seen>t-18000 then encode(extensions.digest(concat(cfg.secret,':',least(me.id,h.id),':',greatest(me.id,h.id)),'sha256'),'hex') end)),
 'mine',me.mask,'props',(select coalesce(jsonb_agg(b.mask order by b.mask->>'key'),'[]') from gather_private.hide_players b where b.mask is not null and b.id<>me.id),
 'events',(select coalesce(jsonb_agg(q.payload order by q.seq desc),'[]') from (select seq,payload from gather_private.hide_events order by seq desc limit 50) q)
 ) into result from gather_private.hide_players h;
 return result;
end $fn$;
revoke all on function public.gather_hideout(text,jsonb) from public;
grant execute on function public.gather_hideout(text,jsonb) to anon,authenticated;
