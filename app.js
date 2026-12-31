/* MaCollec : toutes ses collections, par thème, avec leur valeur.
   100 % local, aucune donnée envoyée sur Internet. */
'use strict';
const $=s=>document.querySelector(s),DB='macollec';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const eur=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:n%1?2:0,minimumFractionDigits:n%1?2:0}).format(n);
const uid=()=>Math.random().toString(36).slice(2,10);
const pl=(n,w)=>n+' '+w+(n>1?'s':'');
const P='#2b0d23';
const ART={
carte:`<g transform="rotate(-9 50 45)"><rect x="24" y="8" width="50" height="72" rx="5" fill="#8d3b6d"/></g><g transform="rotate(6 66 45)"><rect x="42" y="8" width="50" height="72" rx="5" fill="#fff"/><rect x="47" y="13" width="40" height="34" rx="2" fill="#ff7a4d"/><path d="M47 38q12-12 20-3t20-5v17H47z" fill="#d93a16"/><circle cx="77" cy="22" r="5" fill="#ffe28a"/><path d="M48 54h30M48 61h38M48 68h22" stroke="${P}" stroke-width="3" stroke-linecap="round"/></g>`,
sneaker:`<path d="M13 64V33q10 6 20-4l9-8q12 20 32 25l24 5q12 3 12 13z" fill="#fff"/><path d="M13 64V33q10 6 20-4l4-3q2 22-6 38zM84 48l14 3q12 3 12 13H88q2-9-4-16z" fill="#8d3b6d"/><path d="M46 36l9-7M53 42l8-8M61 46l7-8" stroke="${P}" stroke-width="3.5" stroke-linecap="round"/><path d="M44 58q18 2 34-7" stroke="#ffcb3d" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="10" y="63" width="102" height="11" rx="5.5" fill="${P}"/><path d="M16 66h90" stroke="#fff" stroke-width="2"/>`,
voiture:`<path d="M6 62q-1-14 16-17l12-3 12-16q3-4 9-4h15q6 0 10 5l11 14q23 1 23 17v5H6z" fill="#d93a16"/><path d="M42 41l9-12q2-2 5-2h6v14zM67 27h4q4 0 6 3l8 11H67z" fill="#fff"/><path d="M6 54h108" stroke="#ffe28a" stroke-width="3"/><circle cx="108" cy="50" r="4" fill="#ffe28a"/><g fill="${P}"><circle cx="31" cy="64" r="12"/><circle cx="90" cy="64" r="12"/></g><g fill="#fff"><circle cx="31" cy="64" r="6"/><circle cx="90" cy="64" r="6"/></g>`,
montre:`<path d="M46 2h28l4 24H42zM42 64h36l-4 24H46z" fill="#8d3b6d"/><rect x="85" y="41" width="7" height="9" rx="2" fill="${P}"/><circle cx="60" cy="45" r="28" fill="${P}"/><circle cx="60" cy="45" r="22" fill="#fff"/><path d="M60 26v5M60 59v5M41 45h5M74 45h5" stroke="${P}" stroke-width="3"/><path d="M60 45V33M60 45l9 6" stroke="${P}" stroke-width="3.5" stroke-linecap="round"/><path d="M60 45l-9 11" stroke="#d93a16" stroke-width="2"/>`,
vinyle:`<circle cx="74" cy="45" r="34" fill="${P}"/><circle cx="74" cy="45" r="25" fill="none" stroke="#6d3a5e" stroke-width="2"/><circle cx="74" cy="45" r="11" fill="#ffcb3d"/><rect x="10" y="11" width="62" height="68" rx="3" fill="#fff"/><path d="M10 60l22-26 16 18 10-10 14 16v21H10z" fill="#d93a16"/>`,
piece:`<circle cx="76" cy="50" r="28" fill="#8d3b6d"/><circle cx="48" cy="42" r="32" fill="${P}"/><circle cx="46" cy="41" r="30" fill="#ffe28a"/><circle cx="46" cy="41" r="23" fill="none" stroke="${P}" stroke-width="2.5"/><path d="M46 26l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="${P}"/>`,
livre:`<path d="M20 12h34v66H20z" fill="#d93a16"/><path d="M26 22h22M26 29h14" stroke="#fff" stroke-width="3"/><path d="M56 20h20v58H56z" fill="#fff"/><path d="M61 28v34" stroke="${P}" stroke-width="3"/><g transform="rotate(12 90 78)"><path d="M78 16h22v62H78z" fill="#8d3b6d"/></g><path d="M12 78h98" stroke="${P}" stroke-width="5"/>`,
boite:`<path d="M60 10l44 18v36L60 84 16 64V28z" fill="#fff"/><path d="M60 46l44-18v36L60 84z" fill="#8d3b6d"/><path d="M60 46L16 28v36l44 20z" fill="#d93a16"/><path d="M38 19l44 18v12" stroke="${P}" stroke-width="5" fill="none"/>`};
const COL=['#ffcb3d','#ff8f6b','#7cc4e8','#f5a8c0','#b9a5ee','#8fd0b0'];
const ETATS=['Neuf','Excellent','Très bon','Bon','Usé'];
const art=k=>`<svg viewBox="0 0 120 90" aria-hidden="true">${ART[k]||ART.boite}</svg>`;
const DEPART=[['Cartes Pokémon','carte',0],['Sneakers','sneaker',1],['Voitures de modélisme vintage','voiture',2],['Montres','montre',3]];
const themesDepart=user=>DEPART.map(([name,icon,color])=>({id:uid(),user,name,icon,color}));
function vide(){const id=uid();return{cur:id,users:[{id,name:'Ma collection'}],themes:themesDepart(id),items:[]}}

/* ---------- Stockage : IndexedDB, dans ce navigateur uniquement ----------
   « state » contient profils, thèmes et objets ; « photos » contient les images, par identifiant. */
let S,PH={},db=null;
const req=r=>new Promise((ok,ko)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const fin=t=>new Promise((ok,ko)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>ko(t.error)});
const canal='BroadcastChannel'in window?new BroadcastChannel(DB):null;
async function ouvrir(){
 const o=indexedDB.open(DB,1);
 o.onupgradeneeded=()=>{o.result.createObjectStore('kv');o.result.createObjectStore('photos')};
 db=await req(o)}
async function charger(){
 const t=db.transaction(['kv','photos']),p=t.objectStore('photos');
 const [s,k,v]=await Promise.all([req(t.objectStore('kv').get('state')),req(p.getAllKeys()),req(p.getAll())]);
 PH=Object.fromEntries(k.map((x,i)=>[x,v[i]]));if(s?.users?.length)S=s}
async function nettoyer(){
 const used=new Set(S.items.map(i=>i.photo)),t=db.transaction('photos','readwrite');
 Object.keys(PH).filter(k=>!used.has(k)).forEach(k=>{t.objectStore('photos').delete(k);delete PH[k]});await fin(t)}
async function save(photos=[]){
 try{const t=db.transaction(['kv','photos'],'readwrite'),f=fin(t);t.objectStore('kv').put(S,'state');photos.forEach(k=>t.objectStore('photos').put(PH[k],k));await f;canal?.postMessage(1);return true}
 catch(e){console.error('Enregistrement impossible',e);return false}}
canal?.addEventListener('message',async()=>{await charger();undo=null;$('#toast').hidden=true;if(!$('#dlg').open)render()});

/* ---------- État de l'écran ---------- */
let q='',sort='valeur',only='',undo=null,tm,dk=null,photo='';
const themes=()=>S.themes.filter(t=>t.user===S.cur),items=()=>S.items.filter(i=>i.user===S.cur);
const th=id=>S.themes.find(t=>t.id===id),val=i=>(i.price??0)*i.qty,tot=l=>l.reduce((a,i)=>a+val(i),0);
const src=i=>i.src||PH[i.photo];
const pic=(i,t=th(i.theme))=>`<span class="pic" style="--c:${COL[t?.color]||COL[0]}">${src(i)?`<img alt="" src="${esc(src(i))}">`:art(t?.icon)}</span>`;
const prix=i=>i.price==null?'<b class="todo">À estimer</b>':`<b>${eur(val(i))}</b>`;
const row=i=>`<button class="row" data-item="${i.id}">${pic(i)}<span class="n">${esc(i.name)}<small>${esc(th(i.theme)?.name)}</small></span>${prix(i)}</button>`;
function toast(m,u){undo=u||null;const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${u?'<button id="undo">Annuler</button>':'<span></span>'}`;t.hidden=false;clearTimeout(tm);tm=setTimeout(()=>t.hidden=true,7000)}
async function commit(m,before,photos){render();const ok=await save(photos);ok?toast(m,before):toast('Enregistrement impossible : la mémoire du navigateur est pleine ou bloquée. Exportez une sauvegarde depuis votre profil.')}
function board(){
 const I=items(),T=themes(),total=tot(I),known=I.filter(i=>i.price!=null&&i.paid!=null),gain=known.reduce((a,i)=>a+(i.price-i.paid)*i.qty,0);
 const todo=I.filter(i=>i.price==null),top=I.filter(i=>i.price!=null).sort((a,b)=>val(b)-val(a)).slice(0,5);
 const n=I.reduce((a,i)=>a+i.qty,0);
 return `<section class="hero"><div class="w"><h1 style="font-size:20px;margin-bottom:6px">Valeur totale de la collection</h1><div class="sum"><div class="big" id="total">${eur(total)}</div>
 <p><b>${pl(n,'objet')}</b> dans ${pl(T.length,'thème')}${known.length?`<br><b>${gain>=0?'+':'−'}${eur(Math.abs(gain))}</b> par rapport au prix d’achat, quand il est connu`:''}</p></div>
 <div class="shelf">${T.map(t=>{const l=I.filter(i=>i.theme===t.id),v=tot(l),p=total?Math.round(v/total*100):0;return `<a class="cub" href="#theme-${t.id}"><span class="pic" style="--c:${COL[t.color]}">${art(t.icon)}</span><span class="t">${esc(t.name)}<b>${eur(v)}</b><small>${pl(l.reduce((a,i)=>a+i.qty,0),'objet')}, ${p} % du total</small><span class="bar"><i style="width:${p}%"></i></span></span></a>`}).join('')}</div>
 <button class="new" data-theme-new style="margin-top:12px;min-height:56px">Créer un thème</button></div></section>
 <div class="w cols"><section><h2>Les plus précieux</h2>${top.map(row).join('')||'<p class="note">Vos objets les plus chers apparaîtront ici dès que vous aurez saisi un prix.</p>'}</section>
 <section><h2>Prix à compléter</h2>${todo.map(row).join('')||`<p class="note">${I.length?'Tous vos objets ont un prix.':'Les objets ajoutés sans prix apparaîtront ici.'}</p>`}</section></div>${foot()}`}
const foot=()=>`<footer class="foot w note">Vos données restent dans ce navigateur. Pensez à <button class="ghost" data-export>exporter une sauvegarde</button></footer>`;
function list(t){
 const l=items().filter(i=>!t||i.theme===t.id);
 return `<div class="w"><div class="head"><div><h1>${t?esc(t.name):'Tous les objets'}</h1><p>${pl(l.reduce((a,i)=>a+i.qty,0),'objet')}, ${eur(tot(l))}</p></div>${t?`<button class="ghost" data-theme-edit="${t.id}">Modifier le thème</button>`:''}</div>
 <div class="chips"><a href="#objets" ${t?'':'aria-current="page"'}>Tous</a>${themes().map(x=>`<a href="#theme-${x.id}" ${x===t?'aria-current="page"':''}>${esc(x.name)}</a>`).join('')}</div>
 <div class="tools"><input id="q" type="search" placeholder="Rechercher un objet" aria-label="Rechercher un objet" value="${esc(q)}">
 <select id="sort" aria-label="Trier">${[['valeur','Valeur décroissante'],['valeurc','Valeur croissante'],['nom','Nom'],['recent','Ajout récent']].map(o=>`<option value="${o[0]}" ${o[0]===sort?'selected':''}>${o[1]}</option>`).join('')}</select>
 <select id="only" aria-label="Filtrer par prix">${[['','Tous les prix'],['oui','Avec prix'],['non','À estimer']].map(o=>`<option value="${o[0]}" ${o[0]===only?'selected':''}>${o[1]}</option>`).join('')}</select></div>
 <div class="grid" id="grid">${cards(t)}</div></div>${foot()}`}
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function cards(t){
 const all=items().filter(i=>!t||i.theme===t.id);
 const l=all.filter(i=>norm([i.name,i.year,i.state,i.notes,th(i.theme)?.name].join(' ')).includes(norm(q.trim()))&&(!only||(only==='oui')===(i.price!=null)));
 l.sort({valeur:(a,b)=>val(b)-val(a),valeurc:(a,b)=>(a.price==null)-(b.price==null)||val(a)-val(b),nom:(a,b)=>a.name.localeCompare(b.name,'fr'),recent:(a,b)=>b.at-a.at}[sort]);
 return l.map(i=>`<button class="card" data-item="${i.id}">${pic(i)}<span class="t"><h3>${esc(i.name)}</h3><small>${[i.year,i.state,i.qty>1?'× '+i.qty:''].filter(Boolean).map(esc).join(', ')}</small>${prix(i)}</span></button>`).join('')
 ||`<div class="empty">${art(t?.icon||'boite')}<h2>${all.length?'Aucun résultat':'Rien ici pour l’instant'}</h2><p>${all.length?'Essayez un autre mot ou un autre filtre.':'Ajoutez votre premier objet, avec ou sans prix.'}</p>${all.length?'':'<button class="main" data-add>Ajouter un objet</button>'}</div>`}
const curT=()=>{const m=location.hash.match(/^#theme-(.+)/);return m&&themes().find(t=>t.id===m[1])};
function render(){
 const t=curT(),lst=t||location.hash==='#objets';
 $('#app').innerHTML=lst?list(t):board();
 $('#who').textContent=S.users.find(u=>u.id===S.cur).name;
 document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',(a.hash==='#objets')===!!lst))}
const num=s=>{s=s.replace(/[\s\u202f€]/g,'').replace(',','.');if(!s)return null;return /^\d+(\.\d{1,2})?$/.test(s)?+s:NaN};
const show=(k,h)=>{dk=k;const d=$('#dlg');d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0};
const close=()=>{dk=null;$('#dlg').close()};
const dec=n=>n==null?'':String(n).replace('.',',');
function itemForm(id){
 const T=themes();if(!T.length)return themeForm();
 const i=S.items.find(x=>x.id===id)||{theme:curT()?.id||T[0].id,qty:1,state:'Très bon'};photo=src(i)||'';
 show({k:'item',id},`<form id="fi" novalidate><h2>${id?'Modifier l’objet':'Ajouter un objet'}</h2><div class="f">
 <label class="full">Nom<input id="i-name" maxlength="120" autocomplete="off" value="${esc(i.name)}"></label>
 <label>Thème<select id="i-theme">${T.map(t=>`<option value="${t.id}" ${t.id===i.theme?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>
 <label>État<select id="i-state">${ETATS.map(e=>`<option ${e===i.state?'selected':''}>${e}</option>`).join('')}</select></label>
 <label>Prix actuel à l’unité, en €<input id="i-price" inputmode="decimal" autocomplete="off" placeholder="Vide si à estimer" value="${dec(i.price)}"></label>
 <label>Prix d’achat à l’unité, en €<input id="i-paid" inputmode="decimal" autocomplete="off" placeholder="Facultatif" value="${dec(i.paid)}"></label>
 <label>Année<input id="i-year" maxlength="20" autocomplete="off" placeholder="Facultatif" value="${esc(i.year)}"></label>
 <label>Quantité<input id="i-qty" type="number" min="1" step="1" value="${i.qty}"></label>
 <div class="full ph"><span id="prev"></span><label>Photo<input id="i-file" type="file" accept="image/*"></label><button type="button" class="danger" id="nophoto">Retirer</button></div>
 <label class="full">Notes<textarea id="i-notes" rows="2" maxlength="1000">${esc(i.notes)}</textarea></label></div>
 <p class="err" id="err" role="alert"></p><div class="acts">${id?'<button type="button" class="danger" id="del">Supprimer</button>':''}<button type="button" class="ghost" data-close>Annuler</button><button class="main">Enregistrer</button></div></form>`);prev()}
const prev=()=>{const p=$('#prev');if(p){p.style.display='contents';p.innerHTML=pic({src:photo,theme:$('#i-theme').value});$('#nophoto').hidden=!photo}};
function themeForm(id){
 const t=th(id)||{icon:'boite',color:themes().length%COL.length};
 show({k:'theme',id},`<form id="ft" novalidate><h2>${id?'Modifier le thème':'Créer un thème'}</h2><div class="f"><label class="full">Nom<input id="t-name" maxlength="60" autocomplete="off" value="${esc(t.name)}"></label>
 <fieldset class="pick full"><legend>Illustration</legend>${Object.keys(ART).map(k=>`<label><input type="radio" name="icon" id="t-i-${k}" value="${k}" aria-label="${k}" ${k===t.icon?'checked':''}><span>${art(k)}</span></label>`).join('')}</fieldset>
 <fieldset class="pick full"><legend>Couleur</legend>${COL.map((c,n)=>`<label><input type="radio" name="color" id="t-c-${n}" value="${n}" aria-label="Couleur ${n+1}" ${n===t.color?'checked':''}><span class="co" style="--c:${c}"></span></label>`).join('')}</fieldset></div>
 <p class="err" id="err" role="alert"></p><div class="acts">${id?'<button type="button" class="danger" id="delt">Supprimer</button>':''}<button type="button" class="ghost" data-close>Annuler</button><button class="main">Enregistrer</button></div></form>`)}
function userForm(){show({k:'user'},`<form id="fu" novalidate><h2>Profils</h2><p class="note">Chaque profil a ses propres thèmes, ses objets et son tableau de bord. Les profils ne sont pas protégés par un mot de passe.</p>
 ${S.users.map(u=>`<button type="button" class="row" data-user="${u.id}"><span class="n">${esc(u.name)}</span>${u.id===S.cur?'<small>Actif</small>':''}<b>${eur(tot(S.items.filter(i=>i.user===u.id)))}</b></button>`).join('')}
 <label style="margin-top:18px">Nom du profil<input id="u-name" maxlength="40" autocomplete="off" placeholder="Nom"></label><p class="err" id="err" role="alert"></p><div class="acts"><button type="button" class="ghost" data-close>Fermer</button><button type="button" class="ghost" id="ren">Renommer l’actif</button><button class="main">Créer le profil</button></div>
 <div class="files"><p class="note">La sauvegarde contient tous les profils et les photos. Elle permet de passer d’un appareil à l’autre.</p><button type="button" class="ghost" data-export>Exporter</button><button type="button" class="ghost" id="import">Importer</button><input id="file" type="file" accept=".json,application/json" hidden>${S.users.length>1?'<button type="button" class="danger" id="delu">Supprimer le profil actif</button>':''}</div></form>`)}
const fail=(m,f)=>{$('#err').textContent=m;$(f).focus()};
addEventListener('submit',e=>{e.preventDefault();const b=JSON.stringify(S),id=dk?.id,v=s=>$(s).value.trim();
 if(e.target.id==='fi'){
  const price=num(v('#i-price')),paid=num(v('#i-paid')),qty=+v('#i-qty');
  if(!v('#i-name'))return fail('Donnez un nom à l’objet.','#i-name');
  if(Number.isNaN(price))return fail('Le prix actuel doit être un nombre, par exemple 120 ou 45,50.','#i-price');
  if(Number.isNaN(paid))return fail('Le prix d’achat doit être un nombre, par exemple 120 ou 45,50.','#i-paid');
  if(!Number.isInteger(qty)||qty<1)return fail('La quantité doit être un nombre entier, 1 ou plus.','#i-qty');
  const o={name:v('#i-name'),theme:v('#i-theme'),state:v('#i-state'),price,paid,year:v('#i-year'),qty,notes:v('#i-notes')},i=S.items.find(x=>x.id===id),neuf=photo&&photo!==(i&&src(i))?uid():'';
  if(id&&!i)return fail('Cet objet a été supprimé dans un autre onglet.','#i-name');
  if(neuf)PH[neuf]=photo;o.photo=neuf||(photo?i.photo:'');
  if(i)Object.assign(i,o);else S.items.push({id:uid(),user:S.cur,at:Date.now(),...o});
  close();commit(id?'Objet modifié':'Objet ajouté',b,neuf?[neuf]:[]);navigator.storage?.persist?.()}
 if(e.target.id==='ft'){
  const name=v('#t-name');if(!name)return fail('Donnez un nom au thème.','#t-name');
  if(themes().some(t=>t.id!==id&&norm(t.name)===norm(name)))return fail('Vous avez déjà un thème avec ce nom.','#t-name');
  const o={name,icon:$('[name=icon]:checked').value,color:+$('[name=color]:checked').value};
  if(id)Object.assign(th(id),o);else S.themes.push({id:uid(),user:S.cur,...o});
  close();commit(id?'Thème modifié':'Thème créé',b)}
 if(e.target.id==='fu'){
  const name=v('#u-name');if(!name)return fail('Donnez un nom au profil.','#u-name');
  const u=uid();S.users.push({id:u,name});S.themes.push(...themesDepart(u));S.cur=u;q='';only='';
  close();location.hash='#tableau';commit('Profil créé avec les quatre thèmes de départ',b)}});
addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset,b=JSON.stringify(S);
 if(t.id==='add'||'add'in d)itemForm();
 else if(d.item)itemForm(d.item);
 else if('themeNew'in d)themeForm();
 else if(d.themeEdit)themeForm(d.themeEdit);
 else if(t.id==='who')userForm();
 else if('close'in d)close();
 else if(d.user){S.cur=d.user;q="";only="";close();$("#toast").hidden=true;location.hash="#tableau";save();render()}
 else if(t.id==='del'){S.items=S.items.filter(i=>i.id!==dk.id);close();commit('Objet supprimé',b)}
 else if(t.id==='delt'){const n=S.items.filter(i=>i.theme===dk.id).length;if(n)return fail(`Ce thème contient ${pl(n,'objet')}. Déplacez-les ou supprimez-les d’abord.`,'#t-name');S.themes=S.themes.filter(x=>x.id!==dk.id);close();location.hash='#tableau';commit('Thème supprimé',b)}
 else if(t.id==='nophoto'){photo='';$('#i-file').value='';prev()}
 else if('export'in d)exporter();
 else if(t.id==='import')$('#file').click();
 else if(t.id==='ren'){const n=$('#u-name').value.trim();if(!n)return fail('Écrivez le nouveau nom dans le champ, puis choisissez Renommer.','#u-name');S.users.find(u=>u.id===S.cur).name=n;close();commit('Profil renommé',b)}
 else if(t.id==='delu'){const o=S.users.find(u=>u.id!==S.cur),c=S.cur;S.users=S.users.filter(u=>u.id!==c);S.themes=S.themes.filter(x=>x.user!==c);S.items=S.items.filter(x=>x.user!==c);S.cur=o.id;close();location.hash='#tableau';commit('Profil supprimé avec ses objets',b)}
 else if(t.id==='undo'&&undo){S=JSON.parse(undo);save();render();$('#toast').hidden=true}});
addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;$('#grid').innerHTML=cards(curT())}});
addEventListener('change',e=>{const i=e.target.id;
 if(i==='sort'||i==='only'){i==='sort'?sort=e.target.value:only=e.target.value;$('#grid').innerHTML=cards(curT())}
 if(i==='i-theme')prev();
 if(i==='file'&&e.target.files[0])importer(e.target.files[0]);
 if(i==='i-file'&&e.target.files[0]){const im=new Image(),u=URL.createObjectURL(e.target.files[0]),key=dk;
  im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k);c.height=Math.max(1,im.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);if(dk===key){photo=c.toDataURL('image/jpeg',.75);prev()}};
  im.onerror=()=>{URL.revokeObjectURL(u);if(dk===key)$('#err').textContent='Cette image ne peut pas être lue. Essayez un fichier JPEG ou PNG.'};im.src=u}});
$('#dlg').addEventListener('close',()=>dk=null);
addEventListener('hashchange',()=>{render();scrollTo(0,0)});

/* ---------- Sauvegarde ---------- */
function exporter(){
 const used={};S.items.forEach(i=>{if(PH[i.photo])used[i.photo]=PH[i.photo]});
 const d=new Date(),jour=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({app:'macollec',version:1,state:S,photos:used})],{type:'application/json'}));
 a.href=u;a.download=`macollec-${jour}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);toast('Sauvegarde exportée')}
// Vérifie chaque champ : un fichier abîmé ou modifié ne doit pas pouvoir casser l'application.
function lire(j){
 if(j?.app!=='macollec'||j.version!==1)throw 0;
 const id=x=>{if(!/^[a-z0-9]{1,20}$/.test(x))throw 0;return x},txt=(x,n)=>String(x??'').slice(0,n),pr=x=>typeof x==='number'&&isFinite(x)&&x>=0?x:null;
 const photos={};Object.entries(j.photos||{}).forEach(([k,v])=>{if(/^data:image\/(jpeg|png|webp);base64,/.test(v))photos[id(k)]=v});
 const users=j.state.users.map(u=>({id:id(u.id),name:txt(u.name,40)||'Profil'})),U=new Set(users.map(u=>u.id));if(!U.size)throw 0;
 const T=j.state.themes.filter(t=>U.has(t.user)).map(t=>({id:id(t.id),user:t.user,name:txt(t.name,60)||'Thème',icon:Object.hasOwn(ART,t.icon)?t.icon:'boite',color:COL[t.color]?+t.color:0})),K=new Map(T.map(t=>[t.id,t.user]));
 const I=j.state.items.filter(i=>K.get(i.theme)===i.user).map(i=>({id:id(i.id),user:i.user,theme:i.theme,name:txt(i.name,120)||'Objet',year:txt(i.year,20),state:ETATS.includes(i.state)?i.state:'Bon',qty:Number.isInteger(i.qty)&&i.qty>0?i.qty:1,price:pr(i.price),paid:pr(i.paid),notes:txt(i.notes,1000),photo:Object.hasOwn(photos,i.photo)?i.photo:'',at:+i.at||0}));
 return{photos,state:{cur:U.has(j.state.cur)?j.state.cur:users[0].id,users,themes:T,items:I}}}
async function importer(f){
 let r;try{r=lire(JSON.parse(await f.text()))}catch{$('#file').value='';return fail('Ce fichier n’est pas une sauvegarde MaCollec valide.','#u-name')}
 show({k:'import'},`<h2>Remplacer les données actuelles ?</h2><p style="margin:12px 0 20px">La sauvegarde contient ${pl(r.state.users.length,'profil')} et ${pl(r.state.items.length,'fiche')}. Elle remplacera ${pl(S.users.length,'profil')} et ${pl(S.items.length,'fiche')} sur cet appareil.</p><div class="acts"><button class="ghost" data-close>Annuler</button><button class="main" id="ok">Remplacer</button></div>`);
 $('#ok').onclick=()=>{const b=JSON.stringify(S);Object.assign(PH,r.photos);S=r.state;q='';only='';close();location.hash='#tableau';commit('Sauvegarde importée',b,Object.keys(r.photos))}}

/* ---------- Démarrage ---------- */
(async()=>{
 S=vide();let ok=true;
 try{await ouvrir();await charger();await nettoyer()}catch(e){console.error('Stockage indisponible',e);ok=false;db=null}
 render();
 if(!ok)toast('Ce navigateur bloque le stockage : vos ajouts seront perdus à la fermeture.')})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.error(e));
