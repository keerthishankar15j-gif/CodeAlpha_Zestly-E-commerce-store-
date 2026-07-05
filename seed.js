
const db = require('./db');
const { v4: uuid } = require('uuid');

const products = [
  {
    id: uuid(),
    // sku: 'ZL-002',
    name: 'Popsicle Wireless Earbuds',
    category: 'Tech',
    price: 3240,
    stock: 22,
    description: 'True wireless earbuds in a candy-colored charging case. 20-hour battery life, punchy bass, and a case that snaps shut with a satisfying click.',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80',
    featured: true
  },
  {
    id: uuid(),
    // sku: 'ZL-003',
    name: 'Confetti Ceramic Mug',
    category: 'Home',
    price: 1330,
    stock: 44,
    description: 'A hand-glazed 12oz mug speckled with a playful confetti pattern. Microwave and dishwasher safe, and just the right weight in your hand.',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80',
    featured: true
  },
  {
    id: uuid(),
    // sku: 'ZL-004',
    name: 'Zigzag Terry Beach Towel',
    category: 'Home',
    price: 2320,
    stock: 30,
    description: 'An oversized cotton terry towel in a bright zigzag print. Sand shakes right off, and it dries faster than the plain ones in your closet.',
    image: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-005',
    name: 'Neon Grid Backpack',
    category: 'Bags',
    price: 4810,
    stock: 17,
    description: 'A 20-litre daypack with a padded laptop sleeve and a reflective neon grid print, so you get spotted on the evening commute.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-006',
    name: 'Citrus Desk Lamp',
    category: 'Home',
    price: 2820,
    stock: 20,
    description: 'A bendable LED desk lamp in a cheerful orange finish, with three brightness settings and a USB charging port built into the base.',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-007',
    name: 'Rainbow Stripe Socks (3-Pack)',
    category: 'Apparel',
    price: 1160,
    stock: 60,
    description: 'A trio of combed cotton crew socks, each striped in its own sunset-bright colorway — think mango, magenta, and sea-glass teal. Cushioned sole, ribbed cuff that actually stays up, and just enough personality to make even laundry day feel like a small celebration.',
    image: 'https://images.unsplash.com/photo-1674752407344-24031c3e46e4?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-008',
    name: 'Bubblegum Phone Grip Stand',
    category: 'Tech',
    price: 1000,
    stock: 55,
    description: 'A glossy silicone phone grip that doubles as a kickstand. Collapses flat, sticks to nearly any case, comes in five candy colors.',
    image: 'https://images.unsplash.com/photo-1592286927505-1def25115558?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-009',
    name: 'Sherbet Stripe Sunglasses',
    category: 'Apparel',
    price: 1830,
    stock: 26,
    description: 'UV400 lenses in a translucent sherbet-striped frame. Lightweight enough to forget you are wearing them, bold enough that people notice.',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-010',
    name: 'Sprout Ceramic Planter',
    category: 'Home',
    price: 1580,
    stock: 33,
    description: 'A speckled ceramic planter with a drainage hole and matching saucer, sized for a small succulent or herb pot.',
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-011',
    name: 'Prism Water Bottle',
    category: 'Home',
    price: 2160,
    stock: 40,
    description: 'A 750ml double-wall stainless bottle with a color-shifting prism finish. Keeps drinks cold for 24 hours, leakproof flip lid.',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
    featured: false
  },
  {
    id: uuid(),
    // sku: 'ZL-012',
    name: 'Retro Arcade Keychain Light',
    category: 'Tech',
    price: 830,
    stock: 48,
    description: 'A tiny rechargeable keychain flashlight shaped like a retro joystick button. Bright enough for keyholes, small enough to forget about.',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
    featured: false
  }
];

db.set('products', products).write();
console.log(`Seeded ${products.length} products (prices in INR) into data/store.json`);
