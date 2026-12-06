import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

const products = [
  { name: "Haier 1.5 Ton T3 Inverter Air Conditioner", model: "HSU-20HFTEX-T3", category: "Air Conditioners", description: "Sample listing for a Haier T3 inverter split AC. Confirm exact specifications, warranty and current price before publishing.", price: 184000, compareAt: 199000, image: "https://images.unsplash.com/photo-1631545806609-6f4c5f6b6f2b?w=900&q=85", stock: 8, featured: true },
  { name: "Haier Digital Inverter Refrigerator 16 CFT", model: "HRF-458IFRA", category: "Refrigerators", description: "Sample refrigerator listing. Verify model suffix, colour, capacity and official specifications.", price: 122400, compareAt: 129000, image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=900&q=85", stock: 5, featured: true },
  { name: "Haier Twin Tub Washing Machine 10 KG", model: "HTW-100-1217", category: "Washing Machines", description: "Sample twin-tub washer listing. Confirm product variant and warranty before taking payment.", price: 35500, compareAt: 38000, image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=900&q=85", stock: 12, featured: true },
  { name: "Haier 55 Inch 4K QLED Google TV", model: "H55S80EUX", category: "LED TVs", description: "Sample television listing. Confirm exact regional variant and features with the distributor.", price: 139900, compareAt: 149900, image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=900&q=85", stock: 4, featured: true },
  { name: "Haier Deep Freezer 285 Litre", model: "HDF-285SD", category: "Deep Freezers", description: "Sample deep freezer listing. Check cabinet type, litres and colour before publishing.", price: 78500, compareAt: 82000, image: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=900&q=85", stock: 6, featured: false },
  { name: "Haier Digital Grill Microwave 30 Litre", model: "HGL-30100", category: "Microwave Ovens", description: "Sample microwave listing. Verify functions and exact model before sale.", price: 45500, compareAt: 49000, image: "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=900&q=85", stock: 7, featured: false },
  { name: "Haier Water Dispenser", model: "HWD-BASE-SAMPLE", category: "Water Dispensers", description: "Placeholder sample product. Replace model, image and specifications with your actual stock.", price: 38500, compareAt: null, image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=900&q=85", stock: 3, featured: false },
  { name: "Haier Kitchen Hood", model: "HCH-9010G", category: "Kitchen Appliances", description: "Sample kitchen hood listing. Verify dimensions, controls and official warranty.", price: 55000, compareAt: null, image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=900&q=85", stock: 2, featured: false }
];

async function main() {
  for (const p of products) {
    await db.product.upsert({ where: { model: p.model }, update: {}, create: p });
  }
  console.log(`Seeded ${products.length} sample products`);
}
main().finally(() => db.$disconnect());
