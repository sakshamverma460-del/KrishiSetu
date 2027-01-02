import React,{useState} from 'react'
import './trip.css'
export function Journey({hi,login,compare}) {
  const [i,set]=useState(0)
  const steps=hi?[
    ['बुकिंग','बस्ती मंडी · गेहूँ · 10 क्विंटल · सुबह 11 बजे। टोकन संभाल कर रखें।'],
    ['कतार','दो किसान आगे हैं। अपना टोकन पुकारे जाने तक प्रतीक्षा करें।'],
    ['गुणवत्ता','नमी जाँच पूरी हुई। अब तौल के लिए जाएँ।'],
    ['तौल','भरी गाड़ी 2,600 किलो − खाली गाड़ी 1,600 किलो = 1,000 किलो।'],
    ['रसीद','10 क्विंटल × ₹2,425 = ₹24,250। अपनी रसीद पर वजन और दर मिलाएँ।'],
    ['भुगतान','नमूना भुगतान दर्ज हुआ। कोई पैसा ट्रांसफर नहीं हुआ।']
  ]:[
    ['Booking','Basti Mandi · Wheat · 10 quintals · 11:00 IST. Keep your token handy.'],
    ['Queue','Two farmers ahead. Wait for your token to be called.'],
    ['Quality','Moisture check complete. Proceed to the weighbridge.'],
    ['Weight','Loaded 2,600 kg − empty 1,600 kg = 1,000 kg net.'],
    ['Receipt','10 quintals × ₹2,425 = ₹24,250. Check the weight and rate on the receipt.'],
    ['Payment','Sample payment recorded. No money has moved.']
  ]
  return <article className="ks-journey card">
    <small>{hi?'काल्पनिक उदाहरण • कोई वास्तविक भुगतान नहीं':'SAMPLE ONLY · NO REAL PAYMENTS'}</small>
    <h2>{hi?'टोकन से भुगतान तक':'From token to payment'}</h2>
    <p>{hi?'बस्ती मंडी · उदाहरण':'Basti Mandi · Example'} DEMO-01</p>
    <div className="ks-steps">{steps.map(([name],n)=>
      <button type="button" key={n} aria-pressed={i===n} onClick={()=>set(n)}>{n+1}. {name}</button>)}</div>
    <section aria-live="polite"><b>{i+1} / 6 · {steps[i][0]}</b><p>{steps[i][1]}</p></section>
    <div className="mandi-actions"><button onClick={()=>set((i+1)%6)}>{i===5?(hi?'फिर से देखें':'Replay'):(hi?'अगला चरण →':'Next stage →')}</button>
    <button onClick={compare}>{hi?'मंडी के स्लॉट देखें':'Compare mandi slots'}</button></div>
    <hr/><p>{hi?'अपने टोकन और भुगतान के लिए लॉगिन करें।':'Sign in to check your own token and payment records.'}</p>
    <button className="btn btn-primary" onClick={()=>login('login')}>{hi?'लॉगिन करें':'Sign in'}</button>
  </article>
}
