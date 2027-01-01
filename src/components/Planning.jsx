import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X, ArrowUpRight } from 'lucide-react'
import { useStudio } from '../context'
import { asset } from '../config/siteConfig'
import { estimate } from '../services/sizing'
const roomNames = ['Living Room', 'Dining', 'Double-Height Foyer', 'Bedroom', 'Custom']
export function Moodboard() {
  const { saved, all, favourite, wa } = useStudio()
  const [rooms, assign] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fl-rooms')) || {}
    } catch {
      return {}
    }
  })
  const [city, set] = useState('Mumbai'),
    [copied, copy] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem('fl-rooms', JSON.stringify(rooms))
    } catch {}
  }, [rooms])
  const groups = new Map()
  for (const id of saved) {
    const p = all.find((v) => v.id === id)
    if (!p) continue
    const tag = rooms[id] || 'Unassigned'
    if (!groups.has(tag)) groups.set(tag, [])
    groups.get(tag).push(p)
  }
  const message =
    city +
    ' Concierge · Project Selection\nPlease share pricing and availability.\n\n' +
    [...groups]
      .map(([tag, items]) => tag + '\n' + items.map((p) => '• ' + p.name + ' — ' + p.sku).join('\n'))
      .join('\n\n')
  return (
    <div className="mood">
      <p>
        {groups.size
          ? 'Saved in this browser. Assign a room to each fixture.'
          : 'Tap the heart on any fixture to start your moodboard.'}
      </p>
      {[...groups].map(([tag, items]) => (
        <section key={tag}>
          <small>{tag}</small>
          {items.map((p) => (
            <div className="moodEntry" key={p.id}>
              <Link to={'/product/' + p.id}>
                <img src={asset(p.images[0])} alt={p.name} />
              </Link>
              <div>
                <Link to={'/product/' + p.id}>{p.name}</Link>
                <div className="sku">{p.sku}</div>
                <select
                  aria-label={'Room for ' + p.name}
                  value={roomNames.includes(tag) || tag === 'Unassigned' ? tag : 'Custom'}
                  onChange={(e) => assign({ ...rooms, [p.id]: e.target.value })}
                >
                  {['Unassigned', ...roomNames].map((room) => (
                    <option key={room}>{room}</option>
                  ))}
                </select>
                {(tag === 'Custom' || !['Unassigned', ...roomNames].includes(tag)) && (
                  <input
                    aria-label={'Custom room for ' + p.name}
                    placeholder="Room name, then Enter"
                    defaultValue={tag === 'Custom' ? '' : tag}
                    maxLength={40}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur()
                    }}
                    onBlur={(e) => assign({ ...rooms, [p.id]: e.target.value.trim() || 'Custom' })}
                  />
                )}
              </div>
              <button aria-label={'Remove ' + p.name} onClick={() => favourite(p)}>
                <X size={17} />
              </button>
            </div>
          ))}
        </section>
      ))}
      {!!groups.size && (
        <>
          <label>
            Concierge location
            <select value={city} onChange={(e) => set(e.target.value)}>
              <option>Mumbai</option>
              <option>Surat</option>
            </select>
          </label>
          <a className="pill" href={wa(message)} target="_blank" rel="noopener">
            Send Selection To {city} Concierge (WhatsApp) <ArrowUpRight />
          </a>
          <button
            className="under mt-5"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(message)
                copy(true)
                setTimeout(() => copy(false), 2000)
              } catch {
                window.prompt('Copy selection', message)
              }
            }}
          >
            {copied ? 'Copied' : 'Copy List'}
          </button>
        </>
      )}
      <Link className="block mt-6 underline" to="/shop">
        Explore Lighting
      </Link>
    </div>
  )
}
function Diagram({ r }) {
  const w = 270,
    h = 145,
    base = 176,
    y = base - (h * r.clearance) / r.height,
    x = Math.min(104, (135 * r.diameter) / r.width)
  const t = base - (h * 30) / r.height,
    half = (135 * r.table) / r.width
  return (
    <svg
      viewBox="0 0 370 210"
      role="img"
      aria-label={'Fixture diameter ' + r.diameter + ' inches and drop ' + r.drop + ' inches'}
      className="diagram"
      fill="none"
      stroke="currentColor"
    >
      <path d={'M14 31h' + w + 'v145H14Z'} opacity=".35" />
      <path
        d={
          'M149 31V' +
          (y - 8) +
          ' M' +
          (149 - x) +
          ' ' +
          (y - 8) +
          'h' +
          2 * x +
          'l-3 8h-' +
          (2 * x - 6) +
          'Z'
        }
        fill="currentColor"
      />
      {r.table > 0 && (
        <path
          d={
            'M' +
            (149 - half) +
            ' ' +
            t +
            'h' +
            2 * half +
            'm-4 0V176M' +
            (153 - half) +
            ' ' +
            t +
            'V176'
          }
        />
      )}
      <path d={'M287 31h12m-6 0V' + y + 'm-6 0h12M14 ' + y + 'H290'} strokeDasharray="3 2" />
      <g fill="currentColor" stroke="none" fontSize="11">
        <text x="149" y="20" textAnchor="middle">
          Ø {r.diameter} in
        </text>
        <text x="300" y={(31 + y) / 2 + 5}>
          {r.drop} in
        </text>
        <text x="149" y="196" textAnchor="middle">
          {r.width / 12} ft wide
        </text>
      </g>
    </svg>
  )
}
export function SizeGuide() {
  const [room, set] = useState('Living Room'),
    [v, edit] = useState([16, 12, 10, 42])
  const r = estimate(room, v.map(Number))
  return (
    <div className="sizing">
      <label>
        Placement
        <select
          value={room}
          onChange={(e) => {
            set(e.target.value)
            edit(
              e.target.value === 'Dining Table'
                ? [14, 12, 9, 42]
                : e.target.value === 'Living Room'
                  ? [16, 12, 10, 42]
                  : [18, 14, 18, 42],
            )
          }}
        >
          {['Living Room', 'Dining Table', 'Double-Height Foyer'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="measurements">
        {['Length (ft)', 'Width (ft)', 'Ceiling (ft)', 'Table width (in)']
          .slice(0, room === 'Dining Table' ? 4 : 3)
          .map((label, i) => (
            <label key={label}>
              {label}
              <input
                type="number"
                step="any"
                min="1"
                value={v[i]}
                onChange={(e) => edit(v.map((x, j) => (i === j ? e.target.value : x)))}
              />
            </label>
          ))}
      </div>
      {!r ? (
        <p>
          Check dimensions. Use room sides of 4–100 ft, a ceiling above 7 ft up to 40 ft, and a tabletop
          narrower than the room.
        </p>
      ) : (
        <>
          <Diagram r={r} />
          <dl aria-live="polite">
            {[
              ['Fixture diameter', r.diameter + ' in'],
              ['Total hanging drop', r.drop + ' in'],
              [
                r.table ? 'Above tabletop' : 'Floor clearance',
                r.table ? r.clearance - 30 + ' in' : r.clearance / 12 + ' ft',
              ],
              ['Room light target', r.lumens.toLocaleString('en-IN') + ' lm'],
              ['Approx. LED total', r.watts + ' W'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Planning estimate for all room lights at {r.density} lm/ft² and 90 lm/W.{' '}
            {r.table ? 'Assumes a 30-inch table. ' : ''}Drop includes the fitting. Confirm sightlines,
            actual output and installation clearances with your designer.
          </p>
          <a
            href="https://the-edit.lumens.com/the-guides/chandelier-size-guide/"
            target="_blank"
            rel="noopener"
          >
            Sizing guidance ↗
          </a>{' '}
          ·{' '}
          <a href="https://www.maximlighting.com/how-much-light" target="_blank" rel="noopener">
            Light levels ↗
          </a>
        </>
      )}
    </div>
  )
}
