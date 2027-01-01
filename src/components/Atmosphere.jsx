import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Ruler } from 'lucide-react'
import { useStudio } from '../context'
import { asset } from '../config/siteConfig'
import './atmosphere.css'

const scenes = ['Daylight', '3000K Warm', '2700K Candlelight Glow', 'Evening Dim']
const positions = {
  Chandeliers: '49% 19%',
  Pendants: '48% 28%',
  Wall: '15% 46%',
  Table: '44% 53%',
  Floor: '48% 47%',
  Ceiling: '50% 22%',
}
export function Atmosphere({ p, initial = 0, hero = false }) {
  const [level, set] = useState(initial)
  const warmth = Math.min(level / 200, 1),
    dimming = Math.max(0, (level - 200) / 100)
  const active = Math.round(level / 100)
  const style = {
    '--warmth': warmth,
    '--dim': dimming,
    '--glow': warmth * (1 - 0.34 * dimming),
    '--source': positions[p.category] || '50% 35%',
  }
  return (
    <div className="atmosphere" style={style}>
      <div className="ambience">
        <img loading={hero ? 'eager' : 'lazy'} src={asset(p.images[0])} alt={p.name} />
      </div>
      <div className="lightControl">
        <div>
          <b>Atmosphere &amp; Warmth</b>
          <output>{scenes[active]}</output>
        </div>
        <input
          aria-label={'Adjust warmth for ' + p.name}
          aria-valuetext={scenes[active]}
          type="range"
          min="0"
          max="300"
          step="1"
          value={level}
          onChange={(e) => set(+e.target.value)}
        />
        <div>
          {['Daylight', '3000K', '2700K', 'Evening Dim'].map((s, i) => (
            <button key={s} title={scenes[i]} aria-pressed={active === i} onClick={() => set(i * 100)}>
              {s}
            </button>
          ))}
        </div>
        <span>Visual simulation · Confirm dimming options with the showroom</span>
      </div>
    </div>
  )
}
export function GuideLink() {
  const { open } = useStudio()
  return (
    <button className="guideLink" onClick={() => open({ kind: 'Size & Ceiling Guide' })}>
      <Ruler size={17} />
      Size &amp; Ceiling Guide
    </button>
  )
}
export function Portal() {
  const { lux } = useStudio()
  const picks = [...new Set([...lux.filter((p) => p.isFeatured), ...lux])].slice(0, 3)
  const [index, select] = useState(0)
  if (!picks.length) return null
  return (
    <section className="portal">
      <div className="portalScene">
        <Atmosphere p={picks[index]} initial={100} />
      </div>
      <div className="portalText">
        <small>Gleamlux / Luxury Collection</small>
        <h2>
          Step Into <em>Gleamlux</em>
        </h2>
        <p>
          See how a room changes from daylight to a low evening glow. Choose a piece to try it in a
          different setting.
        </p>
        <div className="miniStrip">
          {picks.map((p, i) => (
            <button
              key={p.id}
              aria-pressed={index === i}
              onClick={() => select(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') select(i)
              }}
            >
              <span>
                <img loading="lazy" src={asset(p.images[1])} alt="" />
              </span>
              {p.name}
            </button>
          ))}
        </div>
        <Link className="portalEnter" to="/gleamlux">
          Enter The Gleamlux Atelier <ArrowRight size={21} />
        </Link>
      </div>
    </section>
  )
}
