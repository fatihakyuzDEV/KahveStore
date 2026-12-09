import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const featured = searchParams.get("featured");

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(category && category !== "all" ? { category } : {}),
      ...(featured === "1" || featured === "true" ? { featured: true } : {}),
    },
    orderBy: [{ featured: "desc" }, { name: "asc" }],
  });

  return NextResponse.json({ products });
}
