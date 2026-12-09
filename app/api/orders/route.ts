import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SIZES } from "@/lib/sizes";

const itemSchema = z.object({
  productId: z.string().min(1),
  size: z.enum(["S", "M", "L"]),
  qty: z.number().int().min(1).max(20),
});

const schema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().min(10),
  address: z.string().trim().min(5),
  items: z.array(itemSchema).min(1),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sipariş için giriş yapmalısın." }, { status: 401 });
    }

    const body = await req.json();
    const data = schema.parse(body);

    const productIds = [...new Set(data.items.map((i) => i.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
    });
    const byId = new Map(products.map((p) => [p.id, p]));

    const lines = data.items.map((item) => {
      const product = byId.get(item.productId);
      if (!product) throw new Error("INVALID_PRODUCT");
      const size = SIZES.find((s) => s.id === item.size)!;
      const unitPrice = product.price + size.extra;
      return {
        productId: product.id,
        size: item.size,
        unitPrice,
        qty: item.qty,
        lineTotal: unitPrice * item.qty,
      };
    });

    const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);

    const order = await prisma.order.create({
      data: {
        userId: session.user.id,
        status: "CONFIRMED",
        total,
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        address: data.address,
        items: {
          create: lines.map(({ productId, size, unitPrice, qty }) => ({
            productId,
            size,
            unitPrice,
            qty,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Geçersiz sipariş verisi." }, { status: 400 });
    }
    if (err instanceof Error && err.message === "INVALID_PRODUCT") {
      return NextResponse.json({ error: "Geçersiz ürün." }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Sipariş kaydedilemedi." }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ orders });
}
