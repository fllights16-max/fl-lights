import { products } from './products.js'

// Existing shared fixtures retain their IDs and original room/studio pairs.
const selection = [
  'product-16437',
  'product-16489',
  'product-16493',
  'product-16487',
  'product-16497',
  'product-16491',
  'product-16495',
  'product-16485',
]
export const gleamlux = selection.map((id, i) => {
  const { name, sku, category, images } = products.find((p) => p.id === id)
  const [lifestyleImage, studioWhiteImage, ...galleryImages] = images
  return {
    id,
    slug: name.toLowerCase().replaceAll(' ', '-'),
    title: name,
    sku,
    brand: 'gleamlux',
    category: category === 'Wall' ? 'Wall Sconces' : category,
    finish: null,
    dimensions: null,
    wattage: null,
    lifestyleImage,
    studioWhiteImage,
    galleryImages,
    videoUrl: null,
    isFeatured: i < 3,
    displayOrder: i + 1,
    createdAt: null,
  }
})
