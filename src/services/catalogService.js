import { gleamluxConfig } from '../data/gleamluxConfig.js'
import { products } from '../data/products.js'
import { commercial } from '../data/commercial.js'
import { gleamlux } from '../data/gleamlux.js'
import { siteContent } from '../data/siteContent.js'

export async function getProducts(collection = 'decorative') {
  return collection === 'commercial' ? commercial : products
}
export async function getProductById(id, collection) {
  const items = collection ?? [...(await getGleamluxProducts()), ...products, ...commercial]
  const item = items.find((p) => p.id === id)
  return item?.brand === 'gleamlux' ? asFixture(item) : (item ?? null)
}

// Phase 2: replace only the local reader. Keep the camelCase columns in products.
// export async function getGleamluxProducts() {
//   const { data, error } = await supabase.from('products').select('*').eq('brand', 'gleamlux')
//   if (error) throw error
//   return orderEditions(data)
// }
const orderEditions = (rows) =>
  [...rows].sort((a, b) => a.displayOrder - b.displayOrder || a.slug.localeCompare(b.slug))
export async function getGleamluxProducts() {
  return orderEditions(gleamlux)
}

// Adapt the database row to the shared product, search and moodboard views.
export function asFixture(row) {
  const original = products.find((p) => p.id === row.id)
  const {
    title,
    category,
    finish,
    dimensions,
    wattage,
    lifestyleImage,
    studioWhiteImage,
    galleryImages,
    videoUrl,
  } = row
  return {
    ...original,
    ...row,
    name: title,
    type: original?.type || category,
    description: original?.description || '',
    specs: Object.fromEntries(
      Object.entries({ Finish: finish, Dimensions: dimensions, Wattage: wattage }).filter(
        ([, v]) => v != null,
      ),
    ),
    images: [lifestyleImage, studioWhiteImage, ...(galleryImages ?? [])],
    videos: videoUrl ? [videoUrl] : [],
  }
}
export async function getSiteContent() {
  return { ...siteContent, gleamluxConfig }
}
export async function getDocument(key) {
  const { documents } = await import('../data/documents')
  return documents[key]
}
