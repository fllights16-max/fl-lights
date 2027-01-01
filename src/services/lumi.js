const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const examples = [
  [
    'living lounge sofa living living hall sitting drawing family living lounge corner relaxing cozy warm floor floor standing lamp corner cosier living ambient accent',
    ['Floor', 'Wall'],
    'A floor lamp beside the sofa creates a pool of light without filling the room. Add a wall light for a softer background.',
  ],
  [
    'dining dining table dinner dining pendant pendant hanging hanging pendant breakfast island kitchen kitchen dining counter bar cafe restaurant pendant',
    ['Pendants', 'Chandeliers'],
    'For a table or island, start with a pendant centred over the surface. A cluster suits a larger dining table. Check the drop against seated sightlines.',
  ],
  [
    'bedroom bedroom bed bedside bedside bedroom nightstand night reading bedroom guest sleeping relaxing warm hotel bed',
    ['Table', 'Wall'],
    'For a bedside, a table lamp is easy to reposition. Wall lights or hanging pendants free up the bedside surface.',
  ],
  [
    'office office commercial workspace showroom recessed shop store retail studio office spot downlight downlight commercial reception cob work bright',
    ['Commercial Light'],
    'For a workspace, compare recessed lights for general coverage with directional fixtures for highlighting a display. Confirm beam angles and cutouts before ordering.',
  ],
  [
    'wall wall wall sconce sconces passage hallway corridor staircase stair stairs entry accent mirror wall art artwork picture',
    ['Wall', 'Ceiling'],
    'Wall lights can lead the eye along a passage. A ceiling light adds general light where a wall fitting would project into the walkway.',
  ],
  [
    'ceiling ceiling ceiling low low small flat compact limited height headroom flush ceiling apartment short',
    ['Ceiling'],
    'For limited headroom, compare ceiling-mounted options first. Ask for the actual fixture depth before you decide.',
  ],
  [
    'chandelier chandelier chandelier grand statement luxury luxurious double height high high foyer entrance lobby villa large dramatic chandelier',
    ['Chandeliers', 'Ceiling'],
    'A chandelier can anchor a tall room. Compare it with a wide ceiling fixture if you prefer a shallower silhouette.',
  ],
  [
    'study reading reading desk task lamp desk table lamp books study library work homework desk table',
    ['Table', 'Floor'],
    'For reading, place a lamp beside your chair or desk. Check that the shade shields the light source from your eyes.',
  ],
  [
    'driver drivers driver smps 12v 12v strip driver power supply ysd',
    ['YSD Driver'],
    'These are driver examples. Share your strip voltage, total wattage and dimming requirements with the team before choosing a compatible driver.',
  ],
]
const tokens = (s) =>
  normalize(s)
    .split(' ')
    .map((x) => x.replace(/s$/, ''))
const models = examples.map(([s]) => tokens(s)),
  vocab = new Set(models.flat())
function classify(s) {
  const fixture = normalize(s).match(
    /\b(floor|table|desk|wall|ceiling|hanging|commercial) (?:lights?|lamps?)\b/,
  )
  if (fixture)
    return { floor: 0, table: 7, desk: 7, wall: 4, ceiling: 5, hanging: 1, commercial: 3 }[fixture[1]]
  const words = tokens(s).filter((w) => vocab.has(w))
  if (!words.length) return -1
  const scores = models.map((m) =>
    words.reduce(
      (v, w) => v + Math.log((1 + m.filter((x) => x === w).length) / (m.length + vocab.size)),
      0,
    ),
  )
  return scores.indexOf(Math.max(...scores))
}

export function suggest(text, all) {
  const result = examples[classify(text)]
  if (!result) return null
  const [, groups, tip] = result
  return {
    tip,
    items: groups.flatMap((group) =>
      all.filter((p) => p.category === group || p.type === group).slice(0, 2),
    ),
  }
}
