// Display bindings and demo fixtures only. The original converter handles every input.
(() => {
  const paths = {
    shield:'M12 2 3.8 5v6c0 5 3 8 8.2 11 5.2-3 8.2-6 8.2-11V5Z M8.5 12l2.4 2.4 4.8-5',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6V21',
    folder:'M2 18V6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z M3 10h18',
    flask:'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
    plus:'M12 5v14M5 12h14',
    trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
    settings:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.2',
    columns:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM9 4v16m6-16v16',
    check:'M4 12l6 6L20 6',again:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
  };
  document.querySelectorAll('[data-icon]').forEach(node=>{
    node.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[node.dataset.icon]+'"/></svg>';
  });
  const el = id => document.getElementById(id);
  el('help').onclick = () => el('guide').showModal();
  el('sample').onclick = () => {
    const samples = [1,2].map(wafer=>{
      const rows = ['PP00 SAMPLE','NOR FLASH','CP','Simulated data','Wafer '+wafer,
        'Wafer X Y Site BIN VIL VIH VOL VOH IDD ReadTime Result'];
      for(let i=0;i<24;i++) rows.push([wafer,i%6,Math.floor(i/6),1+i%4,i===13?2:1,0.4,2.2,0.07,2.97,(1.1+i/100).toFixed(2),25+i%5,i===13?'FAIL':'PASS'].join(' '));
      return new File([rows.join('\n')],'CP_Demo_W0'+wafer+'.log',{type:'text/plain'});
    });
    handleFiles(samples);
  };
  function sync(){
    el('step-upload').classList.toggle('loaded',el('file-list-wrapper').style.display==='block');
    for(const btn of document.querySelectorAll('.mode'))btn.setAttribute('aria-pressed',String(btn.classList.contains('active')));
    for(const box of document.querySelectorAll('.file-item input'))box.setAttribute('aria-label',box.nextElementSibling.textContent);
  }
  sync();
  const observer=new MutationObserver(sync);
  observer.observe(el('file-list-wrapper'),{attributes:true,attributeFilter:['style'],childList:true,subtree:true});
  observer.observe(el('tab-merge'),{attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>{
    const open=el('column-modal-backdrop').classList.contains('active');
    document.querySelector('main').inert=open;
    document.querySelector('header').inert=open;
    (open?el('column-search'):el('next-step-btn')).focus({preventScroll:true});
  }).observe(el('column-modal-backdrop'),{attributes:true,attributeFilter:['class']});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && el('column-modal-backdrop').classList.contains('active'))closeModal();
  });
})();
