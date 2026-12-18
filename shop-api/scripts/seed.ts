import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import { AppModule } from '../src/app.module';
import { Order } from '../src/orders/schemas/order.schema';
import { Product } from '../src/products/schemas/product.schema';
import { User } from '../src/users/schemas/user.schema';

const DAY_MS = 24 * 60 * 60 * 1000;

const users = [
  { _id: new Types.ObjectId('65f000000000000000000001'), email: 'ada@example.com', displayName: 'Ada' },
  { _id: new Types.ObjectId('65f000000000000000000002'), email: 'grace@example.com', displayName: 'Grace' },
  { _id: new Types.ObjectId('65f000000000000000000003'), email: 'linus@example.com', displayName: 'Linus' },
];

const catalog: [title: string, description: string, priceCents: number, sellerRating: number][] = [
  ['Walnut Desk Lamp', 'Dimmable lamp with a solid walnut base.', 8900, 4.7],
  ['Ceramic Pour-Over Set', 'Dripper and carafe for two cups.', 5400, 4.5],
  ['Linen Throw Blanket', 'Stonewashed linen in a warm sand tone.', 7200, 4.2],
  ['Mechanical Keyboard', 'Compact 75% layout with tactile switches.', 12900, 4.8],
  ['Canvas Weekender Bag', 'Waxed canvas with leather handles.', 14500, 4.4],
  ['Cast Iron Skillet', 'Pre-seasoned 26 cm skillet.', 4600, 4.9],
  ['Wool Desk Mat', 'Merino felt mat, 80 by 30 cm.', 3900, 4.1],
  ['Brass Plant Mister', 'Fine spray mister for indoor plants.', 2400, 3.8],
  ['Oak Monitor Stand', 'Raises a display by 11 cm.', 6800, 4.3],
  ['Insulated Bottle', 'Keeps drinks cold for 24 hours.', 3200, 4.6],
  ['Leather Card Holder', 'Slim holder for six cards.', 2900, 4],
  ['Espresso Tumbler Pair', 'Double-walled glass, 80 ml.', 2600, 3.9],
  ['Cotton Bath Towel', 'Heavyweight combed cotton.', 2800, 4.2],
  ['Bamboo Cutting Board', 'End-grain board with juice groove.', 3700, 3.6],
  ['Travel Umbrella', 'Windproof frame with automatic opening.', 3400, 3.7],
  ['Dotted Notebook', 'A5 notebook with 192 numbered pages.', 1900, 4.8],
  ['Enamel Camp Mug', 'Chip-resistant mug, 350 ml.', 1400, 4.1],
  ['Wireless Charger', 'Fast 15 W charging pad.', 3900, 3.5],
  ['Scented Soy Candle', 'Cedar and bergamot, 40 hour burn.', 2200, 4.4],
  ['Merino Beanie', 'Ribbed knit in charcoal.', 2700, 4.5],
  ['Steel Pen', 'Refillable ballpoint with a matte finish.', 3100, 4.3],
  ['Wall Clock', 'Silent movement with a 30 cm face.', 4800, 3.4],
  ['Cork Yoga Block', 'Natural cork with rounded edges.', 1800, 4],
  ['Bookend Set', 'Powder-coated steel pair.', 2500, 3.9],
];

const archivedIndexes = new Set([7, 17, 21]);

const products = catalog.map(([title, description, priceCents, sellerRating], index) => ({
  _id: new Types.ObjectId(`65f0000000000000000001${index.toString(16).padStart(2, '0')}`),
  title,
  description,
  priceCents,
  sellerRating,
  status: archivedIndexes.has(index) ? ('archived' as const) : ('active' as const),
  createdAt: new Date(Date.now() - (index + 1) * DAY_MS),
}));

const orderLines: [userIndex: number, lines: [productIndex: number, qty: number][]][] = [
  [0, [[0, 1], [3, 1]]],
  [0, [[5, 2]]],
  [1, [[1, 1], [9, 2]]],
  [1, [[12, 4]]],
  [2, [[15, 3], [20, 1]]],
  [2, [[18, 2]]],
];

const orders = orderLines.map(([userIndex, lines], index) => ({
  userId: at(users, userIndex)._id,
  items: lines.map(([productIndex, qty]) => {
    const product = at(products, productIndex);
    return { productId: product._id, qty, priceCents: product.priceCents };
  }),
  status: 'paid' as const,
  createdAt: new Date(Date.now() - index * (DAY_MS / 4)),
}));

function at<T>(values: T[], index: number): T {
  const value = values[index];
  if (value === undefined) {
    throw new RangeError(`No value at index ${index}`);
  }
  return value;
}

async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });

  try {
    const productModel = app.get<Model<Product>>(getModelToken(Product.name));
    const userModel = app.get<Model<User>>(getModelToken(User.name));
    const orderModel = app.get<Model<Order>>(getModelToken(Order.name));

    await Promise.all([
      productModel.deleteMany({}),
      userModel.deleteMany({}),
      orderModel.deleteMany({}),
    ]);
    await productModel.insertMany(products);
    await userModel.insertMany(users);
    await orderModel.insertMany(orders);

    console.log(
      `Seeded ${products.length} products, ${users.length} users, ${orders.length} orders`,
    );
  } finally {
    await app.close();
  }
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
