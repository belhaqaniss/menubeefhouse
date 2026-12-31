import React, { useEffect,useState } from 'react';
import { initialSettings,parisNow } from './config';
const API='https://51-255-37-57.nip.io/api/reservations';
const photos=['09-dsc09693','15-dsc09724','16-dsc09719'];
const menu='https://menu.beefhouse-marseille.fr/';
const dayAt=(date:string,n=0)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const fmt=(date:string,options:Intl.DateTimeFormatOptions)=>new Date(date+'T12:00:00').toLocaleDateString('fr-FR',options);
const paths={left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',arrow:'M3 12h17m-7-7 7 7-7 7',calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',pin:'M12 22S4 14 4 9a8 8 0 1116 0c0 5-8 13-8 13ZM15 9a3 3 0 11-6 0 3 3 0 016 0',external:'M5 19 19 5M6 5h13v13',people:'M15 20v-2a6 6 0 00-12 0v2M13 7a4 4 0 11-8 0 4 4 0 018 0M16 4a4 4 0 010 7m1 2a6 6 0 014 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14'};
function Icon({name}:{name:keyof typeof paths}){return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>}
export default function Home(){
 const today=parisNow().slice(0,10);
 const [photo,showPhoto]=useState(0),[details,setDetails]=useState(false),[period,setPeriod]=useState(0),[retry,reload]=useState(0);
 const [s,setS]=useState(initialSettings),[loading,setLoading]=useState(true),[error,setError]=useState(''),[date,setDate]=useState(today),[time,setTime]=useState(''),[requestedGuests,setGuests]=useState(2),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false),[ref,setRef]=useState('');
 useEffect(()=>{fetch(API+'/settings').then(async r=>{const d:any=await r.json();if(!r.ok)throw Error(d.error);setS(d);setGuests(Math.min(2,d.maxGuests));}).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 const [availabilityData,setAvailabilityData]=useState<{date:string;byGuests:Record<string,{time:string;available:boolean}[]>}|null>(null),[checking,setChecking]=useState(false),[availabilityError,setAvailabilityError]=useState('');
 const event=s.events?.find(e=>e.date===date);
 const minGuests=event?.minGuests??1,maxGuests=event?.maxGuests??s.maxGuests;
 const guests=Math.min(maxGuests,Math.max(minGuests,requestedGuests));
 const slots=availabilityData?.date===date?(availabilityData.byGuests[String(guests)]||[]):[];
 useEffect(()=>{const controller=new AbortController();if(ref)return;setTime('');setAvailabilityData(null);setAvailabilityError('');if(!date||!s.enabled||ref)return;setChecking(true);fetch(API+'/availability?date='+encodeURIComponent(date)+'&allGuests=1',{signal:controller.signal}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'Disponibilités indisponibles.');setAvailabilityData({date,byGuests:d.byGuests});const initial=d.byGuests[String(guests)]||[];setPeriod(initial.some((v:any)=>v.time<'18:00'&&v.available)?0:1);}).catch(e=>{if(e.name!=='AbortError')setAvailabilityError(e.message)}).finally(()=>{if(!controller.signal.aborted)setChecking(false)});return()=>controller.abort();},[date,s.enabled,retry,ref]);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');if(!details||!time||busy)return;const f=new FormData(e.currentTarget);try{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({date,time,guests,name:f.get('name'),email:f.get('email'),phone:f.get('phone'),note:f.get('note'),website:f.get('website'),consent:f.get('consent')==='on'})});const d:any=await r.json();if(!r.ok){if(r.status===409){setDetails(false);reload(n=>n+1)}throw Error(d.error)}setConfirmed(d.status==='confirmed');setRef(d.id);window.scrollTo(0,0);}catch(e:any){setError(e.message||'La demande n’a pas pu être envoyée.');}finally{setBusy(false);}}
 const last=dayAt(today,s.daysAhead);
 const first=dayAt(today,5*Math.floor((Date.parse(date)-Date.parse(today))/432000000));
 const dates=Array.from({length:5},(_,i)=>dayAt(first,i)).filter(d=>d<=last);
 const events=s.events?.filter(e=>e.date>=today&&e.date<=last)||[];
 const groups=[slots.filter(v=>v.time<'18:00'),slots.filter(v=>v.time>='18:00')];
 const active=groups[period].length?period:1-period;
 function selectDate(d:string){if(d>=today&&d<=last){setDate(d);setTime('');setError('')}}
 const summary=fmt(date,{day:'numeric',month:'long'})+' · '+time+' · '+guests+(guests===1?' personne':' personnes');
 const panel=React.useRef<HTMLElement>(null);
 function step(next:boolean){setDetails(next);setError('');requestAnimationFrame(()=>{panel.current?.focus({preventScroll:true});window.scrollTo(0,0)})}
 return <main className="layout">
 <aside className="gallery" aria-label="Beef House Marseille">
 <img key={photo} src={'/images/photos/'+photos[photo]+'.webp'} alt={['Côte de bœuf grillée à la flamme','Viande grillée et tomates cerises','Pièce de bœuf et accompagnements'][photo]}/>
 <header><a className="brand" href="/relooking">BEEF HOUSE<small>MARSEILLE</small></a><a href={menu} className="menu">La carte <Icon name="external"/></a></header>
 <div className="location"><div className="kicker">MARSEILLE · VIEUX-PORT</div><h2>Beef House</h2>
 <a href="https://www.google.com/maps/search/?api=1&query=33+Quai+des+Belges+13001+Marseille" target="_blank" rel="noreferrer"><Icon name="pin"/>33 Quai des Belges, Marseille</a></div>
 <div className="slides">{photos.map((_,i)=><button type="button" key={i} aria-label={'Photo '+(i+1)} aria-pressed={i===photo} onClick={()=>showPhoto(i)}/>)}</div>
 </aside>
 <section className="panel" ref={panel} tabIndex={-1}>
 <div className="inner">
 <div className="top"><div className="kicker">RÉSERVATIONS</div><a href={menu} className="menu">La carte <Icon name="external"/></a></div>
 <h1>{ref?'Votre réservation':details?'Vos coordonnées':<>Réserver <em>une table</em></>}</h1>
 {!ref&&s.enabled&&<div className="steps"><span className={!details?'active':''}>01 &nbsp; Votre table</span><span className={details?'active':''}>02 &nbsp; Coordonnées</span></div>}
 {loading?<p role="status">Recherche des disponibilités…</p>:error&&!s.enabled?<div role="alert">{error} <button onClick={()=>location.reload()}>Réessayer</button></div>:ref?<div className="success" role="status"><span className="seal">✓</span>{confirmed?<><h3>Votre réservation est confirmée.</h3><p>Votre table est réservée. À bientôt chez Beef House !</p></>:<><h3>Votre demande est reçue.</h3><p>Elle est en attente de confirmation par notre équipe.</p></>}<p>{new Date(date+'T12:00:00').toLocaleDateString('fr-FR',{dateStyle:'long'})} · {time} · {guests} personne(s)</p><small>Votre référence : {ref}</small><a className="button secondary" href="https://menu.beefhouse-marseille.fr/">Explorer la carte</a></div>:!s.enabled?<div className="closed"><h3>À très bientôt à table.</h3><p>Les réservations en ligne ne sont pas encore ouvertes. Notre équipe prépare votre accueil.</p>{s.privacyContact&&<a href={'mailto:'+s.privacyContact}>Contacter le restaurant</a>}<a className="button secondary" href="https://menu.beefhouse-marseille.fr/">Consulter la carte</a></div>:<form onSubmit={submit}>
 <div hidden={details}>
 <fieldset className="party-choice"><legend><Icon name="people"/> Convives</legend><div className="guest-buttons" role="group" aria-label="Nombre de convives">{Array.from({length:Math.max(0,maxGuests-minGuests+1)},(_,i)=>i+minGuests).map(count=><button type="button" key={count} aria-label={count+(count===1?' convive':' convives')} aria-pressed={guests===count} disabled={busy||checking} onClick={()=>{setGuests(count);setTime('');}}>{count}</button>)}</div></fieldset>
 <div className="row"><strong className="month">{fmt(date,{month:'long',year:'numeric'})}</strong>
 <label className="calendar"><Icon name="calendar"/>Calendrier<input aria-label="Choisir une date" type="date" min={today} max={last} value={date} onClick={e=>{try{e.currentTarget.showPicker?.()}catch{}}} onChange={e=>selectDate(e.target.value)}/></label></div>
 <div className="dates" style={{gridTemplateColumns:"22px repeat("+dates.length+",minmax(0,1fr)) 22px"}}><button type="button" aria-label="Dates précédentes" disabled={first===today} onClick={()=>selectDate(dayAt(first,-1))}><Icon name="left"/></button>
 {dates.map(d=><button type="button" key={d} aria-pressed={date===d} aria-label={fmt(d,{dateStyle:'full'})} onClick={()=>selectDate(d)}><small>{fmt(d,{weekday:'short'}).replace('.','')}</small><b>{d.slice(-2)}</b>{d.slice(0,7)!==date.slice(0,7)&&<small>{fmt(d,{month:'short'})}</small>}</button>)}
 <button type="button" aria-label="Dates suivantes" disabled={dates.includes(last)} onClick={()=>selectDate(dayAt(first,5))}><Icon name="right"/></button></div>
 {events.map(e=><button className="event" type="button" key={e.id} aria-pressed={date===e.date} onClick={()=>selectDate(e.date)}><span>✧</span>{e.name} · {fmt(e.date,{day:'numeric',month:'long'})}<Icon name="right"/></button>)}
 {event&&<p className="hint">{minGuests===maxGuests?minGuests+' convive(s)':minGuests+' à '+maxGuests+' convives'} par réservation</p>}
 <div className="row"><strong>Horaire</strong>{groups.every(g=>g.length>0)&&<div className="period">{['Déjeuner','Dîner'].map((name,i)=><button type="button" key={i} aria-pressed={active===i} onClick={()=>{setPeriod(i);setTime('')}}>{name}</button>)}</div>}</div>
 {checking?<p role="status">Recherche des tables…</p>:availabilityError?<p role="alert">{availabilityError} <button type="button" onClick={()=>reload(v=>v+1)}>Réessayer</button></p>:!slots.length?<p>Aucun créneau ce jour-là. Choisissez une autre date.</p>:<div className="slots">{groups[active].map(v=><button type="button" key={v.time} disabled={!v.available} aria-pressed={v.time===time} aria-label={v.time} onClick={()=>setTime(v.time)}><span>{v.time}</span>{!v.available&&<small>Indisponible</small>}</button>)}</div>}
 {error&&<p role="alert">{error}</p>}
 <button type="button" className="button" disabled={!time||checking} onClick={()=>step(true)}>Continuer <Icon name="arrow"/></button>
 <p className="hint">{s.instantBooking?'Confirmation instantanée':'Confirmation par notre équipe'} · Heure de Paris</p>
 </div>
 <fieldset hidden={!details} disabled={!details||busy}>
 <button className="summary" type="button" onClick={()=>step(false)}><Icon name="left"/>{summary}<u>Modifier</u></button>
 <label>Nom complet<input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Prénom et nom"/></label><div className="form-grid"><label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="vous@exemple.fr"/></label><label>Téléphone<input name="phone" type="tel" autoComplete="tel" required placeholder="06 12 34 56 78"/></label></div><label>Un mot pour notre équipe <span>Facultatif</span><textarea name="note" rows={2} maxLength={1000} placeholder="Une occasion particulière, une préférence…"/></label><label className="trap" aria-hidden="true">Site web<input name="website" tabIndex={-1} autoComplete="off"/></label><label className="check"><input type="checkbox" name="consent" required/><span>J’accepte que mes coordonnées soient utilisées pour traiter cette demande. <a href="https://reservation.beefhouse-marseille.fr/confidentialite.html">Confidentialité</a></span></label>
 {details&&error&&<p role="alert">{error}</p>}
 <button className="button" disabled={busy||!time}>{busy?'Envoi en cours…':s.instantBooking?'Confirmer ma réservation':'Demander une réservation'}<Icon name="arrow"/></button>
 </fieldset></form>}
 <footer><span>33 Quai des Belges, Marseille</span><a href="/confidentialite.html">Confidentialité</a><a href="https://beefhousepointage.vercel.app/">Espace équipe</a></footer>
 </div></section></main>
}
