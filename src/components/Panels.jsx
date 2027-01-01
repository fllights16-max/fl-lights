import { productSpecs, missingSpecs } from '../services/catalogService'
import { preview } from '../previews'
import { Moodboard } from './Planning'
import { suggest } from '../services/lumi'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { X, ArrowUpRight, Send } from 'lucide-react'
import { useStudio, searchFor } from '../context'
import { asset } from '../config/siteConfig'
import { Links } from './Frame'
import { Detail } from './Pieces'
function Item({ p, remove }) {
  return (
    <div className="result">
      <Link to={'/product/' + p.id}>
        <img src={asset(p.images[0])} alt="" />
        <span>
          {p.name}
          <br />
          <span className="sku">
            {p.sku} · {p.type}
          </span>
        </span>
      </Link>
      {remove && (
        <button aria-label={'Remove ' + p.name} onClick={remove}>
          <X size={17} />
        </button>
      )}
    </div>
  )
}
function SearchHit({ p, query }) {
  const start = query.trim() ? p.sku.toLowerCase().indexOf(query.trim().toLowerCase()) : -1
  const end = start + query.trim().length
  return (
    <Link className="hit" to={'/product/' + p.id}>
      <img
        src={preview(p.images[0])}
        alt=""
        loading="lazy"
        onLoad={(e) => e.currentTarget.classList.add('loaded')}
      />
      <span>
        <small>{p.category}</small>
        <strong>{p.name}</strong>
        <span className="sku">
          SKU ·{' '}
          {start < 0 ? (
            p.sku
          ) : (
            <>
              {p.sku.slice(0, start)}
              <mark>{p.sku.slice(start, end)}</mark>
              {p.sku.slice(end)}
            </>
          )}
        </span>
      </span>
      <ArrowUpRight size={18} />
    </Link>
  )
}
function Find() {
  const locked = useLocation().pathname === '/gleamlux'
  const { all } = useStudio(),
    [q, set] = useState('')
  const found = searchFor(all, q)
  return (
    <>
      <input
        autoFocus
        type="search"
        placeholder="Search by name, category or SKU"
        aria-label="Search lighting"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {!found.length && <p>No lights found. Try another model or category.</p>}
      {!locked && (
        <small aria-live="polite">
          {found.length} {found.length === 1 ? 'design' : 'designs'}
        </small>
      )}
      {found.map((p) => (locked ? <Item key={p.id} p={p} /> : <SearchHit key={p.id} p={p} query={q} />))}
    </>
  )
}
function Comparison() {
  const { compare, all, pair, wa, panel, ask } = useStudio()
  const items = compare.map((id) => all.find((p) => p.id === id)).filter(Boolean)
  const message =
    'Please share the specifications and pricing for these lights:\n' +
    items.map((p) => p.name + ' · ' + p.sku).join('\n')
  return (
    <>
      <>
        <p>Choose two lights to compare.</p>
        <div className="pair">
          {[0, 1].map((i) => {
            const p = items[i]
            return (
              <div key={i}>
                <select
                  aria-label={'Light ' + (i + 1)}
                  value={p?.id || ''}
                  onChange={(e) => {
                    let next = [...compare]
                    next[i] = e.target.value
                    pair(next.filter(Boolean))
                  }}
                >
                  <option value="">Choose Light</option>
                  {all.map((a) => (
                    <option key={a.id} value={a.id} disabled={a.id === items[1 - i]?.id}>
                      {a.name} · {a.sku}
                    </option>
                  ))}
                </select>
                {p && (
                  <>
                    <Link to={'/product/' + p.id}>
                      <img src={asset(p.images[0])} alt={p.name} />
                      <h3>{p.name}</h3>
                    </Link>
                    <p>
                      {p.type}
                      <br />
                      {p.sku}
                    </p>
                    {[...new Set(items.flatMap((t) => Object.keys(productSpecs(t))))].map((k) => (
                      <p key={k}>
                        {k}
                        <br />
                        {productSpecs(p)[k] ?? '—'}
                      </p>
                    ))}
                    {!!missingSpecs(p).length && (
                      <a
                        className="block underline mb-3"
                        href={ask(p)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Ask for details on WhatsApp
                      </a>
                    )}
                    <button onClick={() => pair(compare.filter((x) => x !== p.id))}>Remove</button>
                  </>
                )}
              </div>
            )
          })}
        </div>
        {panel.candidate && !compare.includes(panel.candidate.id) && (
          <button
            className="under"
            onClick={() => pair([compare[0], panel.candidate.id].filter(Boolean))}
          >
            Add {panel.candidate.name} as second light
          </button>
        )}
      </>

      {!!items.length && (
        <a className="pill mt-5" href={wa(message)} target="_blank" rel="noopener noreferrer">
          WhatsApp Quote <ArrowUpRight />
        </a>
      )}
      <Link className="block mt-6 underline" to="/shop">
        Explore Lighting
      </Link>
    </>
  )
}
const fields = {
  'Trade Inquiry': ['Practice', 'Project type', 'Number of rooms', 'Target date'],
  'Book A Showroom Visit': ['Preferred date', 'Preferred time'],
  'Design Brief': [
    'Room',
    'Fixture type',
    'Room dimensions',
    'Ceiling height',
    'Fixture width & drop',
    'Finish',
    'Shade',
    'Light colour',
    'Controls',
    'Quantity',
    'Budget',
    'Target date',
  ],
  'Private Consultation': ['Project type', 'Preferred date'],
}
function Inquiry() {
  const { panel, wa } = useStudio(),
    { kind, p, store } = panel
  function submit(e) {
    e.preventDefault()
    const values = [...new FormData(e.currentTarget)]
      .filter(([, v]) => v.trim())
      .map(([k, v]) => k + ': ' + v)
      .join('\n')
    location.href = wa([kind, store?.name, p?.sku, values].filter(Boolean).join('\n'))
  }
  return (
    <form onSubmit={submit}>
      <p>
        {store?.address || p?.name || 'Share your project details with our team.'} We’ll confirm your
        request on WhatsApp.
      </p>
      <div className="formGrid">
        {['Name', 'City', ...(fields[kind] || [])].map((f) => (
          <label key={f}>
            {f}
            <input
              required={f === 'Name' || f === 'Preferred date'}
              name={f}
              type={f.includes('date') ? 'date' : f.includes('time') ? 'time' : 'text'}
            />
          </label>
        ))}
      </div>
      <label>
        Additional details
        <textarea name="Notes" rows={3} />
      </label>
      <button className="pill">
        Continue To WhatsApp <ArrowUpRight />
      </button>
    </form>
  )
}
function Lumi() {
  const { all, wa, open } = useStudio(),
    [q, set] = useState(''),
    [query, ask] = useState('')
  const intent = suggest(query, all)
  const hits = searchFor(all, query)
  const matches = hits.length ? hits : intent?.items || []
  return (
    <>
      <p>Which room are you lighting? I can suggest designs from the FL Lights collection.</p>
      <div className="chips">
        {['Living Room', 'Dining', 'Bedroom', 'Low Ceiling', 'Foyer'].map((x) => (
          <button key={x} onClick={() => ask(x)}>
            {x}
          </button>
        ))}
      </div>
      <form
        className="flex items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          ask(q)
          set('')
        }}
      >
        <input
          value={q}
          onChange={(e) => set(e.target.value)}
          required
          placeholder="Room, fixture or model"
          aria-label="Ask Lumi"
        />
        <button aria-label="Send question">
          <Send />
        </button>
      </form>
      {query && (
        <>
          <strong>{query}</strong>
          <p>
            {intent?.tip ||
              (!matches.length
                ? 'Try a room or fixture above, or ask our showroom team.'
                : 'These designs match your search.')}
          </p>
          {matches.slice(0, 4).map((p) => (
            <Item key={p.id} p={p} />
          ))}
          <a
            className="under"
            href={wa(
              query +
                '\n' +
                matches
                  .slice(0, 4)
                  .map((p) => p.sku)
                  .join(', '),
            )}
          >
            Ask The Showroom ↗
          </a>
          <button className="block mt-4" onClick={() => open({ kind: 'Design Brief' })}>
            Build A Custom Brief ↗
          </button>
        </>
      )}
    </>
  )
}
export default function Panels() {
  const { panel, open } = useStudio(),
    ref = useRef(),
    kind = panel?.kind
  useEffect(() => {
    if (!kind) return
    const d = ref.current
    d.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      d.close()
      document.body.style.overflow = ''
    }
  }, [panel])
  if (!kind) return null
  return (
    <dialog
      ref={ref}
      key={kind}
      aria-label={kind}
      data-lenis-prevent=""
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === ref.current) open(null)
      }}
      className={kind === 'Quick View' ? 'quick' : kind === 'Search' ? 'find' : ''}
    >
      <div className="modalBody">
        <div className="flex justify-between items-center mb-6">
          <h3>{kind}</h3>
          <button aria-label="Close" onClick={() => open(null)}>
            <X />
          </button>
        </div>
        {kind === 'Menu' ? (
          <Links mobile />
        ) : kind === 'Search' ? (
          <Find />
        ) : kind === 'Ask Lumi' ? (
          <Lumi />
        ) : kind === 'Quick View' ? (
          <Detail p={panel.p} quick />
        ) : kind === 'Project Selection / Moodboard' ? (
          <Moodboard />
        ) : kind === 'Compare' ? (
          <Comparison />
        ) : (
          <Inquiry />
        )}
      </div>
    </dialog>
  )
}
