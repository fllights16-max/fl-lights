import { useState, useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getProductById, getDocument } from '../services/catalogService'
import { categories, film, asset } from '../config/siteConfig'
import { useStudio, searchFor } from '../context'
import { Plate, ShowroomFilms } from '../components/Editorial'
import { Atmosphere, GuideLink } from '../components/Atmosphere'
import { ArrowUpRight, Heart, Columns2, Search } from 'lucide-react'
import { Card, Film, Lines } from '../components/Pieces'
const pairings = {
  Pendants: 'Dining table or bedside',
  Chandeliers: 'Foyer or dining room',
  Wall: 'Hallway or bedroom',
  'Wall Sconces': 'Hallway or bedroom',
  Floor: 'Lounge or reading corner',
  Table: 'Bedside or console',
  Ceiling: 'Living room or bedroom',
}
const styleFor = (p) =>
  p.finish ||
  p.specs?.Finish ||
  {
    Pendants: 'Suspended',
    Chandeliers: 'Suspended',
    Wall: 'Wall mounted',
    Table: 'Freestanding',
    Floor: 'Freestanding',
    Ceiling: 'Ceiling mounted',
  }[p.category] ||
  p.type

export function Shop({ trade = false }) {
  const { products, commercial, lux, compare, open, pair } = useStudio()
  const [params, set] = useSearchParams(),
    c = params.get('category') || 'All'
  const [sort, order] = useState('Featured'),
    [q, search] = useState(''),
    [finish, filter] = useState('All')
  const finishes = new Map(lux.map((p) => [p.id, p.finish]))
  const stock = trade
    ? commercial
    : products.map((p) => (finishes.has(p.id) ? { ...p, finish: finishes.get(p.id) } : p))
  const group = stock.filter((p) => trade || c === 'All' || p.category === c)
  const options = [...new Set(group.map(styleFor))]
  const active = options.includes(finish) ? finish : 'All'
  const items = searchFor(group, q).filter((p) => active === 'All' || styleFor(p) === active)
  if (sort !== 'Featured') items.sort((a, b) => a.name.localeCompare(b.name) * (sort === 'A–Z' ? 1 : -1))
  return (
    <section className="wrap section shopPage">
      <small className="eyebrow">01 / {trade ? 'Technical Collection' : 'Decorative Collection'}</small>
      <h1>
        <Lines
          lines={[
            <>
              {trade ? 'Commercial' : 'Shop'} <em>Lighting</em>
            </>,
          ]}
        />
      </h1>
      <div className="shopTools">
        {!trade && (
          <select
            aria-label="Category"
            value={c}
            onChange={(e) => {
              filter('All')
              set(e.target.value === 'All' ? {} : { category: e.target.value })
            }}
          >
            <option value="All">All Categories</option>
            {categories.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
        <select aria-label="Finish or style" value={active} onChange={(e) => filter(e.target.value)}>
          <option value="All">Finish / Style</option>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <label>
          <Search size={16} />
          <input
            type="search"
            aria-label="Search products"
            placeholder="Name or SKU"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select aria-label="Sort" value={sort} onChange={(e) => order(e.target.value)}>
          {['Featured', 'A–Z', 'Z–A'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className="resultLine">
        <span aria-live="polite">
          {items.length} {items.length === 1 ? 'design' : 'designs'}
        </span>
        <button
          onClick={() => {
            filter('All')
            search('')
            set({})
            order('Featured')
          }}
        >
          Clear Filters
        </button>
      </div>
      <div className="cards">
        {items.map((p) => (
          <Card p={p} key={p.id} />
        ))}
      </div>
      {!items.length && <p>Try another category or remove a filter.</p>}
      {compare.length > 0 && (
        <div className="compareLine">
          <button onClick={() => open({ kind: 'Compare' })}>
            <Columns2 size={17} /> Compare Selection ({compare.length}/2)
          </button>
          <button onClick={() => pair([])}>Clear</button>
        </div>
      )}
      {trade && <Film label="Driver technology" src={film(177)} />}
    </section>
  )
}
function Specification({ p }) {
  const { saved, favourite, compareItem, compare, open, ask } = useStudio(),
    [index, select] = useState(0)
  const savedHere = saved.includes(p.id),
    decorative = p.category !== 'Commercial'
  const specs = {
    SKU: p.sku,
    ...(decorative
      ? {
          Dimensions: p.dimensions,
          Finish: p.finish,
          'Bulb / Wattage': p.wattage,
          'Suggested Room': pairings[p.category],
        }
      : {}),
    ...p.specs,
  }
  return (
    <div className="details sheet">
      <div>
        {index === 0 && decorative ? (
          <Atmosphere p={p} hero />
        ) : (
          <img className="detailPhoto" key={index} src={asset(p.images[index])} alt={p.name} />
        )}
        <div className="thumbnails">
          {p.images.map((x, i) => (
            <button key={x} className="thumb" aria-pressed={index === i} onClick={() => select(i)}>
              <img
                src={asset(x)}
                alt={i === 0 ? 'In the room' : i === 1 ? 'Studio photograph' : 'Detail ' + (i - 1)}
              />
            </button>
          ))}
        </div>
      </div>
      <div>
        <small className="eyebrow">{p.type}</small>
        <h1>
          <Lines lines={[p.name]} />
        </h1>
        {p.description && <p>{p.description}</p>}
        <dl>
          {Object.entries(specs).map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value || 'Confirm with showroom'}</dd>
            </div>
          ))}
        </dl>
        {p.variants && (
          <details>
            <summary>Available Variants</summary>
            {p.variants.map((x, i) => (
              <p key={i}>{x}</p>
            ))}
          </details>
        )}
        {['Chandeliers', 'Pendants'].includes(p.category) && <GuideLink />}
        <div className="linksRow">
          <button aria-pressed={savedHere} onClick={() => favourite(p)}>
            <Heart size={17} fill={savedHere ? 'currentColor' : 'none'} />
            {savedHere ? 'Saved to Room Moodboard' : 'Save to Room Moodboard'}
          </button>
          <button aria-pressed={compare.includes(p.id)} onClick={() => compareItem(p)}>
            <Columns2 size={17} /> Compare
          </button>
        </div>
        <div className="linksRow">
          <a className="pill" target="_blank" rel="noopener" href={ask(p)}>
            Enquire On WhatsApp <ArrowUpRight />
          </a>
          <button className="under" onClick={() => open({ kind: 'Design Brief', p })}>
            Customise This Light
          </button>
        </div>
      </div>
    </div>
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
      <Specification key={id} p={p} />
      {p.videos.map((src) => (
        <Film key={src} src={asset(src)} label={p.name} />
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
    <>
      <section className="wrap section split story">
        <div>
          <small className="eyebrow">01 / Mumbai & Surat · Since 2012</small>
          <h1>
            <Lines
              lines={[
                <>
                  About <em>FL Lights</em>
                </>,
              ]}
            />
          </h1>
          <p>{site.about}</p>
          <p>
            See the same glass pendant from across the room and up close. In our galleries, you can
            compare scale, reflections and the way each shade softens the light.
          </p>
          <Link to="/contact" className="under">
            Visit Our Three Showrooms <ArrowUpRight />
          </Link>
        </div>
        <ShowroomFilms />
      </section>
      <section className="wrap section split story">
        <Plate file="187.png" alt="A glass chandelier above a dining table" />
        <div>
          <small className="eyebrow">02 / Craft & Scale</small>
          <h2>
            From A Sketch <em>To Your Room</em>
          </h2>
          <p>
            A dining pendant starts with the width of the table. A stairwell chandelier starts with the
            space between floors. Share your plans with our team to explore the drop, finish and
            proportions.
          </p>
          <div className="linksRow">
            <Link to="/customisation" className="under">
              Customisation
            </Link>
            <Link to="/gleamlux" className="under">
              Gleamlux Luxury Collection <ArrowUpRight />
            </Link>
          </div>
        </div>
      </section>
    </>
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
