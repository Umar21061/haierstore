import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
const schema = z.object({
  customer: z.string().min(2), phone: z.string().min(7), email: z.string().email().optional().or(z.literal("")),
  address: z.string().min(5), city: z.string().min(2), notes: z.string().optional(),
  payment: z.enum(["COD", "WHATSAPP"]), items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(20) })).min(1)
});
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please complete all required checkout fields." }, { status: 400 });
  const data = parsed.data;
  const ids = data.items.map(i => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: ids }, active: true } });
  if (products.length !== new Set(ids).size) return NextResponse.json({ error: "A product is no longer available." }, { status: 400 });
  for (const item of data.items) {
    const product = products.find(p => p.id === item.productId)!;
    if (product.stock < item.quantity) return NextResponse.json({ error: `${product.name} has insufficient stock.` }, { status: 409 });
  }
  const total = data.items.reduce((sum, item) => sum + products.find(p => p.id === item.productId)!.price * item.quantity, 0);
  const orderNumber = `ES-${Date.now().toString().slice(-8)}`;
  const order = await prisma.$transaction(async tx => {
    const created = await tx.order.create({ data: {
      orderNumber, customer: data.customer, phone: data.phone, email: data.email || null,
      address: data.address, city: data.city, notes: data.notes || null,
      payment: data.payment, total,
      items: { create: data.items.map(item => { const p = products.find(x => x.id === item.productId)!; return { productId: p.id, name: p.name, model: p.model, price: p.price, quantity: item.quantity }; }) }
    }});
    for (const item of data.items) await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
    return created;
  });
  return NextResponse.json({ ok: true, orderNumber: order.orderNumber, total }, { status: 201 });
}
