export const SIZES = [
  { id: "S", label: "Küçük", extra: 0 },
  { id: "M", label: "Orta", extra: 15 },
  { id: "L", label: "Büyük", extra: 30 },
] as const;

export type SizeId = (typeof SIZES)[number]["id"];
