// Mirror the booking RPC's India-local calendar and per-window limit.
export function indiaDate(offset = 0, now = Date.now()) {
  return new Date(now + 19800000 + offset * 86400000).toISOString().slice(0, 10)
}

export function compareCentres(centres, rows, date, now = Date.now()) {
  if (!Array.isArray(rows) || rows.some(r => !r?.centre || !r.day || !r.slot))
    throw new Error('Invalid availability data')
  const counts = new Map()
  for (const row of rows) {
    if (row.day !== date || row.status === 'Cancelled') continue
    const key = row.centre + '/' + row.slot
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return centres.map(centre => {
    const slots = ['09:00', '11:00', '13:00', '15:00'].map(time_window => {
      const max_capacity = 10
      const remaining_capacity = Math.max(0, max_capacity - (counts.get(centre.centre_name + '/' + time_window) || 0))
      const elapsed = Date.parse(date + 'T' + time_window + ':00+05:30') <= now
      const is_available = !elapsed && remaining_capacity > 0 && date >= indiaDate(0, now) && date <= indiaDate(31, now)
      return { time_window, max_capacity, remaining_capacity, elapsed, is_available }
    })
    return { ...centre, slots, next: slots.find(slot => slot.is_available) }
  })
}
