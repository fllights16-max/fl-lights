import { useState, useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getProductById, getDocument } from '../services/catalogService'
import { categories, film, image } from '../config/siteConfig'
import { useStudio, searchFor } from '../context'
import { Card, Detail, Film } from '../components/Pieces'
export function Shop({ trade = false }) {
  const { products, commercial } = useStudio(),
    [params, set] = useSearchParams(),
    c = params.get('category') || 'All'
  const [sort, order] = useState('Featured'),
    [q, search] = useState('')
  const items = searchFor(trade ? commercial : products, q).filter(
    (p) => trade || c === 'All' || p.category === c,
  )
  if (sort !== 'Featured') items.sort((a, b) => a.name.localeCompare(b.name) * (sort === 'A–Z' ? 1 : -1))
  return (
    <section className="wrap section">
      <small className="eyebrow">{trade ? 'Commercial' : 'Decorative'} Lighting</small>
      <h2>{trade ? 'Commercial Lighting' : 'Shop Lighting'}</h2>
      <div className="toolbar">
        <input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Search name or SKU"
          aria-label="Search products"
        />
        <select aria-label="Sort" value={sort} onChange={(e) => order(e.target.value)}>
          {['Featured', 'A–Z', 'Z–A'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {!trade && (
        <div className="chips">
          {['All', ...categories].map((x) => (
            <button
              key={x}
              aria-pressed={x === c}
              onClick={() => set(x === 'All' ? {} : { category: x })}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="cards mt-9">
        {items.map((p) => (
          <Card p={p} key={p.id} />
        ))}
      </div>
      {!items.length && <p>No matching designs. Try another category or model.</p>}
      {trade && <Film label="Driver technology" src={film(177)} />}
    </section>
  )
}
export function Product() {
  const { id } = useParams(),
    [p, set] = useState(),
    { all } = useStudio()
  useEffect(() => {
    let live = true
    set(undefined)
    getProductById(id, all)
      .then((x) => {
        if (live) set(x)
      })
      .catch(() => live && set(null))
    return () => {
      live = false
    }
  }, [id, all])
  if (p === null) return <Missing />
  if (!p) return <div className="min-h-screen" />
  return (
    <section className="wrap section">
      <Link className="under mb-8" to={p.category === 'Commercial' ? '/commercial' : '/shop'}>
        ← Back To Lighting
      </Link>
      <Detail key={id} p={p} />
      {p.videos.map((src) => (
        <Film key={src} src={src} label={p.name} />
      ))}
      <div className="section">
        <h2>
          More <em>Designs</em>
        </h2>
        <div className="cards">
          {all
            .filter(
              (x) => x.id !== id && (x.category === 'Commercial') === (p.category === 'Commercial'),
            )
            .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
            .slice(0, 4)
            .map((x) => (
              <Card key={x.id} p={x} />
            ))}
        </div>
      </div>
    </section>
  )
}
export function About() {
  const { site } = useStudio()
  return (
    <section className="wrap section split trade">
      <div>
        <small>Since 2012</small>
        <h2>
          About <em>FL Lights</em>
        </h2>
        <p>{site.about}</p>
        <Link className="pill mt-6" to="/contact">
          Visit Our Showrooms
        </Link>
      </div>
      <img alt="FL Lights showroom" src={image('201.webp')} />
    </section>
  )
}
export function Document({ page }) {
  const [text, set] = useState('')
  useEffect(() => {
    getDocument(page).then(set)
  }, [page])
  return <section className="document wrap section" dangerouslySetInnerHTML={{ __html: text }} />
}
export function Missing() {
  return (
    <section className="wrap section">
      <h2>Page Not Found</h2>
      <Link className="under" to="/shop">
        Browse Lighting
      </Link>
    </section>
  )
}
