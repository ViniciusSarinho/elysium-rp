/* Inicialização, atalhos e botões globais. */
const openSearch=()=>EL.openCodex&&EL.openCodex('busca','');
$('#bMapa').onclick=()=>EL.openMap&&EL.openMap();
$('#bEmb').onclick=()=>EL.openMap&&EL.openMap();
$('#bCodex').onclick=()=>EL.openCodex&&EL.openCodex('hist');
$('#bBusca').onclick=openSearch;

/* dica sob os selos do topo */
$$('[data-tip]').forEach(b=>{b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;const r=b.getBoundingClientRect();tip.innerHTML='<span></span>';tip.firstChild.textContent=b.dataset.tip;tip.style.display='block';tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,r.left+r.width/2-tip.offsetWidth/2)+'px';tip.style.top=(r.bottom+8)+'px'});b.addEventListener('pointerleave',()=>{tip.style.display='none'})});

/* placa do lugar: o título abre e fecha a descrição */
$('#scHead').onclick=()=>{const c=$('#scard'),o=!c.classList.contains('open');c.classList.toggle('open',o);$('#scHead').setAttribute('aria-expanded',o)};

/* dica de chegada */
$('#hint .hx').onclick=()=>$('#hint').classList.remove('on');

/* relógio compacto: o mostrador abre o controle de hora */
$('#tDial').onclick=()=>{const c=$('#clock'),o=!c.classList.contains('open');c.classList.toggle('open',o);$('#tDial').setAttribute('aria-expanded',o)};

/* modo vista: esconde toda a interface, deixando só o olho */
function setVista(on){document.body.classList.toggle('vista',on);$('#bVista').setAttribute('aria-pressed',on);$('#bVista').dataset.tip=on?'Mostrar interface':'Modo vista';if(on){closePanel();$('#hint').classList.remove('on')}}
$('#bVista').onclick=()=>setVista(!document.body.classList.contains('vista'));

/* guia da primeira visita */
const coach=$('#coach');
function closeCoach(){coach.hidden=true;try{localStorage.setItem('elysium-coach','1')}catch(e){}canvas.focus()}
$('#coGo').onclick=closeCoach;coach.addEventListener('click',e=>{if(e.target===coach)closeCoach()});

addEventListener('keydown',e=>{const tg=e.target.tagName;
 if(e.key==='Escape'){if(!coach.hidden){closeCoach();return}if(EL.closeTop&&EL.closeTop())return;if(document.body.classList.contains('vista')){setVista(false);return}closePanel();return}
 if(tg==='INPUT'||tg==='TEXTAREA'||e.ctrlKey||e.metaKey||e.altKey)return;
 if(!$('#manga').hidden||!$('#codex').hidden||!$('#mapa').hidden)return;
 const k=e.key.toLowerCase();
 if(k==='/'){e.preventDefault();openSearch()}else if(k==='v')setVista(!document.body.classList.contains('vista'));else if(k==='m')EL.openMap&&EL.openMap();else if(k==='c')EL.openCodex&&EL.openCodex('hist')});
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(EL.scenes[id]&&(!cur||cur.id!==id))go(id)});
resize();
{const start=(location.hash||'').slice(1);go(EL.scenes[start]?start:'regiao',{instant:true})}
clockUI();loop();
setTimeout(()=>{const l=$('#load');if(!l)return;l.style.opacity=0;setTimeout(()=>{l.remove();let seen=false;try{seen=!!localStorage.getItem('elysium-coach')}catch(e){}if(!seen){coach.hidden=false;$('#coGo').focus()}},650)},250);
