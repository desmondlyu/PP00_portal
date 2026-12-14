const paths={map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',log:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',help:'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',plus:'M5 12h14M12 5v14',minus:'M5 12h14',pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',chat:'M21 15a4 4 0 0 1-4 4H9l-6 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4zM8 9h8M8 13h5',target:'M12 2v4M12 18v4M2 12h4M18 12h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M10 12h4M12 10v4',down:'M6 9l6 6 6-6',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6M22 9l-6 6',audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14'}
export const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const ic=(id,p,l)=>'<button id="'+id+'" title="'+l+'" aria-label="'+l+'">'+icon(p)+'</button>'
export const content=`
<canvas id="scene" tabindex="0" aria-label="PP00 辦公室，點地板移動，點物品調查"></canvas>
<div id="hud">
<button id="profile" title="角色造型與玩家紀錄" aria-label="角色造型與玩家紀錄"><canvas class="face px" id="avatar" width="40" height="40"></canvas><div><div class="brand">PP00 GATHER</div><div class="name" id="nick"></div><span id="xp" class="xp"></span></div>${icon('down')}</button>
<button id="where">${icon('pin')}<span id="zone"></span></button>
<div id="top" class="row">${ic('map','map','區域地圖')}${ic('records','log','識破紀錄')}${ic('sound','mute','音效開關')}${ic('help','help','玩法與測試')}</div>
<div id="status"></div><div id="toasts" role="status"></div>
<div id="lens">${ic('up','plus','放大')}${ic('center','target','全景／跟隨')}${ic('down','minus','縮小')}</div>
<div id="helpLine">點地板移動，點物品調查。按 Q 偽裝。</div>
<button id="chatBtn" aria-label="聊天室">${icon('chat')}<label>聊天室</label><span id="unread"></span></button>
<div id="dock">${['偽裝','調查','推一下','騎椅子','互動'].map((s,i)=>'<button id="act'+i+'"><canvas class="px" width="40" height="40"></canvas><span>'+s+'</span><kbd>'+['Q','E','F','R','Z'][i]+'</kbd>'+(i===1?'<b id="charge">5</b>':'')+'</button>').join('')}</div>
</div>
<div id="notice" class="panel" hidden></div>
<div id="shade" hidden><section id="modal" class="panel" role="dialog" aria-modal="true" aria-labelledby="title"><div class="between"><h2 id="title"></h2><button id="close" aria-label="關閉">✕</button></div><div id="body"></div></section></div>
<aside id="chat" class="panel" hidden>
<div class="between" id="drag"><b>辦公室聊天</b><div class="row"><button id="pure">純聊天</button><button id="float">浮動</button><button id="fold">收合</button></div></div>
<div class="between"><label><input type="checkbox" id="only">只看聊天訊息</label><button id="notify">通知</button><button id="erase">清空</button></div>
<div id="log" aria-live="polite"></div><div class="row" id="modes"><button>公開對談</button><button>私人訊息</button><button>MURMUR</button></div><div id="to" hidden></div><div id="suggest" class="row" hidden></div>
<form class="row" id="form"><input id="input" maxlength="100" autocomplete="off" aria-label="輸入訊息"><button class="primary">送出</button></form><small id="hint"></small>
</aside>`
