import React,{useEffect,useState} from 'react'
import {centres,crops,slots,token,today} from './data'
import {db,Login} from './auth'
type T={id:number,centre:string,farmer:string,crop:string,quantity:number,day:string,slot:string,status:string,weight:number|null,rate:number|null,grade:string|null,reference:string|null,updated:string,owner?:null}
const amount=(t:T)=>(t.weight||0)*(t.rate||0)/100
const money=(n:number)=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2})
const opts=(xs:string[])=>xs.map(x=><option key={x}>{x}</option>)
export default function Home(){
 const [rows,set]=useState<T[]>([]),[centre,choose]=useState(centres[0]),[tab,go]=useState('Booking'),[msg,say]=useState(''),[busy,lock]=useState(false),[search,find]=useState(''),[selected,show]=useState(0),[live,connect]=useState(false)
 const [role,roleSet]=useState(''),[problem,error]=useState(false)
 const demo=role==='Demo',farmer=role==='Farmer',operator=role==='Operator'
 async function refresh(){
  try{
   if(!db||!(await db.auth.getSession()).data.session){
    roleSet('Demo');connect(true);error(false)
    set(centres.map((centre,i)=>({id:i+1,centre,farmer:'Sample farmer',day:today(),slot:'09:00',crop:'Wheat',quantity:5,owner:null,weight:null,rate:null,grade:null,reference:null,status:'Booked',updated:''})))
    return
   }
   const {data,error:failure}=await db.rpc('ks_queue',{b:{action:'list'}});if(failure)throw failure
   set(data.rows);roleSet(data.role);if(data.centre)choose(data.centre);connect(true);error(false)
  }catch{connect(false);error(true);set([])}
 }
 useEffect(()=>{refresh()},[])
 useEffect(()=>{if(!role||demo)return;const interval=setInterval(refresh,5000);return()=>clearInterval(interval)},[role])
 async function send(action:string,id=0,form?:HTMLFormElement){
  const data:any=form?Object.fromEntries(new FormData(form)):{}
  for(const k of ['quantity','weight','rate'])if(k in data)data[k]=Number(data[k])
  if(demo){
   const next=action==='book'?Math.max(0,...rows.map(t=>t.id))+1:id
   const updated=action==='book'?[...rows,{...data,id:next,centre,status:'Booked'}]:rows.map(t=>t.id===id?{...t,...data,status:action==='call'?'Serving':action==='weigh'?'Payment pending':action==='paid'?'Paid':'Cancelled'}:t)
   set(updated.sort((a,b)=>(a.day+a.slot).localeCompare(b.day+b.slot)||a.id-b.id))
   show(next);find('');say(token(next)+' updated in demo only.')
   if(action==='weigh')go('Payments')
   return
  }
  lock(true);say('')
  try{
   const {data:result,error:failure}=await db!.rpc('ks_queue',{b:{...data,action,id,centre}})
   if(failure){say(failure.code==='P0001'?failure.message:'Could not save. Check inputs and permissions.');return}
   await refresh();find('');show(result.id);say(token(result.id)+(action==='book'?' booked successfully.':' updated.'))
   if(action==='weigh')go('Payments')
  }catch{say('Check the connection and refresh before trying again.')}finally{lock(false)}
 }
 const list=rows.filter(t=>t.centre===centre)
 const queue=list.filter(t=>['Booked','Serving'].includes(t.status))
 const serving=queue.find(t=>t.status==='Serving')
 const current=list.find(t=>t.id===selected)
 const paid=list.filter(t=>t.status==='Paid')
 const due=list.filter(t=>t.status==='Payment pending')
 const visible=((tab==='Centre'||(operator&&tab==='Booking'))?queue:tab==='Payments'?[...due,...paid]:[...list].reverse()).filter(t=>(token(t.id)+' '+t.farmer+' '+t.status).toLowerCase().includes(search.toLowerCase()))
 const c=current
 if(!role)return <main><h1>KrishiSetu</h1>{problem?<button onClick={refresh}>Retry connection</button>:<p>Opening workspace…</p>}</main>
 return <main>
 <header><b>KrishiSetu</b><select disabled={operator} aria-label="Centre" value={centre} onChange={e=>{choose(e.target.value);show(0);say('');find('')}}>{opts(centres)}</select></header>
 <div className="account"><b>{demo?'Public demo':role+' workspace'}</b><Login demo={demo}/></div>
 {demo&&<p>Explore with sample data. Changes stay in this tab and reset on reload. Sign in to save your own bookings.</p>}
 <section><small>PROCUREMENT DESK</small><h1>{centre}</h1><div>{queue.length} in queue · {due.length} pending payments</div></section>
 <nav>{(farmer?['Booking','Payments']:operator?['Centre','Reports']:['Booking','Centre','Payments','Reports']).map(x=><button key={x} aria-pressed={tab===x} onClick={()=>{go(x);show(0);say('');find('')}}>{x}</button>)}</nav>
 {!live&&<aside>Connecting to the database…</aside>}
 {msg&&<aside role="status">{msg}</aside>}
 <div className="grid"><div className="card">
 {tab==='Booking'&&!operator?<form onSubmit={e=>{e.preventDefault();send('book',0,e.currentTarget)}}>
 <h2>Book a slot</h2><label>Farmer name or alias<input name="farmer" required maxLength={50} placeholder="Enter a name"/></label>
 <label>Crop<select name="crop">{opts(crops)}</select></label>
 <label>Expected quantity (quintals)<input name="quantity" type="number" min="1" max="1000" required/></label>
 <label>Arrival date<input type="date" min={today()} name="day" required/></label>
 <label>Time (IST) · 10 tokens per slot<select name="slot">{opts(slots)}</select></label>
 <button disabled={busy||!live}>Issue token</button></form>:(tab==='Centre'||(operator&&tab==='Booking'))?<>
 <h2>Service counter</h2>
 {serving?<form key={serving.id} onSubmit={e=>{e.preventDefault();send('weigh',serving.id,e.currentTarget)}}>
 <b>{token(serving.id)} · {serving.farmer}</b><p>{serving.crop} · {serving.quantity} q expected</p>
 <label>Quality grade<select name="grade">{opts(['A','B','C'])}</select></label>
 <label>Net weight (kg)<input name="weight" type="number" min="1" max="100000" required/></label>
 <label>Price per quintal (₹)<input name="rate" type="number" min="1" max="100000" required/></label>
 <button disabled={busy}>Save and issue receipt</button></form>:queue.length?<><b>{token(queue[0].id)} · {queue[0].farmer}</b><p>{queue[0].day} · {queue[0].slot} IST</p><button disabled={busy||(!demo&&queue[0].day>today())} onClick={()=>send('call',queue[0].id)}>Call next</button><p>Service opens on the booking date.</p></>:<p>No bookings waiting.</p>}</>:<>
 <h2>{tab==='Reports'?'Centre totals':'Payment ledger'}</h2>
 <p>Outstanding</p><h2>{money(due.reduce((a,t)=>a+amount(t),0))}</h2>
 <p>Recorded as paid</p><h2>{money(paid.reduce((a,t)=>a+amount(t),0))}</h2>
 <p>{due.length+paid.length} receipts · {[...due,...paid].reduce((a,t)=>a+(t.weight||0),0)} kg</p>
 {tab==='Reports'?crops.map(x=><div className="row" key={x}>{x}<b>{list.filter(t=>t.crop===x).reduce((a,t)=>a+(t.weight||0),0)} kg</b></div>):<p>{farmer?"View your payment status.":"Select a receipt to record a payment already made outside KrishiSetu."}</p>}
 </>}
 </div><div className="card">
 {c&&<div className="receipt">
 <small>{centre} · {c.weight?'Procurement receipt':'Booking token'}</small>
 <div className="row"><strong>{token(c.id)}</strong><em>{c.status}</em></div>
 <b>{c.farmer} · {c.crop}</b><p>{c.day} · {c.slot} IST · {c.quantity} q booked</p>
 {c.weight&&<><p>Grade {c.grade} · {c.weight} kg × {money(c.rate!)}/q</p><h2>{money(amount(c))}</h2>{c.reference&&<p>Payment reference · {c.reference}</p>}</>}
 <div className="row"><button onClick={()=>window.print()}>Print</button>{!operator&&c.status==='Booked'&&<button disabled={busy} onClick={()=>confirm('Cancel this booking?')&&send('cancel',c.id)}>Cancel booking</button>}<button onClick={()=>show(0)}>Close</button></div>
 {(demo||role==='Admin')&&tab==='Payments'&&c.status==='Payment pending'&&<form className="noPrint" key={c.id} onSubmit={e=>{e.preventDefault();if(demo||confirm('Confirm that payment was received outside this app?'))send('paid',c.id,e.currentTarget)}}><label>External payment reference<input name="reference" required minLength={3} maxLength={40}/></label><button disabled={busy}>Record as paid</button></form>}
 <hr/></div>}
 <h2>{tab==='Centre'?'Live queue':tab==='Payments'?'Receipts':'Token register'}</h2>
 <input aria-label="Search" placeholder="Search name, token or status" value={search} onChange={e=>find(e.target.value)}/>
 {!visible.length&&<p>{search?'No matching tokens.':'No records here yet.'}</p>}
 {visible.map(t=><div key={t.id} className="row"><div><b>{token(t.id)} · {t.farmer}</b><br/>{t.crop} · {t.day} · {t.slot}</div><em>{t.status}</em><button onClick={()=>{show(t.id);say('');document.querySelector('.grid .card:last-child')?.scrollIntoView()}}>View</button></div>)}
 </div></div><footer>{demo?"Sample data only":"Refreshes every 5 seconds"} · Payments are recorded manually. No funds are transferred.</footer>
 </main>
}
