
import { Product, Category } from './types';

export const CATEGORIES: Category[] = ['Phones', 'Laptops', 'Accessories', 'Consoles'];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'iPhone 15 Pro Max',
    category: 'Phones',
    price: 18500,
    description: 'The ultimate iPhone. Titanium design, A17 Pro chip, and the best camera system.',
    image: 'https://picsum.photos/seed/iphone15/800/800',
    stock: 10
  },
  {
    id: '2',
    name: 'MacBook Pro 14" M3',
    category: 'Laptops',
    price: 24000,
    description: 'Pro performance in a portable package. Stunning Liquid Retina XDR display.',
    image: 'https://picsum.photos/seed/macbook/800/800',
    stock: 5
  },
  {
    id: '3',
    name: 'AirPods Pro (2nd Gen)',
    category: 'Accessories',
    price: 3200,
    description: 'Up to 2x more Active Noise Cancellation. Adaptive Audio.',
    image: 'https://picsum.photos/seed/airpods/800/800',
    stock: 25
  },
  {
    id: '4',
    name: 'Nintendo Switch OLED',
    category: 'Consoles',
    price: 4500,
    description: 'Vibrant OLED screen with enhanced audio and wide adjustable stand.',
    image: 'https://picsum.photos/seed/switch/800/800',
    stock: 8
  },
  {
    id: '5',
    name: 'MagSafe Leather Wallet',
    category: 'Accessories',
    price: 850,
    description: 'Keep your cards handy with the beautiful MagSafe wallet.',
    image: 'https://picsum.photos/seed/wallet/800/800',
    stock: 15
  },
  {
    id: '6',
    name: 'Asus ROG Zephyrus G14',
    category: 'Laptops',
    price: 19500,
    description: 'Compact gaming powerhouse with amazing battery life.',
    image: 'https://picsum.photos/seed/rog/800/800',
    stock: 3
  }
];

export const REPAIR_SERVICES = [
  { name: 'iPhone Screen Replacement', price: 'From GHS 1,200', icon: '📱' },
  { name: 'Battery Replacement', price: 'From GHS 450', icon: '🔋' },
  { name: 'Logic Board Repair', price: 'Diagnosis Required', icon: '🧠' },
  { name: 'Water Damage Recovery', price: 'From GHS 800', icon: '💧' },
  { name: 'Laptop OS Installation', price: 'GHS 250', icon: '💻' }
];
