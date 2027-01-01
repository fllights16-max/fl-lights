import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X, ArrowUpRight } from 'lucide-react'
import { useStudio } from '../context'
import { asset } from '../config/siteConfig'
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
          <a className="pill" href={wa(message)} target="_blank" rel="noopener noreferrer">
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
