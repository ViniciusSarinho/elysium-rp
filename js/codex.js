/* Codex: história contada, temas, texto integral e busca. Mapa de lugares para viagem rápida. */
const ICO={boat:'<path d="M3 15h18l-3 4H6zM12 3v11M12 4l6 8h-6"/>',creature:'<path d="M4 15c2-6 6-8 10-7l3-3 1 4c2 1 3 3 3 6H4zM8 15v3M15 15v3"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',sword:'<path d="M14 4h6v6L9 21l-3-3zM5 15l4 4M3 21l3-3"/>',people:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6"/>',pact:'<path d="M3 12l4-4 5 3 5-3 4 4-9 7z"/>',spark:'<path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z"/>',coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9 9h5a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4h5"/>',tree:'<path d="M12 21v-7M12 3c4 0 7 3 7 7s-3 5-7 5-7-1-7-5 3-7 7-7z"/>',moon:'<path d="M15 3a9 9 0 1 0 6 15A7.5 7.5 0 0 1 15 3z"/>',seat:'<path d="M6 21V9a6 6 0 0 1 12 0v12M4 21h16M9 14h6"/>'};
const HSCN={boat:'regiao',creature:'camada0',map:'regiao',sword:'laminas',people:'vila',pact:'conclave',spark:'santuario',coin:'talassa',tree:'erebo',moon:'ilha',seat:'conclave'};
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const CX={el:$('#codex'),nav:$('#cxNav'),main:$('#cxMain'),q:$('#cxQ'),mode:'hist',entry:null};
const IDX=EL.LORE.map(e=>({e,txt:norm(e.t+' '+(e.sub||'')+' '+strip(e.body))}));
const HIDX=EL.HISTORY.map((h,i)=>({h,i,txt:norm(h.y+' '+h.t+' '+h.p)}));
function markHTML(html,q){if(!q)return html;const words=norm(q).split(/\s+/).filter(w=>w.length>1);if(!words.length)return html;
 return html.replace(/>([^<]+)</g,(m,t)=>{const nt=norm(t);let out='',i=0;const hits=[];words.forEach(w=>{let k=nt.indexOf(w);while(k>=0){hits.push([k,k+w.length]);k=nt.indexOf(w,k+w.length)}});if(!hits.length)return m;hits.sort((a,b)=>a[0]-b[0]);let last=0;hits.forEach(([a,b])=>{if(a<last)return;out+=t.slice(last,a)+'<mark>'+t.slice(a,b)+'</mark>';last=b});return '>'+out+t.slice(last)+'<'})}
function entryHTML(e,q,big){const sc=e.scene&&EL.scenes[e.scene];return`<article class="entry" id="e-${e.id}"><div class="ehead"><div><span class="cat">${e.cat}</span><h2>${markHTML('>'+esc(e.t)+'<',q).slice(1,-1)}</h2><p class="sub">${esc(e.sub||'')}</p></div>${sc?`<button class="b sm gold" data-go="${e.scene}" data-e="${e.id}"><svg><use href="#i-door"/></svg><span>Ver no atlas</span></button>`:''}</div>${markHTML(e.body,q)}${big&&e.rel?`<div class="rel"><span>Leia também</span>${e.rel.filter(r=>EL.byId[r]).map(r=>`<button class="chip" data-open="${r}">${esc(EL.byId[r].t)}</button>`).join('')}</div>`:''}</article>`}
function histHTML(q){return`<h1>A história de Elysium</h1><p class="lead">De uma ilha que nem os pescadores conheciam a um território que o mundo inteiro cobiça. Role para ler, ou clique em "Ver no atlas" para visitar o lugar de cada capítulo.</p><div class="tl">${EL.HISTORY.map((h,i)=>`<section class="ch" id="h-${i}"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICO[h.s]||ICO.spark}</svg></div><p class="yr">${esc(h.y)}</p><h2>${esc(h.t)}</h2>${markHTML('<p>'+h.p+'</p>',q)}<button class="b sm" data-go="${HSCN[h.s]||'ilha'}"><svg><use href="#i-door"/></svg><span>Ver no atlas</span></button></section>`).join('')}</div>`}
function navHTML(){if(CX.mode==='hist')return'<h4>Capítulos</h4>'+EL.HISTORY.map((h,i)=>`<button data-h="${i}">${esc(h.t)}<span class="cnt">${esc(h.y)}</span></button>`).join('');
 return EL.CATS.filter(c=>c!=='História').map(c=>{const es=EL.LORE.filter(e=>e.cat===c);if(!es.length)return'';return`<h4>${c}</h4>`+es.map(e=>`<button data-e="${e.id}" class="${CX.entry===e.id&&CX.mode==='temas'?'on':''}">${esc(e.t)}</button>`).join('')}).join('')}
function cxRender(q){CX.nav.innerHTML=navHTML();$$('.cx-modes button').forEach(b=>b.setAttribute('aria-selected',b.dataset.mode===CX.mode));const m=CX.main;
 if(CX.mode==='busca'){const nq=norm(q||'');const words=nq.split(/\s+/).filter(Boolean);const score=t=>words.reduce((s,w)=>s+(t.includes(w)?1:0),0);
  const hs=words.length?HIDX.filter(x=>score(x.txt)===words.length):[];const es=words.length?IDX.map(x=>({x,s:score(x.txt)+(norm(x.e.t).includes(nq)?3:0)})).filter(r=>r.s>=words.length).sort((a,b)=>b.s-a.s):[];
  const snip=(t)=>{const k=norm(t).indexOf(words[0]);const a=Math.max(0,k-60);return(a?'…':'')+esc(t.slice(a,a+170))+'…'};
  m.innerHTML=`<h1>Busca</h1><p class="lead">${words.length?`${es.length+hs.length} resultado${es.length+hs.length===1?'':'s'} para “${esc(q)}”.`:'Digite uma palavra: Guardiões, Talassa, Lua Azul, Travessia, Giros…'}</p>`+
   (hs.length?'<h3>Na história</h3>'+hs.map(x=>`<button class="res" data-h="${x.i}"><b>${esc(x.h.t)}</b><small>${esc(x.h.y)}</small><p>${markHTML('>'+snip(x.h.p)+'<',q).slice(1,-1)}</p></button>`).join(''):'')+
   (es.length?'<h3>No codex</h3>'+es.map(r=>`<button class="res" data-e="${r.x.e.id}" data-q="1"><b>${esc(r.x.e.t)}</b><small>${r.x.e.cat}</small><p>${markHTML('>'+snip(strip(r.x.e.body))+'<',q).slice(1,-1)}</p></button>`).join(''):'')}
 else if(CX.mode==='hist'){m.innerHTML=histHTML(q);const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{root:m,threshold:.2});m.querySelectorAll('.ch').forEach(c=>io.observe(c))}
 else if(CX.mode==='temas'){const e=EL.byId[CX.entry]||EL.LORE[0];CX.entry=e.id;m.innerHTML=entryHTML(e,CX.hl,true);const on=CX.nav.querySelector(`[data-e="${e.id}"]`);if(on)on.scrollIntoView({block:'nearest'})}
 else if(CX.mode==='texto'){m.innerHTML=`<h1>Elysium: texto integral</h1><p class="lead">Toda a lore em uma página, para ler de ponta a ponta ou buscar com Ctrl+F.</p><div class="toc">${EL.CATS.map(c=>`<button class="chip" data-cat="${c}">${c}</button>`).join('')}<button class="chip" id="cxPrint">Imprimir</button></div>`+
  `<h2 class="catH" id="c-História">História</h2>`+EL.HISTORY.map(h=>`<article class="entry"><span class="cat">${esc(h.y)}</span><h2>${esc(h.t)}</h2><p>${h.p}</p></article>`).join('')+
  EL.CATS.filter(c=>c!=='História').map(c=>`<h2 class="catH" id="c-${c}">${c}</h2>`+EL.LORE.filter(e=>e.cat===c).map(e=>entryHTML(e,'',false)).join('')).join('');
  const pr=$('#cxPrint');if(pr)pr.onclick=()=>window.print()}
 m.scrollTop=0}
CX.el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.close!=null){closeCodex();return}
 if(t.dataset.mode){CX.mode=t.dataset.mode;CX.hl='';cxRender();return}
 if(t.dataset.go){const sid=t.dataset.go,eid=t.dataset.e;closeCodex();go(sid,{then:eid?()=>showInfo(eid):null});return}
 if(t.dataset.open){CX.mode='temas';CX.entry=t.dataset.open;CX.hl='';cxRender();return}
 if(t.dataset.e){CX.hl=t.dataset.q?CX.q.value:'';CX.mode='temas';CX.entry=t.dataset.e;cxRender();return}
 if(t.dataset.h!=null){if(CX.mode!=='hist'){CX.mode='hist';cxRender()}const s=$('#h-'+t.dataset.h);if(s)s.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.dataset.cat){const s=document.getElementById('c-'+t.dataset.cat);if(s)s.scrollIntoView({behavior:'smooth'})}});
CX.q.addEventListener('input',()=>{const v=CX.q.value.trim();if(v){CX.mode='busca';cxRender(v)}else{CX.mode='temas';cxRender()}});
let cxPrevFocus=null;
EL.openCodex=(mode,q)=>{cxPrevFocus=document.activeElement;CX.el.hidden=false;CX.mode=mode||'temas';CX.hl='';if(mode==='busca'){CX.q.value=q||'';cxRender(q);setTimeout(()=>CX.q.focus(),30)}else{if(mode==='temas'&&!CX.entry)CX.entry=(cur&&cur.def.lore)||'mae-ilha';cxRender();setTimeout(()=>CX.main.focus(),30)}};
function closeCodex(){CX.el.hidden=true;if(cxPrevFocus&&cxPrevFocus.focus)cxPrevFocus.focus()}
EL.onInfo=info=>{if(info&&info.id)CX.entry=info.id};

/* ---------- mapa de lugares ---------- */
const MP={el:$('#mapa')};
function mapSVG(){const I=EL.island;const circ=(a,fill)=>a.map(([x,z,r])=>`<circle cx="${x}" cy="${z}" r="${r}" fill="${fill}"/>`).join('');
 const wall='M'+I.WALL.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')+'Z';
 const P=[['arcadia',I.CAP[0],I.CAP[1],'Nova Arcádia',8,-6,'start'],['vila',I.VILA[0],I.VILA[1],'Vila da Raiz',-8,-4,'end'],['santuario',I.VILA[0]+6,I.VILA[1]+12,'Templo do Ciclo',-8,10,'end'],['ilhotas',0,-92,'Três Ilhotas',0,-9,'middle'],['talassa',I.TAL[0],I.TAL[1],'Talassa',0,24,'middle'],['elevador',I.CAP[0]-12,I.CAP[1]+8,'Poço Central',8,12,'start']];
 const INF=[['montes',I.MONT[0],I.MONT[1],'Montes do Vigia'],['poco-mortos',-62,56,'Poço dos Mortos'],['vilas-campo',-30,52,'Vilas do Anel'],['muralha',I.WALL[150][0],I.WALL[150][1],'Muralha']];
 return`<svg viewBox="-128 -126 320 290" role="img" aria-label="Mapa da ilha em forma de pata de gato"><defs><filter id="goo"><feGaussianBlur stdDeviation="7"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 26 -12"/></filter><radialGradient id="sea"><stop offset="0" stop-color="#14325a"/><stop offset="1" stop-color="#0a1630"/></radialGradient></defs>
 <rect x="-128" y="-126" width="320" height="290" fill="url(#sea)"/>
 <g filter="url(#goo)"><g fill="#5cc6c2" opacity=".55">${circ(I.PAW.pad.map(([x,z,r])=>[x,z,r+7]),'#5cc6c2')}${circ(I.PAW.toes.map(([x,z,r])=>[x,z,r+6]),'#5cc6c2')}</g></g>
 <g filter="url(#goo)">${circ(I.PAW.pad,'#6faa5a')}${circ(I.PAW.toes,'#7fb87a')}</g>
 <circle cx="${I.MONT[0]}" cy="${I.MONT[1]}" r="16" fill="#9aa09a" opacity=".8"/><circle cx="${I.MONT[0]}" cy="${I.MONT[1]}" r="7" fill="#f3f6fb"/>
 <circle cx="${I.VILA[0]}" cy="${I.VILA[1]}" r="14" fill="#2f6a3a" opacity=".8"/><circle cx="${I.CAP[0]}" cy="${I.CAP[1]}" r="12" fill="#e3dccb"/>
 <path d="${wall}" fill="none" stroke="#b9c0cc" stroke-width="2" stroke-dasharray="6 3"/>
 <line x1="62" y1="76" x2="${I.TAL[0]-10}" y2="${I.TAL[1]-8}" stroke="#e7e9ee" stroke-width="2"/><circle cx="${I.TAL[0]}" cy="${I.TAL[1]}" r="11" fill="#e8eff2"/><circle cx="${I.TAL[0]+12}" cy="${I.TAL[1]-8}" r="5" fill="#e8eff2"/><circle cx="${I.TAL[0]-4}" cy="${I.TAL[1]+13}" r="5" fill="#e8eff2"/>
 ${INF.map(([id,x,z,n])=>`<g class="rg" tabindex="0" role="button" aria-label="${n}" data-info="${id}"><circle cx="${x}" cy="${z}" r="3.6" fill="#7fd8ff" stroke="#0a0f28" stroke-width="1.2"/><text x="${x+6}" y="${z+4}" style="font-size:9.5px;fill:#bfe8ff">${n}</text></g>`).join('')}
 ${P.map(([id,x,z,n,dx,dy,an])=>`<g class="rg" tabindex="0" role="button" aria-label="Ir para ${n}" data-go="${id}"><circle cx="${x}" cy="${z}" r="5.2" fill="#e2c07a" stroke="#2a1a05" stroke-width="1.6"/><text x="${x+dx}" y="${z+dy}" text-anchor="${an}">${n}</text></g>`).join('')}
 <text x="-110" y="150" style="font-size:9px;fill:#aab1c9">Muralha das Marés: tracejado · Ponte-Selo até Talassa</text></svg>`}
const GROUPS=[['O mundo',['regiao','ilha']],['Superfície',['arcadia','vila','santuario','ilhotas','talassa']],['Na capital',['conclave','academia','laminas','giros','elisita','elevador']],['Interiores',['casa','conclave']],['Érebo',['erebo','camada0','camada1','camada2','camada3','camada4','camada5','camada6']]];
EL.openMap=()=>{MP.el.hidden=false;$('#mpSvg').innerHTML=mapSVG();$('#mpList').innerHTML=GROUPS.map(([g,ids])=>`<h4>${g}</h4><div class="grid">${ids.map(id=>{const d=EL.scenes[id];return`<button class="plc${cur&&cur.id===id?' here':''}" data-go="${id}"><b>${esc(d.title)}</b><span>${esc(d.sub||'')}</span></button>`}).join('')}</div>`).join('');setTimeout(()=>{const b=MP.el.querySelector('.plc');if(b)b.focus()},30)};
MP.el.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-info],[data-close]');if(!t)return;MP.el.hidden=true;if(t.dataset.go)go(t.dataset.go);else if(t.dataset.info)go('ilha',{then:()=>showInfo(t.dataset.info)})});
MP.el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('rg')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
EL.closeTop=()=>{if(!$('#manga').hidden){mgClose();return true}if(!CX.el.hidden){closeCodex();return true}if(!MP.el.hidden){MP.el.hidden=true;return true}return false};
[CX.el,MP.el].forEach(m=>m.addEventListener('click',e=>{if(e.target===m){m.hidden=true}}));
