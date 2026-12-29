import './fonts.css';
import './digital-menu.css';
import { categories, extras } from './digital-menu-data.js';
import extraCopy from './menu-ui-translations.json';
import {languages,languageIndex,translate,itemName,itemDescription} from './menu-i18n.js';

const base=import.meta.env.BASE_URL;
let lang=languageIndex(new URLSearchParams(location.search).get('lang'));
const text=pair=>translate(pair,lang);
const name=item=>itemName(item,lang);
const description=item=>itemDescription(item,lang);
let query='';
const copy=[
  {menu:'La carte',intro:'Le goût du feu, le plaisir de la table.',welcome:'Bienvenue à votre table',search:'Rechercher un plat, une boisson…',all:'Toute la carte',extras:'Accompagnements & sauces',pdf:'Voir la carte PDF',origin:'Origine des viandes : UE',empty:'Aucun résultat ne correspond à votre recherche.',reset:'Effacer la recherche',found:'résultat(s)',nav:'Catégories de la carte',top:'Retour en haut',note:'Pour toute question sur un plat ou ses allergènes, notre équipe est à votre disposition.',tag:'Vieux-Port · Marseille',language:'Langue de la carte'},
  {menu:'The menu',intro:'The taste of fire. The pleasure of dining.',welcome:'Welcome to your table',search:'Search for food or drinks…',all:'Full menu',extras:'Sides & sauces',pdf:'View the PDF menu',origin:'Origin of meats: EU',empty:'No items match your search.',reset:'Clear search',found:'result(s)',nav:'Menu categories',top:'Back to top',note:'For any questions about a dish or its allergens, please ask our team.',tag:'Vieux-Port · Marseille',language:'Menu language'},
];
copy[0].image='Viande grillée au feu de bois';copy[0].caption='L’art de la braise';
copy[1].image='Beef grilled over a wood fire';copy[1].caption='The art of the flame';
copy.push(...extraCopy);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.normalize('NFD').replace(/[\p{M}ـ]/gu,'').toLowerCase().replace(/ς/g,'σ').replace(/œ/g,'oe');
const price=n=>new Intl.NumberFormat(languages[lang].locale,{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n);
const searchIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';

function render(){
  const t=copy[lang];
  const pdfLinks = `<div class="pdf-options"><span>${esc(t.pdf)}</span><div>
    <a href="${base}menu-beef-house-fr.pdf" target="_blank" rel="noopener" lang="fr" aria-label="Carte PDF en français">PDF FR ↗</a>
    <a href="${base}menu-beef-house-en.pdf" target="_blank" rel="noopener" lang="en" aria-label="English menu PDF">PDF EN ↗</a>
  </div></div>`;
  document.documentElement.lang=lang===4?'zh-Hans':languages[lang].code;document.documentElement.dir=languages[lang].dir||'ltr';document.title=`Beef House — ${t.menu} | Marseille`;
  document.querySelector('#app').innerHTML=`<a class="skip" href="#carte">${t.menu}</a>
  <header class="masthead"><a class="brand" href="#top" aria-label="Beef House"><span>BEEF HOUSE</span><small>VIEUX-PORT · STEAK HOUSE PREMIUM</small></a><div class="language" dir="ltr" role="group" aria-label="${t.language}">${languages.map((l,i)=>`<button data-lang="${i}" lang="${l.code}" aria-label="${l.name}" aria-pressed="${lang===i}">${l.label}</button>`).join('')}</div></header>
  <main id="top"><section class="intro"><div class="intro-copy"><p class="eyebrow">${t.welcome}</p><h1>${t.menu}<span>.</span></h1><p class="intro-line">${t.intro}</p><p class="location" dir="ltr">33 Quai des Belges <span>·</span> Marseille</p></div><figure><img src="${base}images/photos/31-dsc06330.webp" alt="${t.image}" fetchpriority="high"><figcaption>${t.caption}</figcaption></figure></section>
  <div class="menu-layout"><aside class="navigation"><p class="eyebrow nav-title">${t.menu}</p><nav aria-label="${t.nav}">${categories.map((c,i)=>`<a href="#${c.id}"><span class="nav-number">${String(i+1).padStart(2,'0')}</span>${text(c.short)}</a>`).join('')}<a href="#accompagnements"><span class="nav-number">${String(categories.length+1).padStart(2,'0')}</span>${t.extras}</a></nav>${pdfLinks}</aside>
  <div class="menu-content" id="carte"><div class="search-row"><label class="search">${searchIcon}<input type="search" id="menu-search" placeholder="${t.search}" aria-label="${t.search}" value="${esc(query)}"><button class="clear-search" aria-label="${t.reset}" ${query?'':'hidden'}>×</button></label><p class="search-status" role="status" aria-live="polite"></p></div><div id="menu-sections"></div><p class="allergen-note">${t.note}</p></div></div></main>
  <footer><div><span class="footer-brand">BEEF HOUSE</span><p>${t.tag}</p></div><p>${t.origin}</p>${pdfLinks}<a href="#top">${t.top} ↑</a></footer>`;
  renderSections();
  document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{
    lang=Number(button.dataset.lang);const url=new URL(location.href);url.searchParams.set('lang',languages[lang].code);history.replaceState(null,'',url);render();document.querySelector(`[data-lang="${lang}"]`)?.focus();
  }));
  document.querySelector('#menu-search').addEventListener('input',e=>{query=e.target.value;renderSections();});
  document.querySelector('.clear-search').addEventListener('click',resetSearch);
  document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{if(query)resetSearch();document.querySelectorAll('nav a').forEach(n=>n.removeAttribute('aria-current'));a.setAttribute('aria-current','location');}));
}
function resetSearch(){query='';document.querySelector('#menu-search').value='';renderSections();}
function renderSections(){
  const t=copy[lang];const term=norm(query.trim());let count=0;
  const html=categories.map((c,index)=>{
    const items=c.items.filter(item=>!term||norm([name(item),description(item),text(c.name),(c.notice?text(c.notice):'')].join(' ')).includes(term));count+=items.length;
    if(!items.length)return '';
    return `<section class="menu-section" id="${c.id}" aria-labelledby="title-${c.id}"><header class="category-heading"><span>${String(index+1).padStart(2,'0')}</span><h2 id="title-${c.id}">${text(c.name)}</h2><i aria-hidden="true"></i></header>${c.notice?`<p class="availability-note">${esc(text(c.notice))}</p>`:''}<div class="dish-list">${items.map(item=>`<article class="dish"><div><h3>${esc(name(item))}</h3>${description(item)?`<p>${esc(description(item))}</p>`:''}</div>${item[2]==null?'':`<span class="price" dir="ltr">${price(item[2])}</span>`}</article>`).join('')}</div></section>`;
  }).join('');
  const extraGroups=extras.map(group=>({...group,items:group.items.filter(item=>!term||norm(name(item)+' '+text(group.name)).includes(term))})).filter(g=>g.items.length);
  count+=extraGroups.reduce((sum,g)=>sum+g.items.length,0);
  document.querySelector('#menu-sections').innerHTML=html+(extraGroups.length?`<section class="menu-section" id="accompagnements"><header class="category-heading"><span>${String(categories.length+1).padStart(2,'0')}</span><h2>${t.extras}</h2><i aria-hidden="true"></i></header><div class="extras-grid">${extraGroups.map(group=>`<div class="extras-card"><h3>${text(group.name)}<span dir="ltr">+${price(group.price)}</span></h3><ul>${group.items.map(item=>`<li>${esc(name(item))}</li>`).join('')}</ul></div>`).join('')}</div></section>`:'')+(!count?`<div class="empty"><p>${t.empty}</p><button id="reset-results">${t.reset}</button></div>`:'');
  document.querySelector('#reset-results')?.addEventListener('click',resetSearch);
  document.querySelector('.search-status').textContent=term?`${count} ${t.found}`:'';
  document.querySelector('.clear-search').hidden=!query;
}
render();

// Only the brunch is editable. Keep the bundled menu if the API is unavailable.
async function loadPublicBrunch(){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  try{
    const api=String(import.meta.env.VITE_BRUNCH_API_URL||'https://51-255-37-57.nip.io/api');
    const url=new URL(api);url.searchParams.set('action','publicBrunch');
    const response=await fetch(url,{cache:'no-store',signal:controller.signal});
    if(!response.ok)return;
    const result=await response.json(),value=result.brunch;
    if(!result.success||!value||!Array.isArray(value.notice)||value.notice.length!==2||!value.notice.every(v=>typeof v==='string')||!Array.isArray(value.items)||value.items.length<1||value.items.length>30)return;
    if(!value.items.every(item=>Array.isArray(item)&&item.length===5&&[0,1,3,4].every(i=>typeof item[i]==='string')&&Number.isFinite(item[2])&&item[2]>=0))return;
    const brunch=categories.find(category=>category.id==='brunch');
    if(brunch){brunch.notice=value.notice;brunch.items=value.items;renderSections();}
  }catch{ /* Static menu remains available, even while the backend is offline. */ }
  finally{clearTimeout(timeout)}
}
void loadPublicBrunch();
