alter table gather_private.hide_players add column wc_since bigint not null default 0, add column door_kick jsonb;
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
 slot bigint:=t/300000;
 event_npc int:=(array[5,12,7,13])[1+((slot%97*(slot%97+7)+13)%97%4)::int];
 n int; score int; witness jsonb; trip int[]; story jsonb; focus uuid;
 kind text:=a->>'kind'; bonus int; fees bigint[]; result jsonb;
begin
 if coalesce(length(session_token),0)<24 or pg_column_size(a)>4096 then raise exception 'invalid request'; end if;
 select v.value into p from gather_private.season2_store s cross join lateral jsonb_each(s.state->'players') v
 where s.enabled and v.value->>'tokenHash'=encode(extensions.digest(session_token,'sha256'),'hex')
 and (v.value->>'sessionUntil')::bigint>t limit 1;
 if p->>'id' is null then raise exception '登入已失效'; end if;
 if op='leave' then
  update gather_private.hide_players set seen=0,wc_since=0,wc_tick=0,wc_until=0,wc_slot=0 where account=p->>'id';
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
 if not coalesce(z between 0 and 10 and px between 0 and 24 and py between 0 and 14,false) then raise exception 'invalid pose'; end if;
 -- Serialize discrete actions; idle reads do not increment the shared revision.
 if op<>'sync' or exists(select 1 from gather_private.hide_players where account=p->>'id' and wc_since>0) then perform pg_advisory_xact_lock(781127301);end if;
 t:=floor(extract(epoch from clock_timestamp())*1000);
 select * into cfg from gather_private.hide_config;
 insert into gather_private.hide_players(account,label,seen) values(p->>'id',concat(p->>'name',' · ',p->>'unit'),t)
 on conflict(account) do update set seen=excluded.seen,label=excluded.label returning * into me;
 if me.wc_until<=t then me.wc_since:=0;end if;
 if op='wc_exit' then
  if me.wc_slot not between 1 and 6 or me.wc_since=0 or (a->>'since')::bigint is distinct from me.wc_since then raise exception '座位已變動';end if;
  me.wc_slot:=0;me.wc_until:=0;me.wc_since:=0;op:='sync';
 end if;
 if me.wc_until>t and op<>'sync' then raise exception '請稍候，角色暫時無法行動';end if;
 if op='bond' then
  n:=(a->>'npc')::int;
  if n is null or n not between 5 and 13 or me.mask is not null or not coalesce(
    a->>'action' in ('gift','push') or (n=11 and a->>'action'='pet'),false)
    or (me.peaceful and a->>'action'='push') then raise exception '現在無法互動';end if;
  if coalesce((me.affinity#>>array[n::text,'at'])::bigint,0)+3000>t then raise exception '等一下再互動'; end if;
  score:=coalesce((me.affinity#>>array[n::text,'score'])::int,0);
  score:=greatest(-5,least(5,score+case when a->>'action'='push' then -2 else 1 end));
  me.affinity:=me.affinity||jsonb_build_object(n,jsonb_build_object('score',score,'at',t));
  update gather_private.hide_players set affinity=me.affinity where id=me.id;
  return jsonb_build_object('score',score);
 end if;
 if op='tip' then
  n:=(a->>'npc')::int;
  if me.mask is not null or n is null or n not between 5 and 13 then raise exception '現在無法詢問'; end if;
  select h.mask into witness from gather_private.hide_players h
   where h.mask is not null and h.id<>me.id and exists(
     select 1 from gather_private.hide_visits v where v.mask_key=(h.mask->>'key')::uuid and v.visitor=-n)
   order by (h.mask->>'at')::bigint desc limit 1;
  if witness is null then return '{}'::jsonb;end if;
  update gather_private.hide_players set last_tip=jsonb_build_object('npc',n,'key',witness->>'key','at',t) where id=me.id;
  return jsonb_build_object('room',witness->'room','kind',case when coalesce((me.affinity#>>array[n::text,'score'])::int,0)>=2 then witness->>'kind' end);
 end if;
 -- WC requests already hold the discrete-action lock. Never trust a client-provided duration.
 if me.wc_until<=t then me.wc_slot:=0;me.wc_until:=0;end if;
 if op in ('wc','kick') then
  n:=(a->>'stall')::int;
  if me.mask is not null or z<>10 or n is null or n not between 1 and 8 or
    (px-(array[4,9,14,19,16,20,5,9])[n])^2+(py-(case when n<=4 then 5 else 10 end))^2>3 or
    (n<=4 and py<5.5) then raise exception '請先靠近設備';end if;
  if op='kick' then
   if n>4 or not exists(select 1 from gather_private.hide_players h where h.wc_slot=n and h.wc_until>t and h.id<>me.id and h.id=(a->>'owner')::int) then raise exception '隔間狀態已改變';end if;
   if (me.door_kick->>'at')::bigint>t-2500 then raise exception '讓門休息一下！';end if;
   me.door_kick:=jsonb_build_object('at',t,'slot',n,'by',me.id,'owner',(a->>'owner')::int,'x',px,'y',py);
  else
  if exists(select 1 from gather_private.hide_players h where h.wc_slot=n and h.wc_until>t) then raise exception '使用中，請稍候或選另一個位置';end if;
  me.wc_slot:=n;me.wc_until:=t+case when n>6 then 3000 else 8000 end;me.wc_tick:=0;
  if n<=6 then me.wc_left:=300000+floor(random()*300000)::int;end if;
  if n<=6 and a->>'hold'='true' then me.wc_since:=t;end if;
  end if;
  op:='sync';
 elsif op='sync' and me.mask is null and me.wc_slot=0 and a->>'wcActive'='true' and not coalesce((a->>'background')::boolean,false) then
  if me.wc_tick>0 and t-me.wc_tick between 1 and 10000 then me.wc_left:=me.wc_left-(t-me.wc_tick)::int; end if;
  me.wc_tick:=t;
  if me.wc_left<=0 then
   me.wc_slot:=-1;me.wc_until:=t+8000;me.wc_tick:=0;
   me.wc_left:=300000+floor(random()*300000)::int;
  end if;
 else me.wc_tick:=0;
 end if;
 -- Match the existing online heartbeat. An expired lease is never renewed.
 if me.wc_since>0 then
  me.wc_until:=t+case when a->>'background'='true' then 180000 else 18000 end;
 end if;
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
  delete from gather_private.hide_visits where mask_key=(me.mask->>'key')::uuid;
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
   focus:=(target.mask->>'key')::uuid;
   select jsonb_build_object('visitors',count(*) filter(where visitor>0),'misses',coalesce(sum(misses),0)) into story
    from gather_private.hide_visits where mask_key=focus;
   story:=story||(target.mask-'key')||jsonb_build_object('found',t,'by',me.id,'tip',
     case when me.last_tip->>'key'=focus::text and (me.last_tip->>'at')::bigint>t-600000 then me.last_tip->'npc' end);
   delete from gather_private.hide_visits where mask_key=focus;
   bonus:=30+least(500,2*((t-(target.mask->>'at')::bigint)/60000));
   update gather_private.hide_players set last_story=story,xp=xp+bonus,mask=null,pose=null where id=target.id;
   me.xp:=me.xp+150;
   insert into gather_private.hide_events(payload) values((target.mask-'key')||jsonb_build_object('id',target.id,'by',me.id,'bonus',bonus,'found',t));
  end if;
 elsif op<>'sync' then raise exception 'invalid action';end if;
 -- Count distinct passing players and failed inspections within two tiles.
 if me.mask is null and me.wc_slot=0 and not coalesce((a->>'background')::boolean,false) then
  for witness in select h.mask from gather_private.hide_players h where h.mask is not null and h.id<>me.id and (h.mask->>'room')::int=z loop
   focus:=(witness->>'key')::uuid;
   if (px-(witness->>'x')::int)^2+(py-(witness->>'y')::int)^2<=4 then
    insert into gather_private.hide_visits values(focus,me.id,0) on conflict do nothing;
   end if;
   if op='look' and target.id is null and (x-(witness->>'x')::int)^2+(y-(witness->>'y')::int)^2<=4 then
    insert into gather_private.hide_visits as v values(focus,me.id,1)
    on conflict(mask_key,visitor) do update set misses=v.misses+1 where v.mask_key=focus;
   end if;
  end loop;
 end if;
 -- NPC samples come from active clients. Verify itinerary and proximity before recording.
 if jsonb_typeof(a->'nearby')='array' and not coalesce((a->>'background')::boolean,false) then
  for witness in select value from jsonb_array_elements(a->'nearby') limit 9 loop
   n:=(witness->>'id')::int;
   trip:=case n when 5 then array[3,0,2,0] when 6 then array[2,0,3,0] when 7 then array[1,0,6,0,7,0]
     when 8 then array[0,7,0,3,0,6] when 9 then array[0,1,4,0,2] when 10 then array[5,0,1,0,5,0]
     when 11 then array[6,0,1,4,0,5,9,0] when 12 then array[8,9,0,5,0,2] when 13 then array[4,0,7,0,6,0] end;
   if (case when n=event_npc and t%300000<100000 then 0 else trip[1+((t+(n-5)*10000)/90000%cardinality(trip))::int] end)=z then
    insert into gather_private.hide_visits
     select (h.mask->>'key')::uuid,-n,0 from gather_private.hide_players h
     where h.mask is not null and (h.mask->>'room')::int=z and
      ((witness->>'x')::numeric-(h.mask->>'x')::int)^2+((witness->>'y')::numeric-(h.mask->>'y')::int)^2<=4
     on conflict do nothing;
   end if;
  end loop;
 end if;
 update gather_private.hide_players set door_kick=me.door_kick,wc_since=me.wc_since,wc_slot=me.wc_slot,wc_until=me.wc_until,wc_left=me.wc_left,wc_tick=me.wc_tick,in_background=coalesce((a->>'background')::boolean,false),mask=me.mask,xp=me.xp,misses=fees,outfit=me.outfit,peaceful=me.peaceful,
 pose=case when me.mask is null then jsonb_build_object('room',z,'x',px,'y',py) end where id=me.id;
 if op<>'sync' then update gather_private.hide_config set rev=rev+1 where singleton=true returning * into cfg;end if;
 select jsonb_build_object('t',t,'rev',cfg.rev,'self',me.id,'fees',fees,'xp',me.xp,
 'kicks',case when z=10 then (select jsonb_agg(k.door_kick) from gather_private.hide_players k join gather_private.hide_players u on u.id=(k.door_kick->>'owner')::int and u.wc_slot=(k.door_kick->>'slot')::int where u.wc_until>t and (k.door_kick->>'at')::bigint between greatest(t-6500,u.wc_since) and t) end,
 'wc',jsonb_build_object('since',me.wc_since,'left',me.wc_left,'slot',me.wc_slot,'until',me.wc_until),
 'occupants',(select coalesce(jsonb_object_agg(wc_slot,id),'{}') from gather_private.hide_players where z=10 and wc_slot>0 and wc_until>t),
 'stalls',(select coalesce(jsonb_object_agg(wc_slot,wc_until),'{}') from gather_private.hide_players where wc_slot>0 and wc_until>t),
 'affinity',me.affinity,'story',me.last_story,
 'stats',(select jsonb_build_object('visitors',count(*) filter(where visitor>0),'misses',coalesce(sum(misses),0),'witnesses',count(*) filter(where visitor<0)) from gather_private.hide_visits where mask_key=(me.mask->>'key')::uuid),
 'chatKey',encode(extensions.digest(concat(cfg.secret,':public-chat'),'sha256'),'hex'),
 'cursor',(select coalesce(max(seq),0) from gather_private.hide_delivery),
 'mail',(select coalesce(jsonb_agg(q order by q.seq),'[]') from
    (select seq,sender,recipient,iv,cipher from gather_private.hide_delivery
     where seq>(a->>'after')::bigint and sent>=t-120000 and sender<>me.id
     and (recipient is null or recipient=me.id) order by seq) q),
 'topic',encode(extensions.digest(cfg.secret::text,'sha256'),'hex'),
 'people',jsonb_agg(jsonb_build_object('id',h.id,'name',h.label,'look',h.outfit,'peace',h.peaceful,
 'online',h.seen>t-(case when h.in_background then 180000 else 18000 end),'fallUntil',case when h.wc_slot=-1 and h.wc_until>t then h.wc_until end,'pose',case when (h.wc_slot<=0 or h.wc_until<=t) and h.seen>t-(case when h.in_background then 180000 else 18000 end) then h.pose end,
 'pair',encode(extensions.digest(concat(cfg.secret,':',least(me.id,h.id),':',greatest(me.id,h.id)),'sha256'),'hex'))),
 'mine',me.mask,'props',(select coalesce(jsonb_agg(b.mask order by b.mask->>'key'),'[]') from gather_private.hide_players b where b.mask is not null and b.id<>me.id),
 'events',(select coalesce(jsonb_agg(q.payload order by q.seq desc),'[]') from (select seq,payload from gather_private.hide_events order by seq desc limit 50) q)
 ) into result from gather_private.hide_players h;
 return result;
end $function$
;