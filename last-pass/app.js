const $=s=>document.querySelector(s), ed=['Stanley Theatre · 1980','Rainbow Beach · 2027','Both passes · 1980 + 2027'],modal=$('#modal'),body=$('#body'),cat=$('#category'),search=$('#search')
const cdesc={'The pass collection':'The pass itself, made as a keepsake you can hold.','Pocket collectibles':'Small enough to carry every day.','Festival wear':'Wear the pass to the show and after.','Jerseys and jackets':'Heavier wear with the pass artwork stitched or printed on.','Hemp goods':'Made from hemp, with the pass artwork on it.','At home':'For the kitchen, couch and bedroom.','Wall and desk':'To hang on a wall or keep on a desk.','Record room':'For the record collector and the DJ.','Collector editions':'A fuller keepsake set for serious collectors.','Desktop workshop':'Small display pieces for a desk or shelf.','Display pieces':'Statement pieces to put the pass on show.','Auto':'For the car.'}
const edesc=['A replica of the Stanley Theatre backstage pass from September 23, 1980.','Our Rainbow Beach VIP pass for SelassieFest, July 24, 2027.','Both passes together on one piece: Stanley Theatre 1980 and Rainbow Beach 2027.']
const about=(g,e)=>'<p class="about">'+(cdesc[g]||'A keepsake made around the pass.')+' '+edesc[e]+'</p>'
let edition=0,limit=12,favorites=[]
try{favorites=JSON.parse(localStorage.getItem('passLikes')||'[]').filter(k=>/^([0-9]{1,2})-[012]$/.test(k))}catch{}
const key=(i,e)=>i+'-'+e
for(const g of new Set(items.map(a=>a[0])))cat.add(new Option(g,g))
function card(i,e){
 const [g,name,paths]=items[i],liked=favorites.includes(key(i,e))
 return `<article class="item"><button class="open" data-open="${i}-${e}"><span class="pic"><img loading="lazy" src="${paths[e]}" alt=""></span><small>${edition<0?ed[e]:g}</small><strong>${name}</strong>Make an offer ↗</button><button class="heart" data-save="${i}-${e}" aria-label="${liked?'Unsave':'Save'} ${name}">${liked?'♥':'♡'}</button></article>`
}
function render(){
 $('#saved').textContent='♡ Saved ('+favorites.length+')'
 document.querySelectorAll('#tabs button').forEach((b,e)=>b.setAttribute('aria-pressed',edition===e))
 let list=edition<0?favorites.map(k=>k.split('-').map(Number)):items.map((_,i)=>[i,edition])
 list=list.filter(([i])=>(!cat.value||cat.value===items[i][0])&&items[i].slice(0,2).join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
 $('#grid').innerHTML=list.slice(0,limit).map(pair=>card(...pair)).join('')||'<p>No matches here. Try another search or edition.</p>'
 $('#more').hidden=limit>=list.length
 $('#count').textContent=list.length+(edition<0?' saved':' designs')
 $('h2').textContent=edition<0?'Saved designs':'Choose your edition'
}
function reset(e){edition=e;limit=12;search.value=cat.value='';render()}
document.querySelectorAll('#tabs button').forEach((b,e)=>b.onclick=()=>{edition=e;render()})
$('#saved').onclick=()=>{reset(-1);$('#collection').scrollIntoView()}
$('#reset').onclick=()=>reset(edition<0?0:edition)
search.oninput=cat.onchange=()=>{limit=12;render()}
$('#more').onclick=()=>{limit+=12;render()}
$('#grid').onclick=ev=>{
 const b=ev.target.closest('button');if(!b)return
 const k=b.dataset.save
 if(!k)return offer(...b.dataset.open.split('-').map(Number))
 favorites=favorites.includes(k)?favorites.filter(v=>v!==k):[...favorites,k]
 try{localStorage.setItem('passLikes',JSON.stringify(favorites))}catch{}
 render();document.querySelector('[data-save="'+k+'"]')?.focus({preventScroll:true})
}
function show(html){body.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
$('.close').onclick=()=>modal.close()
const info=(title,copy)=>show('<div class="content"><h3>'+title+'</h3>'+copy+'</div>')
$('#how').onclick=()=>info('How it works','<p>Choose an edition, explore the designs and tap the heart to save favorites on this device.</p><p>Open a design and suggest what you would pay for one item in US dollars. Private offers help us decide what to make.</p><p>No prices are shown and nothing is charged. A paired design counts as one item.</p>')
function offer(i,e){
 const [group,name,paths]=items[i]
 show(`<div class="detail"><img id="drawing" src="${paths[e]}" alt="${name}"><form class="content"><small>PRIVATE OFFER · NO PAYMENT</small><h3>${name}</h3><div id="about">${about(group,e)}</div>
 <label>Edition<select id="version">${ed.map((v,j)=>'<option '+(j===e?'selected':'')+'>'+v+'</option>').join('')}</select></label>
 <label>What would you pay for one? (USD)<input type="number" name="amount" required min="0.01" step="0.01" inputmode="decimal"></label>
 <label>Email for follow-up<input type="email" name="email" autocomplete="email" required maxlength="254"></label>
 <p class="note">Private. Nothing is charged. Tell us what it is worth to you.</p>
 <button class="cta">${endpoint?'Submit private offer':'Prepare email offer'} →</button><p role="status"></p></form></div>`)
 $('#version').onchange=ev=>{e=ev.target.selectedIndex;$('#drawing').src=paths[e];$('#about').innerHTML=about(group,e)}
 const form=$('form')
 form.onsubmit=async ev=>{
 ev.preventDefault()
 const values=new FormData(form),amount=Number(values.get('amount')).toFixed(2),email=values.get('email').trim()
 const subject='The Last Pass / '+(i+1)+' / '+name+' / '+ed[e]
 const message=subject+'\nPrivate offer for one item in USD: '+amount+'\nContact: '+email+'\nI agree to product planning and follow-up about this design. This offer is nonbinding.'
 if(!endpoint){
 const link='mailto:'+inbox+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message)
 info('One step left','<p>Send the draft in your email app to finish. If it didn’t open, copy these details into an email to '+inbox+'.</p><textarea readonly aria-label="Your offer"></textarea><a id="draft">Open email draft again</a>')
 $('textarea').value=message;$('#draft').href=link;location.href=link;return
 }
 const btn=form.querySelector('button');btn.disabled=true;btn.textContent='Sending…'
 try{
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:anonKey,Authorization:'Bearer '+anonKey},body:JSON.stringify({p_product:i+1,p_edition:e,p_amount:Number(amount),p_email:email}),signal:AbortSignal.timeout(15000)})
 if(!response.ok)throw Error()
 if(form.isConnected)info('Offer received','<p>Thank you. Your offer for the '+name+' · '+ed[e]+' is in.</p>')
 }catch{form.querySelector('[role=status]').textContent='Submission unconfirmed. Retry or contact '+inbox;btn.disabled=false;btn.textContent='Try again'}
 }
}
render()
