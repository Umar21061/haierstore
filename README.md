# The Digital Hub — Haier Store

This is an additive upgrade to the supplied Next.js 15 / React 19 / Prisma / SQLite project. It preserves the existing storefront, admin authentication, products, orders, enquiries, product uploads, wishlist, comparison and checkout workflow.

## Added in this upgrade

- Homepage promotional image carousel with automatic rotation, previous/next controls and slide indicators. Banners slide in from the left.
- Admin banner manager: upload an image, edit title/subtitle/button, set display order, and activate/deactivate or delete a banner.
- Four homepage benefit blocks for installment, flexible payment, store assistance and premium support.
- Consistent fixed product-image frames on the storefront, product detail view, admin product list and upload previews. Images use `object-fit: contain` so portrait, square and landscape uploads remain visible without changing the card dimensions.
- Product review submission with 1–5 star ratings. New reviews are private/pending until an admin approves them.
- Admin review moderation: edit the displayed reviewer name, title and review text; approve, reject or delete submissions.
- Admin branding moved from the left sidebar to the top-right header area.
- Lazy loading and asynchronous decoding for non-critical product images, plus responsive carousel and admin layouts.

## Existing functionality preserved

- Storefront route `/`, admin login `/admin` and dashboard `/admin/dashboard`.
- Existing admin session authentication.
- Existing Product, Order, OrderItem, ProductImage and Enquiry records and workflows.
- Existing Cash on Delivery and WhatsApp order flow.
- Existing product IDs, model numbers, prices, descriptions, stock and uploaded product images.
- Existing product gallery and image-download features.

## Important: protect your existing environment and data

This upgrade archive does not include `.env`, `node_modules`, `.next`, or `prisma/dev.db`.

1. Make a full backup of your current `C:\Users\HP\electronics-store` folder before copying these files.
2. Keep your existing `.env` and `prisma/dev.db`; do not replace them with files from another project snapshot.
3. Merge the upgraded source files into your existing project. Do not overwrite `node_modules` or `.next`.
4. The Prisma schema change only adds `SiteBanner` and `ProductReview` tables plus a relation on `Product`. Back up the database before applying it.
5. The archive originally uploaded for review included an `.env` file. For security, change the admin password and `SESSION_SECRET` in your local `.env` before public deployment.

## Apply the upgrade on Windows

Close VS Code and all terminals running the website first. In PowerShell:

```powershell
cd C:\Users\HP\electronics-store
```

Make a backup before continuing. Then merge the archive's `electronics-store` source contents into this folder, without copying `.env`, `prisma/dev.db`, `node_modules` or `.next`.

If Prisma previously showed a Windows `EPERM` engine-file lock, close other Node.js processes before generating the client:

```powershell
taskkill /F /IM node.exe
npx prisma generate
```

If generation succeeds, back up `prisma/dev.db`, then run:

```powershell
npx prisma db push
npm run dev
```

If Prisma proposes a reset or reports that existing data would be lost, stop and do not accept the reset. Share the exact message before proceeding.

Open:
- Storefront: `http://localhost:3000`
- Admin login: `http://localhost:3000/admin`
- Admin dashboard: `http://localhost:3000/admin/dashboard`

## Admin dashboard additions

- **Banners:** Add a banner, upload its image, set the title, supporting text, button label/link, display order and active state.
- **Reviews:** View submissions, edit the displayed customer name and review text, then approve or reject. Only approved reviews appear publicly.
- **Products:** Existing product creation/editing and image upload remain available.

## New routes

- `GET /api/banners` — active homepage banners.
- `GET/POST /api/admin/banners` — authenticated banner management.
- `PUT/DELETE /api/admin/banners/[id]` — update/delete a banner.
- `GET/POST /api/products/[id]/reviews` — public approved reviews and customer submissions.
- `GET /api/admin/reviews` — authenticated review list.
- `PATCH/DELETE /api/admin/reviews/[id]` — authenticated review moderation.

## Important business and launch notes

- The homepage benefit copy includes the requested “up to 6 months” and “0% markup on eligible products” wording. Confirm that the actual installment provider, eligibility rules and product coverage support these terms before publishing.
- The “More than 100 stores” claim from the reference website has not been copied. The replacement block invites customers to contact The Digital Hub for store details rather than inventing a store count.
- Reviews are not fabricated. Customers submit reviews, and the admin must approve them before publication.
- Online card/bank payments are not connected. Existing COD and WhatsApp checkout workflows remain.
- Uploaded images are stored in the app's local `public/uploads` directory. Confirm persistent writable storage and backups on the selected Hostinger Node.js plan.
- Before launch, test on mobile and desktop, verify all product images, check the actual installment terms, add rate limiting/spam protection, verify admin credentials, and test backups/restore.

## Environment template

`.env.example` is a placeholder only. Keep your existing `.env` values and never upload or share that file. Set a strong admin password and a long random session secret.
