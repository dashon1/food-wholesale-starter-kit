# Food Business Wholesale Starter Kit

A complete digital product for food entrepreneurs looking to sell their products wholesale to cafes, grocery stores, and local retailers.

## What's Included

### PDF Product (10 Templates)
1. **Wholesale Readiness Checklist** - Audit your business before approaching retailers
2. **Retail Buyer Pitch Email** - Email template to introduce your products
3. **Product Spec Sheet Template** - Professional product information sheet
4. **Case Pricing Worksheet** - Calculate wholesale pricing structure
5. **Minimum Order Policy** - Set clear MOQ terms
6. **Delivery Terms Template** - Shipping and delivery agreements
7. **Sample Drop-Off Script** - In-person pitch talking points
8. **Store Follow-Up Sequence** - 5-email nurture sequence
9. **Wholesale Profit Calculator** - Spreadsheet to project margins
10. **Retail Display Checklist** - Ensure perfect shelf presentation

### Sales Website (Next.js)
- 3-tier pricing: Starter ($67), Professional ($99), Agency ($199)
- Stripe payment integration
- Secure PDF download system
- Admin dashboard for sales tracking

## Quick Start

### 1. Install Dependencies
```bash
cd app
npm install
```

### 2. Set Up Environment
```bash
cp .env.example .env
# Edit .env with your Stripe keys and admin password
```

### 3. Initialize Database
```bash
npx prisma generate
npx prisma db push
node scripts/seed.js
```

### 4. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000`

### 5. Access Admin Dashboard
Visit `http://localhost:3000/admin`
- Default password: `admin123` (change in production!)

## Production Deployment

### Build
```bash
npm run build
npm start
```

### Stripe Webhook (Local Testing)
```bash
stripe listen --forward-to localhost:3000/api/webhook/stripe
```

## File Structure
```
app/
├── app/
│   ├── api/           # API routes
│   ├── admin/         # Admin dashboard
│   └── page.tsx       # Sales page
├── prisma/
│   └── schema.prisma  # Database schema
├── scripts/
│   └── seed.js       # Database seeder
└── public/
    └── products/     # PDF products
```

## License
This is your product to sell. Full commercial rights included with purchase.
