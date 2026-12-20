import heroFlagshipDesk from '../assets/images/hero_flagship_desk_1797751076108.jpg'
import categoryMobiles from '../assets/images/category_mobiles_1797751076040.jpg'
import categoryLaptops from '../assets/images/category_laptops_1797751077329.jpg'
import categoryAudio from '../assets/images/category_audio_1797751074569.jpg'
import categoryWatches from '../assets/images/category_watches_1797751076075.jpg'
import categoryAccessories from '../assets/images/category_accessories_1797751075792.jpg'

export const HERO_IMAGE = heroFlagshipDesk

export const CATEGORY_LIST = [
  {
    name: 'Mobiles',
    slug: 'mobiles',
    path: '/mobiles',
    description: 'Smartphones',
    image: categoryMobiles,
  },
  {
    name: 'Laptops',
    slug: 'laptops',
    path: '/laptops',
    description: 'Laptops and notebooks',
    image: categoryLaptops,
  },
  {
    name: 'Audio',
    slug: 'audio',
    path: '/audio',
    description: 'Headphones, earbuds, and speakers',
    image: categoryAudio,
  },
  {
    name: 'Watches',
    slug: 'watches',
    path: '/watches',
    description: 'Smartwatches and fitness bands',
    image: categoryWatches,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    path: '/accessories',
    description: 'Keyboards, mice, chargers, and cables',
    image: categoryAccessories,
  },
]

export const CATEGORY_IMAGES = {
  Mobiles: categoryMobiles,
  Laptops: categoryLaptops,
  Audio: categoryAudio,
  Watches: categoryWatches,
  Accessories: categoryAccessories,
}

export function getCategoryFallbackImage(category) {
  return CATEGORY_IMAGES[category] || heroFlagshipDesk
}
