import { db, pool } from '../config/database';
import { products } from './schema';

const SEED_PRODUCTS = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description:
      'Over-ear Bluetooth 5.3 headphones with active noise cancellation, 35-hour battery life, and memory foam ear cushions.',
    price: '4999.00',
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    stock: 25,
  },
  {
    name: 'Mechanical Tactile Keyboard',
    description:
      'Compact 75% hot-swappable mechanical keyboard with aluminum frame, PBT keycaps, and white LED backlighting.',
    price: '4499.00',
    imageUrl:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    stock: 18,
  },
  {
    name: 'Ergonomic Wireless Mouse',
    description:
      'Precision optical wireless mouse with silent clicks, adjustable DPI up to 4000, and USB-C fast charging.',
    price: '1499.00',
    imageUrl:
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    stock: 40,
  },
  {
    name: '27-Inch 4K IPS Monitor',
    description:
      'Ultra-thin bezel 4K UHD IPS display with 99% sRGB color accuracy, USB-C 65W power delivery, and height-adjustable stand.',
    price: '24999.00',
    imageUrl:
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    stock: 12,
  },
  {
    name: 'Minimalist Leather Laptop Sleeve',
    description:
      'Handcrafted full-grain leather sleeve with microfiber lining designed for 14-inch and 15-inch laptops.',
    price: '1999.00',
    imageUrl:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    stock: 30,
  },
  {
    name: 'USB-C 7-in-1 Multiport Hub',
    description:
      'Anodized aluminum hub featuring 4K HDMI, 100W PD pass-through, Gigabit Ethernet, SD/TF card readers, and two USB 3.0 ports.',
    price: '1799.00',
    imageUrl:
      'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=800&q=80',
    stock: 50,
  },
  {
    name: 'Smart Fitness Watch',
    description:
      'Water-resistant AMOLED smartwatch with heart-rate monitoring, GPS tracking, sleep analysis, and 7-day battery life.',
    price: '6999.00',
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    stock: 22,
  },
  {
    name: 'Portable Bluetooth Speaker',
    description:
      'IP67 waterproof portable speaker delivering 360-degree stereo sound and 16 hours of continuous playtime.',
    price: '2999.00',
    imageUrl:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    stock: 28,
  },
  {
    name: 'Aluminum Laptop Desk Stand',
    description:
      'Foldable ventilated aluminum stand that elevates laptops for better posture and improved airflow.',
    price: '1299.00',
    imageUrl:
      'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80',
    stock: 35,
  },
  {
    name: 'Insulated Stainless Steel Tumbler',
    description:
      'Double-wall vacuum-insulated 20 oz tumbler that keeps drinks cold for 24 hours or hot for 12 hours.',
    price: '899.00',
    imageUrl:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    stock: 60,
  },
];

async function seedProducts(): Promise<void> {
  try {
    const existing = await db.select({ name: products.name }).from(products);
    const existingNames = new Set(existing.map((item) => item.name));

    const productsToInsert = SEED_PRODUCTS.filter(
      (product) => !existingNames.has(product.name)
    );

    if (productsToInsert.length === 0) {
      console.log('Seed skipped: all sample products already exist.');
      return;
    }

    await db.insert(products).values(productsToInsert);
    console.log(`Seeded ${productsToInsert.length} products successfully.`);
  } finally {
    await pool.end();
  }
}

seedProducts().catch((error) => {
  console.error('Failed to seed products:', error);
  process.exit(1);
});
