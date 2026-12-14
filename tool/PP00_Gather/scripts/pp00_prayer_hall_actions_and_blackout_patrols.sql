update gather_private.hide_config set blocked=(blocked - array(select jsonb_array_elements_text('["4:21:4","6:21:4","7:4:3","7:4:12","7:7:3","7:10:3","7:10:12","7:13:3","7:13:12","7:16:3","7:16:12","7:5:6","7:12:9","7:19:6","7:3:8","7:1:1","7:23:13","7:1:13","7:10:0","7:14:0","7:2:9","7:21:11","7:21:4"]'::jsonb))) || '["0:0:4","0:24:4","0:0:10","0:24:10","0:8:13","0:16:13","0:16:6","1:13:2","1:18:2","1:14:2","1:17:2","1:19:2","1:3:11","1:4:11","1:5:11","1:18:11","1:19:11","1:20:11","1:4:10","1:19:10","1:2:6","1:22:6","1:20:2","2:5:2","2:19:2","2:9:4","2:15:4","2:3:11","2:21:6","2:2:2","2:3:2","2:4:12","2:5:12","2:18:11","2:19:11","2:20:11","2:19:10","2:7:2","2:17:2","2:7:7","2:17:7","3:3:2","3:4:2","3:5:2","3:6:2","3:3:5","3:3:6","3:21:5","3:21:6","3:16:6","3:7:6","3:15:6","3:20:12","3:16:10","3:17:10","3:18:10","3:17:9","3:9:9","3:5:11","4:3:6","4:3:8","4:21:6","4:21:8","4:7:6","4:17:6","4:7:7","4:12:7","4:17:7","4:3:11","4:4:11","4:20:11","4:10:6","4:14:6","5:2:2","5:2:3","5:2:4","5:22:3","5:22:4","5:4:13","5:5:13","5:18:13","5:19:13","5:4:14","5:5:14","5:18:14","5:19:14","5:5:11","5:11:11","5:17:11","5:9:13","5:15:13","6:11:4","6:13:4","6:11:6","6:13:6","6:12:5","6:2:4","6:22:4","6:2:11","6:22:11","6:12:10","6:6:8","6:11:1","6:13:1","7:12:4","7:10:4","7:11:4","7:13:4","7:14:4","7:8:4","7:8:6","7:16:4","7:16:6","7:9:8","7:9:11","7:11:8","7:11:11","7:13:8","7:13:11","7:15:8","7:15:11","7:2:3","7:2:7","7:2:11","7:22:3","7:22:7","7:22:11","7:3:6","7:4:6","7:3:9","7:4:9","7:20:6","7:12:6","7:20:10","7:5:3","7:5:12","7:21:2","7:22:2","7:17:12","8:3:3","8:8:3","8:17:3","8:21:3","8:3:12","8:8:12","8:17:12","8:21:12","8:1:6","8:1:7","8:1:8","8:8:7","8:17:7","8:23:5","8:23:9","9:6:4","9:18:4","9:6:10","9:18:10","9:8:4","9:16:4","9:8:11","9:16:11","9:3:3","9:4:3","9:20:3","9:21:3","9:3:12","9:4:12","9:20:12","9:10:6","9:14:6","9:2:6","9:2:7","9:22:6","9:22:7","9:12:10","9:12:11","10:1:8","10:23:8","10:1:12","10:23:12","10:3:10","10:11:10","10:3:13","10:4:13","10:5:13","10:19:13","10:20:13","10:21:13","10:10:13","10:14:13"]'::jsonb,rev=rev+1 where singleton=true;
-- The caller supplies no coordinates for zombie reveals.
create or replace function gather_private.outbreak_tick(ms bigint) returns void
language plpgsql set search_path='' as $$
declare
 paths constant jsonb:='[[[27,28,29,30,31,32,57,58,59,60,61,62,63,64,89,114,115,140,165,190,191,192,193,194,195,196,195,194,193,192,191,216,241,266,265,290,315,314,313,312,337,336,335,334,309,308,307,306,305,304,303,302,303,304,305,306,307,308,309,284,259,258,233,208,183,182,181,180,179,178,177,152,127,126,101,76,51,52],[321,320,319,318,317,316,315,290,265,266,241,242,217,218,219,220,221,222,197,172,147,148,123,98,73,72,47,46,45,44,43,42,41,66,65,64,63,62,61,60,85,110,109,134,159,158,157,156,155,154,179,180,181,182,183,184,185,186,187,188,189,214,239,264,265,290,315,340,315,316,317,318,319,320,321,322]],[[77,78,79,80,81,82,83,84,85,86,87,62,87,88,89,90,91,92,93,94,95,120,145,146,171,196,195,194,219,218,243,242,241,240,239,238,237,262,287,312,311,310,309,308,307,306,305,304,303,302,303,304,305,306,307,308,283,258,233,208,183,182,157,132,131,130,129,128,127,102,77,52],[323,298,273,248,223,198,173,148,147,122,97,72,71,46,45,44,43,42,41,40,39,38,37,36,61,86,85,84,83,82,81,80,79,104,129,154,179,204,229,230,231,232,233,234,235,236,237,238,239,240,265,290,315,340,341,342,343,344,345,346,347,322]],[[28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,70,95,120,145,170,195,196,195,194,193,218,217,242,241,240,239,238,237,262,287,312,311,310,309,308,307,306,331,330,329,328,327,302,277,252,253,254,255,256,231,206,181,156,157,156,155,154,129,104,79,54,29,28,27],[297,272,247,222,197,172,147,122,97,72,71,70,95,94,93,92,91,90,65,64,63,88,87,86,85,84,83,82,81,80,79,104,129,154,179,180,181,206,207,232,233,234,235,236,237,238,239,240,265,290,315,340,341,342,343,344,345,346,347,322]],[[27,28,29,30,31,32,33,34,35,36,37,38,39,64,89,90,91,92,93,94,95,120,145,170,195,196,195,194,193,192,191,190,189,214,213,212,237,262,287,312,311,310,309,308,307,306,305,304,303,302,303,304,305,306,307,282,257,232,233,208,183,182,181,180,179,178,177,152,127,102,77,52],[297,272,247,222,197,172,147,122,97,72,47,46,45,44,43,42,41,40,39,38,37,36,35,34,33,32,57,82,81,80,79,104,129,154,179,180,181,182,183,184,209,210,211,212,213,214,239,240,265,290,315,340,341,342,343,344,345,346,347,322]],[[53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,95,120,145,170,195,196,195,194,193,218,217,242,267,292,291,290,289,288,287,312,311,310,309,308,307,306,305,304,303,302,303,304,305,306,307,282,257,232,233,208,183,158,133,132,131,130,129,128,127,102,77,52],[297,272,247,222,197,172,147,122,97,72,71,70,69,68,67,66,65,64,63,62,61,60,59,58,57,56,55,54,79,104,129,154,179,180,181,206,207,208,209,210,211,212,213,214,239,240,241,242,267,292,291,290,315,340,341,342,343,344,345,346,347,322]],[[28,29,30,31,32,33,34,35,36,37,62,63,64,65,66,67,68,69,94,119,144,169,170,171,196,195,194,193,192,191,190,189,188,187,212,237,262,287,312,311,310,309,308,307,306,305,304,303,302,303,304,305,306,307,282,257,232,233,208,183,182,181,180,179,178,153,128,103,78,53,28,27],[323,298,273,248,223,198,173,148,123,98,73,72,71,70,69,68,67,66,65,64,63,62,61,60,59,58,57,56,55,54,79,104,129,154,179,180,181,182,183,184,185,186,187,188,189,214,239,240,265,290,315,316,317,318,319,320,321,322]],[[53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,94,119,144,169,194,195,196,195,194,193,218,217,216,215,240,265,290,315,314,313,312,311,310,335,334,333,332,331,330,329,328,327,302,303,278,279,280,281,282,257,232,207,208,183,182,181,180,179,178,153,128,103,78,77,52],[323,298,273,248,223,198,173,148,123,98,97,72,71,70,69,68,67,66,65,64,63,62,61,60,59,58,57,56,81,106,131,156,181,180,179,180,181,182,183,184,185,186,187,188,189,214,239,240,265,290,315,340,341,342,343,344,345,346,347,322]],[[53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,95,96,121,146,171,196,195,194,193,192,191,190,189,188,187,212,237,262,287,312,311,310,309,308,333,332,331,330,329,328,327,302,303,304,279,280,281,282,283,258,233,208,183,182,181,180,155,130,129,128,103,78,53,52],[323,298,273,248,223,198,173,148,123,98,73,48,47,46,45,44,43,42,41,40,65,64,63,62,61,60,59,58,57,56,81,106,105,130,155,180,179,180,181,182,183,184,185,186,187,188,189,214,239,264,289,314,315,340,341,342,343,344,345,346,347,322]],[[53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,99,124,149,174,173,172,171,196,195,194,193,218,217,242,267,292,291,290,289,288,287,312,311,310,309,334,333,332,331,330,329,328,327,302,277,278,279,280,281,282,283,258,233,234,209,184,159,158,157,156,155,154,153,152,127,126,101,76,77,52],[323,324,299,274,249,224,199,174,149,124,123,98,97,72,71,70,69,68,67,66,65,64,63,62,61,60,59,58,57,56,55,54,53,52,51,76,101,126,127,128,129,154,155,156,157,158,159,160,161,162,163,164,189,214,239,240,241,242,267,292,291,290,315,340,341,342,343,344,345,346,347,322]],[[53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,94,119,120,145,146,171,196,195,194,193,192,191,190,189,188,213,238,263,288,313,312,311,310,309,308,307,306,305,330,329,328,327,302,277,278,279,280,281,282,257,258,233,208,183,182,181,180,179,178,153,128,127,102,77,52],[323,298,273,248,223,198,173,148,147,122,97,72,71,70,69,68,67,66,65,64,63,62,61,60,59,58,57,56,55,80,105,104,129,154,179,180,181,182,183,184,185,186,187,188,189,214,239,264,265,290,315,340,341,342,343,344,345,346,347,322]],[[153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,196,195,194,193,192,191,190,189,188,187,212,237,262,287,312,311,310,309,308,307,306,305,304,303,302,303,304,305,306,307,308,283,258,233,208,183,182,181,180,179,178,177,152],[297,272,247,222,197,172,171,170,169,168,167,166,165,164,163,162,161,160,159,158,157,156,155,154,179,180,181,182,183,184,185,186,187,188,189,214,239,240,265,290,315,340,341,342,343,318,319,320,321,322]]]';
 s bigint:=(ms/300000)%97;
 h gather_private.hide_players; path jsonb; z int; j int; u numeric; idx int; a int; b int; w numeric;
 gx numeric;gy numeric; ev jsonb; exposed boolean:=false;
begin
 if ms%300000>=100000 or ((s*(s+7)+13)%97)%4<>1 then return;end if;
 for h in select * from gather_private.hide_players where mask is not null order by id for update loop
  z:=(h.mask->>'room')::int;
  for j in 0..1 loop
   path:=paths->z->j;
   u:=(ms%300000)/650.0+7*z+13*j;
   idx:=floor(u)::int%jsonb_array_length(path);w:=u-floor(u);
   a:=(path->>idx)::int;b:=(path->>((idx+1)%jsonb_array_length(path)))::int;
   gx:=a%25+(b%25-a%25)*w;gy:=a/25+(b/25-a/25)*w;
   if (gx-(h.mask->>'x')::int)^2+(gy-(h.mask->>'y')::int)^2<=1.44 then
    ev:=(h.mask-'key')||jsonb_build_object('by',-1,'id',h.id,'bonus',0,'found',ms,'zombie',j);
    update gather_private.hide_players set last_story=ev||(
     select jsonb_build_object('visitors',count(*) filter(where visitor>0),'misses',coalesce(sum(misses),0),'witnesses',count(*) filter(where visitor<0))
     from gather_private.hide_visits where mask_key=(h.mask->>'key')::uuid
    ),mask=null,pose=null where id=h.id;
    delete from gather_private.hide_visits where mask_key=(h.mask->>'key')::uuid;
    insert into gather_private.hide_events(payload) values(ev);
    exposed:=true;exit;
   end if;
  end loop;
 end loop;
 if exposed then update gather_private.hide_config set rev=rev+1 where singleton=true;end if;
end $$;
revoke all on function gather_private.outbreak_tick(bigint) from public,anon,authenticated;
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
 if op<>'sync' or event_npc=12 or exists(select 1 from gather_private.hide_players where account=p->>'id' and wc_since>0) then perform pg_advisory_xact_lock(781127301);end if;
 t:=floor(extract(epoch from clock_timestamp())*1000);
 if event_npc=12 and t%300000<100000 and op='sync' then perform gather_private.outbreak_tick(t);end if;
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
   if n=12 and (t/3600000+8)%24 between 6 and 17 and not(event_npc=12 and t%300000<100000) then continue;end if;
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
 pose=case when me.mask is null then jsonb_build_object('room',z,'x',px,'y',py,'task',case when jsonb_typeof(a->'task')='object' and pg_column_size(a->'task')<256 then a->'task' end) end where id=me.id;
 if op<>'sync' then update gather_private.hide_config set rev=rev+1 where singleton=true returning * into cfg;end if;
 select jsonb_build_object('patrol61',true,'t',t,'rev',cfg.rev,'self',me.id,'fees',fees,'xp',me.xp,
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