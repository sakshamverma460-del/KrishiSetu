export function planTrip(day, slot, travel, buffer, now = Date.now()) {
  if (!Number.isInteger(travel) || travel < 1 || travel > 480 ||
      !Number.isInteger(buffer) || buffer < 0 || buffer > 120) return null
  const start = Date.parse(day+'T'+slot+':00+05:30')
  if (!Number.isFinite(start)) return null
  const leave = start - (travel + buffer) * 60000
  return { leave, feasible: leave > now }
}
