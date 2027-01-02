import React, {useState, useEffect} from 'react'
import {Clock, Download} from 'lucide-react'
import {planTrip} from '../api/trip'
import './trip.css'

export function Trip({centre, date, hi, checked}) {
  const [travel, setTravel] = useState('45')
  const [extra, setExtra] = useState('15')
  const [now,tick]=useState(Date.now)
  useEffect(()=>{
    const timer=setInterval(()=>tick(Date.now()),10000)
    return ()=>clearInterval(timer)
  },[])
  const t=(en,hn)=>hi?hn:en
  const time=value=>new Date(value).toLocaleString(hi?'hi-IN':'en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})+' IST'
  const choices=centre.slots.filter(s=>s.is_available).map(s=>({...s,trip:planTrip(date,s.time_window,Number(travel),Number(extra),now)}))
  const stale=now-checked>300000
  const next=choices.find(s=>s.trip?.feasible)
  const name=hi?({Basti:'बस्ती',Lucknow:'लखनऊ',Gorakhpur:'गोरखपुर'}[centre.district]+' मंडी'):centre.centre_name
  const note=t('Planning only. This does not reserve a slot.','केवल यात्रा योजना। इससे बुकिंग नहीं होती।')
  function save(){
    const text=['KrishiSetu · '+name,date+' · '+next.time_window+' IST',
      t('Leave by ','निकलें ')+time(next.trip.leave),
      travel+t(' min travel + ',' मिनट सफर + ')+extra+t(' min buffer',' मिनट अतिरिक्त'),
      t('Availability checked ','अंतिम जाँच ')+time(checked),note].join('\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
    a.download='KrishiSetu-'+centre.district+'-'+date+'.txt'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
  return <section className="ks-trip">
    <h2><Clock size={20}/>{t('When should I leave?','घर से कब निकलूँ?')}</h2>
    <p>{name} · {t('Adjust these example times to match your journey.','अपने सफर के हिसाब से ये उदाहरण बदलें।')}</p>
    <div className="ks-inputs">
      <label>{t('Travel time (min)','सफर (मिनट)')}<input type="number" min="1" max="480" value={travel} onChange={e=>setTravel(e.target.value)}/></label>
      <label>{t('Extra time (min)','अतिरिक्त समय (मिनट)')}<select value={extra} onChange={e=>setExtra(e.target.value)}>{[0,15,30,45,60].map(n=><option key={n}>{n}</option>)}</select></label>
    </div>
    <div aria-live="polite">
      {stale?t('Refresh availability to update this plan.','योजना के लिए फिर जाँचें।'):
      choices.length&&!choices[0].trip?t('Enter 1–480 whole minutes.','1 से 480 तक पूरे मिनट भरें।'):
      next?<><p>{t('Earliest reachable slot','पहला स्लॉट जिस तक पहुँच सकते हैं')} · {next.time_window} IST</p>
      <strong>{t('Leave by ','निकलें ')}{time(next.trip.leave)}</strong>
      <button type="button" onClick={save}><Download size={16}/>{t('Save trip offline','योजना ऑफलाइन रखें')}</button></>:
      t('No reachable slot. Try another date or mandi.','समय पर पहुँचना संभव नहीं। दूसरी तारीख या मंडी चुनें।')}
    </div>
    <small>{note}</small>
  </section>
}
