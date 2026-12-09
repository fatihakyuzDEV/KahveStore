# BrewCoffee

Next.js (App Router) + Postgres (Prisma) + Auth.js ile motion temelli kahve mağazası.

## Stack

- **Frontend:** Next.js 15, React 19, GSAP
- **Backend:** Route Handlers (`/api/products`, `/api/orders`, `/api/auth/*`)
- **DB:** PostgreSQL + Prisma
- **Auth:** Auth.js (Credentials) + bcrypt

## Kurulum

```bash
npm install
npx prisma dev --name brewcoffee --detach   # yerel Prisma Postgres
# .env içindeki DATABASE_URL'i prisma dev çıktısındaki URL ile güncelle
npm run db:push
npm run db:seed
npm run dev
```

Tarayıcı: [http://localhost:3000](http://localhost:3000)

## Ortam değişkenleri

`.env.example` dosyasını `.env` olarak kopyala:

- `DATABASE_URL` — Postgres bağlantısı
- `AUTH_SECRET` / `NEXTAUTH_SECRET` — rastgele gizli anahtar

## API

| Method | Path | Açıklama |
|--------|------|----------|
| GET | `/api/products?category=hot\|cold\|all` | Ürün listesi |
| POST | `/api/auth/register` | Üye ol |
| POST | `/api/auth/[...nextauth]` | Giriş (Auth.js) |
| POST | `/api/orders` | Sipariş oluştur (oturum zorunlu) |
| GET | `/api/orders` | Kullanıcı siparişleri |

## Notlar

- Sepet tarayıcıda tutulur; checkout’ta sipariş Postgres’e yazılır.
- Eski tek dosya demo: `legacy/index.html`
