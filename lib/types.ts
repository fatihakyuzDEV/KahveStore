import type { CupTheme } from "@/lib/visuals";

export type ProductDTO = {
  id: string;
  slug: string;
  name: string;
  category: string;
  type: string;
  price: number;
  visual: string;
  theme: CupTheme;
  description: string;
  featured: boolean;
};

export type CartLine = {
  key: string;
  productId: string;
  name: string;
  price: number;
  qty: number;
  size: string;
  sizeLabel: string;
  visual: string;
  theme: CupTheme;
};
