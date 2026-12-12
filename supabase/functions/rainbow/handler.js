import {dates,roles,council,shift,areas,states,statusList} from './data.js'
const env=k=>Deno.env.get(k)||''
function check(ok,msg='Check the submitted fields.',code=400){if(!ok)throw {msg,code}}
function choice(x,a){check(typeof x==='string'&&a.includes(x));return x}
function str(x){check(typeof x==='string'&&x.trim().length&&x.length<=120&&!/[\x00-\x1F]/.test(x));return x.trim()}
function num(x,min=0){check(/^\d{1,5}$/.test(String(x))&&+x>=min&&+x<=10000);return +x}
export function intake(k,p){
 if(k==='feedback'){
 let o={date:choice(p.date,dates),group:choice(p.group,['Teen','Parent','Host','Neighbor','Park visitor','Partner']),idea:choice(p.idea,['No preference',...areas,'Pickup','Access','Welcome','Communication'])}
 for(let i=0;i<7;i++)o['q'+i]=choice(p['q'+i],['Skip','Yes','No'])
 return o
 }
 check(p.agree==='on'&&Array.isArray(p.dates)&&p.dates.length&&p.dates.length<=14)
 let o={name:str(p.name),email:str(p.email).toLowerCase(),dates:[...new Set(p.dates.map(d=>choice(d,dates)))],status:'Pending',roster:{},agreed:true}
 check(/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(o.email))
 o.role=choice(p.role,k==='adult'?roles:k==='youth'?council:['Mentors','Food & water','Arts & DJs','Sports','Community outreach','Accessibility','Wellness','Sponsorship','Other'])
 if(k!=='youth')o.shift=choice(p.shift,shift)
 if(k==='partner'){o.org=str(p.org);o.size=num(p.size,1)}
 return o
}
export function decide(k,o,p){
 o.status=choice(p.status,statusList)
 if(k==='adult'){o.screen=p.screen===true;o.train=p.train===true;check(o.status!=='Approved'||o.screen&&o.train)}
 if(k==='youth'){o.guardian=p.guardian===true;check(o.status!=='Approved'||o.guardian)}
 check(o.status==='Approved'||!states.slice(1,4).includes(p.state))
 o.roster[choice(p.date,o.dates)]=choice(p.state,states)
 if(o.status!=='Approved')for(let d in o.roster)if(o.roster[d]==='Assigned')o.roster[d]='Cancelled'
 return o
}
export async function handle(req){
 const origin=env('RB_ORIGIN'),base=env('SUPABASE_URL'),key=env('SUPABASE_SERVICE_ROLE_KEY')
 const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'}
 const reply=(data,status=200)=>new Response(JSON.stringify(data),{headers,status})
 try{
 check(origin&&req.headers.get('origin')===origin,'Origin denied',403)
 if(req.method==='OPTIONS')return reply({})
 check(req.method==='POST'&&req.headers.get('content-type')?.startsWith('application/json'))
 let raw=await req.text();check(raw.length<6000)
 let {action:a,data:p}=JSON.parse(raw);check(p&&typeof p==='object')
 const db=async(path,method='GET',body)=>{
 const r=await fetch(base+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(body)})
 check(r.status!==409,'A record already exists. Contact the coordinator or refresh.',409)
 check(r.ok,'Database unavailable. Please retry.',503);return r.json()}
 const records='rb27_records'
 if(['adult','partner','youth','feedback'].includes(a)){
 let payload=intake(a,p)
 let ip=req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown'
 let k=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key+ip)))).join('-')
 check(await db('rpc/rb27_allow','POST',{k}),'Too many requests. Try later.',429)
 await db(records,'POST',{kind:a,payload});return reply({ok:true})
 }
 const auth=req.headers.get('Authorization');check(auth?.startsWith('Bearer '),'Sign in required.',401)
 const u=await fetch(base+'/auth/v1/user',{headers:{apikey:key,Authorization:auth}})
 check(u.ok,'Sign in again.',401)
 const {id:uid}=await u.json();check(uid&&env('RB_STAFF_IDS').split(',').map(x=>x.trim()).includes(uid),'Staff access required.',403)
 if(a==='list'){
 let all=[]
 for(;;){let rows=await db(records+'?order=created_at.asc,id.asc&limit=500&offset='+all.length);if(!rows.length)break
 all.push(...rows.map(r=>({...r.payload,id:r.id,rev:r.rev,kind:r.kind})))}
 return reply(all)}
 let d=choice(p.date,dates)
 let save=async(query,payload)=>{check(Number.isSafeInteger(p.rev)&&p.rev>0)
 let rows=await db(records+'?'+query+'&rev=eq.'+p.rev,'PATCH',{payload,rev:p.rev+1,edited_by:uid})
 check(rows.length===1,'Data changed. Refresh and retry.',409)}
 if(a==='review'){
 let o={date:d,action:str(p.action),owner:str(p.owner),due:str(p.due),closed:p.closed==='on'}
 check(/^\d{4}-\d\d-\d\d$/.test(o.due))
 for(let i=0;i<12;i++)o['c'+i]=p['c'+i]==='on'
 for(let i=0;i<7;i++)o['n'+i]=num(p['n'+i])
 if(p.rev)await save('kind=eq.review&payload->>date=eq.'+d,o)
 else await db(records,'POST',{kind:'review',payload:o,edited_by:uid})
 return reply({ok:true})}
 check(/^[0-9a-f-]{36}$/.test(p.id))
 let query='id=eq.'+p.id
 let [r]=await db(records+'?'+query)
 check(r&&['adult','partner','youth'].includes(r.kind)&&r.payload.dates.includes(d)&&r.rev===p.rev,'Refresh the roster.',409)
 let o=r.payload
 if(a==='update')await save(query,decide(r.kind,o,p))
 else if(a==='mail'){
 check(env('RESEND_API_KEY')&&env('RB_FROM'),'Email not configured.',503)
 let state=o.roster[d]||'Available'
 let text=['Rainbow Beach Community Ambassadors','Summer 2027 · Rainbow Beach Park, Chicago','Season application: '+o.status,'Interest: '+o.role,'Wednesday '+d+' · '+(o.shift||'4–8 pm')+' Chicago time','Date status: '+state,'Only Assigned confirms a scheduled role. Dates remain subject to event approval. Call 312-296-9816 for changes or to withdraw.','Ras Tafari Inc.'].join('\n')
 let mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env('RESEND_API_KEY'),'Content-Type':'application/json','Idempotency-Key':'rb27-'+r.id+'-'+d+'-'+o.status+'-'+state.replaceAll(' ','-')},body:JSON.stringify({from:env('RB_FROM'),to:[o.email],subject:'Rainbow Wednesday Social · '+d+' update',text})})
 check(mail.ok,'Resend did not confirm acceptance.',502)
 o.sent=d+' · '+o.status+' · '+state+' · '+new Date().toISOString();o.mailId=(await mail.json()).id
 await save(query,o)
 }else check(false)
 return reply({ok:true})
 }catch(e){return reply({error:e.msg||'Unable to process request.'},e.code||400)}
}
