import { missingSpecs } from './services/catalogService'
import { createContext, useContext, useEffect, useState } from 'react'
import { asFixture, getSiteContent, getProducts, getGleamluxProducts } from './services/catalogService'
const Studio = createContext(null)
export const useStudio = () => useContext(Studio)
const compact = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '')
export function searchFor(items, q) {
  const words = q.toLowerCase().trim().split(/\s+/)
  return items.filter((p) => {
    const text = [p.name, p.sku, p.category, p.type, p.brand].join(' ').toLowerCase()
    return words.every((w) => text.includes(w) || (compact(w) && compact(p.sku).includes(compact(w))))
  })
}
export function Provider({ children }) {
  const [data, set] = useState(),
    [panel, open] = useState(null),
    [error, fail] = useState(false)
  const [saved, save] = useState(() => {
    try {
      const list = JSON.parse(localStorage.getItem('fl-selection-v1'))
      return Array.isArray(list) ? list : []
    } catch {
      return []
    }
  })
  const [compare, pair] = useState([])
  useEffect(() => {
    Promise.all([getProducts(), getGleamluxProducts(), getSiteContent()])
      .then(([products, rows, site]) => {
        const lux = rows.map(asFixture)
        const all = [...new Map([...products, ...lux].map((p) => [p.id, p])).values()]
        save((list) => list.filter((id) => all.some((item) => item.id === id)))
        set({ products, lux, site, all })
      })
      .catch(() => fail(true))
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem('fl-selection-v1', JSON.stringify(saved))
    } catch {}
  }, [saved])
  if (!data)
    return (
      <p className="p-12">{error ? 'Could not load the collection. Please reload.' : 'FL LIGHTS'}</p>
    )
  const toggle = (p, list, fn) =>
    fn(list.includes(p.id) ? list.filter((x) => x !== p.id) : [...list, p.id])
  const favourite = (p) => toggle(p, saved, save)
  const compareItem = (p) => {
    if (compare.length < 2 || compare.includes(p.id)) toggle(p, compare, pair)
    open({ kind: 'Compare', candidate: p })
  }
  const wa = (text = 'I would like help choosing a light.') =>
    'https://wa.me/' + data.site.whatsapp + '?text=' + encodeURIComponent('Hello FL Lights!\n' + text)
  const ask = (p) => {
    const missing = missingSpecs(p)
    return wa(
      'Please share ' +
        (missing.length ? missing.join(', ').toLowerCase() + ', ' : '') +
        'pricing, availability and delivery time for ' +
        p.name +
        ' · ' +
        p.type +
        ' · ' +
        p.sku +
        (location.protocol === 'https:'
          ? '\n' + location.origin + import.meta.env.BASE_URL + 'product/' + p.id
          : ''),
    )
  }
  return (
    <Studio.Provider
      value={{ ...data, panel, open, wa, ask, saved, favourite, compare, pair, compareItem }}
    >
      {children}
    </Studio.Provider>
  )
}
