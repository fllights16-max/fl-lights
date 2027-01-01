export const pageSize = 12
const categoryNames = {
  Wall: 'Wall Sconces',
  Table: 'Table Lamps',
  Floor: 'Floor Lamps',
  Ceiling: 'Ceiling Lights',
}
export function editions(items, category = 'All', finish = 'All', page = 1) {
  const categoryOf = (p) => categoryNames[p.category] || p.category
  const categories = [
    'All',
    ...new Set(['Chandeliers', 'Pendants', 'Wall Sconces', 'Custom', ...items.map(categoryOf)]),
  ]
  const group = items.filter((p) => category === 'All' || categoryOf(p) === category)
  const finishes = [...new Set(group.map((p) => p.finish).filter(Boolean))]
  const matches = group.filter((p) => finish === 'All' || p.finish === finish)
  const pages = Math.ceil(matches.length / pageSize)
  const start = (page - 1) * pageSize
  return {
    categories,
    finishes,
    pages,
    total: matches.length,
    visible: matches.slice(start, start + pageSize),
    curated: items.length <= 8,
  }
}
