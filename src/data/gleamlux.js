import { products } from './products.js'

// Existing shared fixtures retain their IDs and original room/studio pairs.
// Finish labels describe the appearance in the photograph. Unknown specs stay null.
const selection = [
  ['product-16437', 'Clear globes · warm metal'],
  ['product-16489', 'Ribbed glass · amber tones'],
  ['product-16493', 'Textured glass · brass tone'],
  ['product-16487', 'Patterned white · dark base'],
  ['product-16497', 'Smoked mirror · black'],
  ['product-16491', 'Frosted ring · warm trim'],
  ['product-16495', 'Ivory disc · dark suspension'],
  ['product-16485', 'Bronze tone · opal centre'],
]
export const gleamlux = selection.map(([id, finish], i) => {
  const { name, sku, category, images } = products.find((p) => p.id === id)
  const [lifestyleImage, studioWhiteImage, ...galleryImages] = images
  return {
    id,
    slug: name.toLowerCase().replaceAll(' ', '-'),
    title: name,
    sku,
    brand: 'gleamlux',
    category: category === 'Wall' ? 'Wall Sconces' : category,
    finish,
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
