import { createClient } from '@supabase/supabase-js';
import QRCode from 'qrcode';
export const db=createClient('https://sqlavkrtdimouegjtjvu.supabase.co','sb_publishable_8cIm5d6i5mv8s5yGyEcr6w_AYcbBRxy');
const centres=['Lucknow','Basti','Gorakhpur'].map((district,i)=>({id:i+1,district,state:'Uttar Pradesh',centre_name:district+' Mandi',centre_code:'UP0'+(i+1),total_counters:1,status:'active'}));
const commodities=[['Wheat','गेहूँ',2425],['Paddy','धान',2369],['Maize','मक्का',2400],['Mustard','सरसों',5950]].map(([name_en,name_hi,msp_per_quintal],i)=>({name_en,name_hi,msp_per_quintal,id:i+1,season:i===0||i===3?'Rabi':'Kharif',category:i===3?'Oilseed':'Cereal',max_moisture_limit_pct:14}));
const listeners=new Map();
export const socket={emit(){},on(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn)},off(name,fn){if(fn)listeners.get(name)?.delete(fn);else listeners.delete(name)}};
setInterval(()=>{if(!document.hidden)for(const fn of listeners.get('queue_updated')||[])fn({})},15000);
const tokenNumber=id=>'KS-'+String(id).padStart(6,'0')
const ok=data=>({success:true,...data})
const fail=message=>({success:false,message})
const centreId=name=>centres.find(c=>c.centre_name===name)?.id
const slots=['09:00','11:00','13:00','15:00']
const day=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
async function rpc(b){
 const {data,error}=await db.rpc('ks_queue',{b})
 if(error)throw Error(error.code==='P0001'?error.message:'Sign in with an authorized account.')
 return data
}
async function board(){
 const {data,error}=await db.rpc('ks_board')
 if(error)throw Error('Queue temporarily unavailable')
 return data
}
function format(r){
 const c=centres.find(c=>c.centre_name===r.centre), crop=commodities.find(c=>c.name_en===r.crop)
 const amount=(r.weight||0)*(r.rate||0)/100
 return {...r,token_number:tokenNumber(r.id),centre_name:r.centre,centre_id:c?.id,centre_district:c?.district,
 farmer_name:r.farmer||'—',crop_name_en:r.crop||'—',crop_name_hi:crop?.name_hi||'—',estimated_quantity_qtl:r.quantity,
 slot_date:r.day,slot_time_window:r.slot,assigned_counter:1,msp_per_quintal:r.rate||crop?.msp_per_quintal,
 status:({Booked:'BOOKED',Serving:'IN_INSPECTION',Inspected:'IN_INSPECTION',Weighed:'WEIGHED',Rejected:'REJECTED',Cancelled:'CANCELLED'})[r.status]||'PROCURED',
 receipt_number:'JF-'+r.id,net_payable_amount:amount,amount,net_quantity_qtl:r.weight/100,msp_rate_per_qtl:r.rate,
 payment_status:r.status==='Paid'?'PAID_TO_BANK':r.status==='Sanctioned'?'SANCTIONED_BY_TREASURY':'VERIFIED_BY_MANDI',
 created_at:r.updated,utr_number:r.reference}
}
async function withQR(t){
 return {...t,qr_code_hash:await QRCode.toDataURL(t.token_number,{margin:2})}
}
export async function profile(){
 const {data:{session}}=await db.auth.getSession()
 if(!session)return null
 const data=await rpc({action:'list'})
 return {id:session.user.id,full_name:session.user.user_metadata.full_name||'KrishiSetu',role:({Admin:'admin',Farmer:'farmer',Operator:'centre_officer'})[data.role],assigned_centre_id:centreId(data.centre),assigned_centre_name:data.centre}
}
export async function apiRequest(endpoint,method='GET',b={}){
 try{
 const url=new URL(endpoint,location.origin),p=url.pathname,parts=p.split('/'),id=Number(parts[3])
 if(method==='GET'&&p==='/centres')return ok({centres})
 if(method==='GET'&&p==='/centres/commodities')return ok({commodities})
 if(p==='/auth/profile')return ok({user:await profile()})
 if(p==='/auth/users'&&method==='GET')return ok({users:[]})
 if(p==='/analytics/notifications')return ok({notifications:[]})
 if(p.endsWith('/slots')){
 const date=url.searchParams.get('date'),rows=await board()
 return ok({slots:slots.map(time_window=>{
 const remaining_capacity=10-rows.filter(t=>t.day===date&&t.slot===time_window&&centreId(t.centre)===+parts[2]).length
 return {time_window,remaining_capacity,max_capacity:10,is_available:remaining_capacity>0&&Date.parse(date+'T'+time_window+':00+05:30')>Date.now()}
 })})
 }
 const session=(await db.auth.getSession()).data.session
 const list=async()=>session?(await rpc({action:'list'})).rows:[]
 if(p==='/tokens/book'){
 const r=await rpc({action:'book',centre:centres[b.centre_id-1].centre_name,crop:commodities[b.commodity_id-1].name_en,day:b.slot_date,slot:b.slot_time_window,quantity:b.estimated_quantity_qtl,farmer:session?.user.user_metadata.full_name||'Farmer'})
 return ok({token:await withQR(format((await list()).find(t=>t.id===r.id)))})
 }
 if(p.endsWith('/cancel'))return ok(await rpc({action:'cancel',id:+parts[2]}))
 if(p==='/tokens/my-tokens')return ok({tokens:await Promise.all((await list()).reverse().map(t=>withQR(format(t))))})
 if(p==='/tokens/search'||p==='/payments/track'){
 const q=(url.searchParams.get('q')||url.searchParams.get('query')||'').trim().toUpperCase()
 const tokens=(await list()).map(format).filter(t=>[t.token_number,t.receipt_number,String(t.id)].includes(q))
 if(!tokens.length)return fail('Sign in and enter your token number.')
 return ok({tokens,token:tokens[0],payments:tokens.filter(t=>t.status==='PROCURED'),is_in_pipeline:tokens[0].status!=='PROCURED'})
 }
 if(p.startsWith('/queue/')){
 const own=await list(),rows=await board()
 const selected=own.find(t=>t.id===id)
 const cid=parts[2]==='farmer'?centreId(selected?.centre):id
 const items=rows.filter(t=>centreId(t.centre)===cid&&t.day===day()).map(t=>format(own.find(x=>x.id===t.id)||t))
 const waitingQueue=items.filter(t=>t.status==='BOOKED').map((t,i)=>({...t,eta_minutes:10*i,queue_position:i+1}))
 const currentlyServing=items.filter(t=>['IN_INSPECTION','WEIGHED'].includes(t.status))
 if(p==='/queue/checkin'){
 const found=own.find(t=>tokenNumber(t.id)===b.token_number)
 if(!found||found.day!==day())return fail('No matching token for today')
 await rpc({action:'call',id:found.id})
 return ok({token:format({...found,status:'Serving'})})
 }
 if(p.endsWith('/call-next')){
 if(!waitingQueue.length)return fail('No waiting tokens')
 await rpc({action:'call',id:waitingQueue[0].id})
 return ok({token:{...waitingQueue[0],status:'IN_INSPECTION'}})
 }
 if(parts[2]==='farmer'){
 if(!selected)return fail('No token')
 const i=items.filter(t=>['IN_INSPECTION','WEIGHED','BOOKED'].includes(t.status)).findIndex(t=>t.id===id)
 return ok({token:format(selected),queuePosition:{farmersAhead:Math.max(i,0),etaMinutes:Math.max(i,0)*10,counter:1,isMyTurnSoon:i>=0&&i<=1}})
 }
 return ok({centre:centres[cid-1],currentlyServing,waitingQueue,stats:{total_tokens:items.length,waiting_count:waitingQueue.length,completed_count:items.filter(t=>t.status==='PROCURED').length}})
 }
 if(p.startsWith('/procurement/')){
 const action=({'quality-inspection':'inspect',weighment:'weigh',confirm:'confirm'})[parts[2]]
 const t=(await list()).find(t=>t.id===b.token_id)
 await rpc({action,id:t.id,grade:b.grade,weight:b.gross_weight_kg-b.tare_weight_kg,rate:format(t).msp_per_quintal})
 const result=format((await list()).find(x=>x.id===t.id))
 return ok({...result,msp_rate:result.rate,net_weight_quintals:result.net_quantity_qtl})
 }
 if(['/payments/sanction','/payments/disburse'].includes(p)){
 for(const id of b.payment_ids)await rpc({action:p.endsWith('sanction')?'sanction':'paid',id,reference:'DEMO-'+id})
 return ok({})
 }
 if(p==='/payments/all'||p==='/analytics/dashboard'){
 const payments=(await list()).map(format).filter(t=>t.status==='PROCURED'),paid=payments.filter(t=>t.payment_status==='PAID_TO_BANK')
 const sum=payments.reduce((a,x)=>a+x.net_quantity_qtl,0)
 return ok({payments,commodityBreakdown:[],kpis:{total_procured_metric_tons:sum/10,total_procured_quintals:sum,paid_farmers_count:paid.length,total_dbt_disbursed:paid.reduce((a,x)=>a+x.amount,0)}})
 }
 return fail('This action requires project administrator setup.')
 }catch(e){return fail(e.message)}
}
