// Resolve the printed token only against records returned for the current account.
export function findTicket(tickets, input) {
  const value = input.trim().toUpperCase()
  if (!/^(KS-\d{6,}|\d+)$/.test(value)) return undefined
  return tickets.find(({id}) =>
    value === String(id) || value === 'KS-' + String(id).padStart(6, '0'))
}

export function activeLine(items) {
  const serving = items.filter(t => ['IN_INSPECTION','WEIGHED'].includes(t.status))
  const waiting = items.filter(t => t.status === 'BOOKED')
    .sort((a,b) => a.slot_time_window.localeCompare(b.slot_time_window) || a.id - b.id)
  return [...serving, ...waiting]
}
