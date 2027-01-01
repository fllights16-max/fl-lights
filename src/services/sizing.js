// Illustrative design targets. Room inputs in feet, fixture measurements in inches.
export function estimate(room, [length, width, feet, tableWidth]) {
  const dining = room === 'Dining Table',
    foyer = room === 'Double-Height Foyer'
  if (
    ![length, width].every((x) => x >= 4 && x <= 100) ||
    !(feet > 7 && feet <= 40) ||
    (dining && !(tableWidth >= 18 && tableWidth < width * 12))
  )
    return null
  const height = Math.round(feet * 12)
  const clearance = dining
    ? 63 + Math.min(12, Math.round((feet - 8) * 3))
    : foyer
      ? Math.max(84, Math.round(feet * 0.6) * 12)
      : 84
  if (height <= clearance) return null
  const diameter = Math.round(dining ? tableWidth * 0.6 : length + width)
  const density = dining ? 35 : 15,
    lumens = Math.round(length * width * density)
  return {
    height,
    width: width * 12,
    table: dining ? tableWidth : 0,
    clearance,
    drop: height - clearance,
    diameter,
    density,
    lumens,
    watts: Math.round(lumens / 90),
  }
}
