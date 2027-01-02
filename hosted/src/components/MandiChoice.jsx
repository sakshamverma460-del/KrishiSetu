import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import './mandi.css'

const names = { Basti: 'बस्ती मंडी', Lucknow: 'लखनऊ मंडी', Gorakhpur: 'गोरखपुर मंडी' }

export function MandiChoice({ options, selected, choose, hi, disabled }) {
  return <div className="mandi-choices">
    {options.map(c => {
      const active = String(c.id) === selected
      return <button type="button" key={c.id} disabled={disabled}
        aria-pressed={active} onClick={() => choose(String(c.id))}>
        <strong>{hi ? names[c.district] || c.centre_name : c.centre_name}
          {active && <CheckCircle2 size={18} aria-hidden="true" />}</strong>
        {c.next ? <>
          <span>{hi ? 'अगला समय' : 'Next available'} · IST</span>
          <b>{c.next.time_window}</b>
          <span>{hi ? 'इस समय खाली जगह' : 'Places left at this time'} · {c.next.remaining_capacity}/{c.next.max_capacity}</span>
        </> : <span>{hi ? 'इस दिन कोई स्लॉट खाली नहीं' : 'No available slots for this date'}</span>}
      </button>
    })}
  </div>
}
