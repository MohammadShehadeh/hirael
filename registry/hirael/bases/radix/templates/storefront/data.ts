export type Category = 'audio' | 'wearables' | 'everyday' | 'travel';
export type CategoryFilter = Category | 'all';

export interface ProductVariant {
  /** The colour shown in the photo; the name must match what the picture shows. */
  color: string;
  /** Hex colour of the swatch; product colours are content, not theme tokens. */
  swatch: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  /** Set when the product is on sale; `price` is then the sale price. */
  compareAt?: number;
  rating: number;
  reviews: number;
  isNew?: boolean;
  description: string;
  details: string[];
  sizes?: string[];
  variants: ProductVariant[];
}

export interface CategoryLink {
  id: CategoryFilter;
  label: string;
}

export const CATEGORIES: readonly CategoryLink[] = [
  { id: 'all', label: 'All' },
  { id: 'audio', label: 'Audio' },
  { id: 'wearables', label: 'Wearables' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'travel', label: 'Travel' },
];

export const isCategoryFilter = (value: string): value is CategoryFilter =>
  CATEGORIES.some((category) => category.id === value);

const PHOTOS = '/media/blocks/ecommerce-01';
const MORE_PHOTOS = '/media/blocks/ecommerce-04';

export const PRODUCTS: readonly Product[] = [
  {
    id: 'atlas',
    name: 'Atlas Headphones',
    category: 'audio',
    price: 249,
    rating: 4.8,
    reviews: 312,
    description: 'Over-ear headphones with active noise cancelling and 40 hours of battery on one charge.',
    details: ['40 hours of battery', 'Folds flat for travel', 'USB-C fast charge: 10 minutes for 5 hours'],
    variants: [{ color: 'Black', swatch: '#1f1f1f', image: `${PHOTOS}/atlas-headphones.jpg` }],
  },
  {
    id: 'meridian',
    name: 'Meridian Watch',
    category: 'wearables',
    price: 349,
    compareAt: 389,
    rating: 4.9,
    reviews: 128,
    description: 'A smartwatch with a round face, a week of battery and a soft silicone strap.',
    details: ['7 days of battery', 'Water resistant to 50 m', 'Swappable 20 mm strap'],
    sizes: ['38 mm', '42 mm'],
    variants: [{ color: 'White', swatch: '#f4f4f2', image: `${PHOTOS}/meridian-watch.jpg` }],
  },
  {
    id: 'volt',
    name: 'Volt Sneakers',
    category: 'everyday',
    price: 129,
    rating: 4.6,
    reviews: 504,
    description: 'Low-top sneakers in soft suede with a natural gum sole.',
    details: ['Suede upper', 'Gum rubber sole', 'Removable cushioned insole'],
    sizes: ['40', '41', '42', '43', '44', '45'],
    variants: [{ color: 'Off-white', swatch: '#eeebe4', image: `${PHOTOS}/volt-runners.jpg` }],
  },
  {
    id: 'ridge',
    name: 'Ridge Hiking Boots',
    category: 'travel',
    price: 189,
    rating: 4.7,
    reviews: 86,
    isNew: true,
    description: 'Waterproof leather boots with a grippy lugged sole, broken in after a weekend.',
    details: ['Waterproof leather', 'Lugged rubber sole', 'Padded ankle collar'],
    sizes: ['40', '41', '42', '43', '44', '45'],
    variants: [{ color: 'Tan', swatch: '#a8703a', image: `${MORE_PHOTOS}/ridge-boot.jpg` }],
  },
  {
    id: 'carryall',
    name: 'Carryall Pack',
    category: 'travel',
    price: 96,
    rating: 4.7,
    reviews: 221,
    description: 'A compact leather-look backpack with a padded sleeve for a 13 inch laptop.',
    details: ['18 L', 'Fits a 13 inch laptop', 'Water-resistant finish'],
    variants: [{ color: 'Black', swatch: '#1f1f1f', image: `${PHOTOS}/carryall-pack.jpg` }],
  },
  {
    id: 'sling',
    name: 'Carryall Sling',
    category: 'travel',
    price: 58,
    rating: 4.5,
    reviews: 64,
    isNew: true,
    description: 'A slim leather sling for your phone, cards and keys, with three zip pockets.',
    details: ['Full-grain leather', 'Three zip pockets', 'Adjustable strap'],
    variants: [{ color: 'Black', swatch: '#1f1f1f', image: `${MORE_PHOTOS}/carryall-sling.jpg` }],
  },
  {
    id: 'horizon',
    name: 'Horizon Sunglasses',
    category: 'everyday',
    price: 74,
    rating: 4.5,
    reviews: 189,
    description: 'Wide square frames with polarized lenses that block all UVA and UVB light.',
    details: ['Polarized lenses', '100% UV protection', 'Hard case included'],
    variants: [{ color: 'Black', swatch: '#1f1f1f', image: `${PHOTOS}/horizon-sunglasses.jpg` }],
  },
  {
    id: 'hydra',
    name: 'Hydra Bottle',
    category: 'everyday',
    price: 32,
    rating: 4.4,
    reviews: 676,
    description: 'A double-walled steel bottle that keeps drinks cold for a day and hot for twelve hours.',
    details: ['750 ml', 'Cold for 24 hours', 'Dishwasher safe'],
    variants: [
      { color: 'Green', swatch: '#3f6b45', image: `${PHOTOS}/hydra-bottle.jpg` },
      { color: 'White', swatch: '#f4f4f2', image: `${MORE_PHOTOS}/hydra-bottle-large.jpg` },
    ],
  },
  {
    id: 'field-cap',
    name: 'Field Cap',
    category: 'everyday',
    price: 22,
    compareAt: 28,
    rating: 4.3,
    reviews: 97,
    description: 'A light mesh-back cap with an adjustable snap strap.',
    details: ['Breathable mesh back', 'Snap-back strap', 'One size'],
    variants: [{ color: 'White', swatch: '#f4f4f2', image: `${PHOTOS}/field-cap.jpg` }],
  },
  {
    id: 'pioneer',
    name: 'Pioneer Instant Camera',
    category: 'travel',
    price: 159,
    rating: 4.7,
    reviews: 143,
    description: 'An instant camera with square prints, auto exposure and a selfie mirror.',
    details: ['Square instant prints', 'Automatic exposure', 'Built-in flash'],
    variants: [{ color: 'White', swatch: '#f4f4f2', image: `${PHOTOS}/pioneer-camera.jpg` }],
  },
];

export const findProduct = (id: string) => PRODUCTS.find((product) => product.id === id);

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
}

export const REVIEWS: readonly Review[] = [
  {
    id: 'r1',
    productId: 'atlas',
    author: 'Jane Doe',
    rating: 5,
    title: 'Quiet on a long flight',
    body: 'Wore them for eleven hours to Amman and still had battery left. The cancelling is excellent.',
    date: 'Dec 18, 2026',
  },
  {
    id: 'r2',
    productId: 'atlas',
    author: 'John Doe',
    rating: 4,
    title: 'Great sound, snug fit',
    body: 'Clear and warm. They press a little after a few hours, but loosen up with use.',
    date: 'Nov 30, 2026',
  },
  {
    id: 'r3',
    productId: 'meridian',
    author: 'Jane Roe',
    rating: 5,
    title: 'A week between charges',
    body: 'Really does last a week with sleep tracking on. The strap is soft enough to forget about.',
    date: 'Dec 2, 2026',
  },
  {
    id: 'r4',
    productId: 'volt',
    author: 'Richard Roe',
    rating: 5,
    title: 'Comfortable from day one',
    body: 'No break-in at all. Sized true, I take a 43 everywhere and these fit the same.',
    date: 'Oct 21, 2026',
  },
  {
    id: 'r5',
    productId: 'hydra',
    author: 'Jane Doe',
    rating: 4,
    title: 'Ice lasts all day',
    body: 'Still had ice at 6 pm on a hot day. Fits the car cup holder, just.',
    date: 'Sep 9, 2026',
  },
];

export const reviewsFor = (productId: string) => REVIEWS.filter((review) => review.productId === productId);

export interface ShippingMethod {
  id: string;
  label: string;
  eta: string;
  price: number;
}

export const SHIPPING_METHODS: readonly ShippingMethod[] = [
  { id: 'standard', label: 'Standard', eta: '3 to 5 business days', price: 9 },
  { id: 'express', label: 'Express', eta: '1 to 2 business days', price: 24 },
];

export const FREE_SHIPPING_FROM = 150;

export interface Promo {
  code: string;
  percentOff: number;
}

export const PROMO: Promo = { code: 'HIRAEL10', percentOff: 10 };

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export interface CartLine {
  key: string;
  productId: string;
  color: string;
  size?: string;
  quantity: number;
}

export const variantOf = (product: Product, color: string) =>
  product.variants.find((variant) => variant.color === color) ?? product.variants[0];
