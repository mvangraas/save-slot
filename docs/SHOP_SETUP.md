# Shop & repair service — setup

The webshop and the repair service are built but **stay closed** (checkout and repair intake show
"opens soon") until the owner has filled in real business details. Nothing below is invented by
the code: no company name, KvK number, VAT status or legal text is shipped.

## 1. Admin access

Vercel → project `save-slot` → Settings → Environment Variables:

| Variable       | Example                     | Notes                                   |
| -------------- | --------------------------- | --------------------------------------- |
| `ADMIN_EMAILS` | `merijnvangraas@icloud.com` | Comma-separated. Gives access to /admin |

Sign in on the site with that e-mail address and open `/admin`.

## 2. Business details (after registering with the KvK)

| Variable                        | Required | Example / allowed values                         |
| ------------------------------- | -------- | ------------------------------------------------ |
| `SHOP_LEGAL_NAME`               | yes      | Registered trade name                            |
| `SHOP_KVK`                      | yes      | KvK number                                       |
| `SHOP_ADDRESS`                  | yes      | Address shown on contact/legal pages             |
| `SHOP_EMAIL`                    | yes      | Customer service e-mail                          |
| `SHOP_VAT_MODE`                 | yes      | `vat21`, `margin` or `kor` — ask your accountant |
| `SHOP_VAT_ID`                   | if vat21 | BTW-id                                           |
| `SHOP_PHONE`                    | no       |                                                  |
| `SHOP_SHIPPING_CENTS`           | yes      | e.g. `495` for €4.95                             |
| `SHOP_FREE_SHIPPING_FROM_CENTS` | no       | e.g. `5000` for free shipping from €50           |
| `SHOP_INSTAGRAM_URL`            | no       | `https://…` — footer icon only shows when set    |
| `SHOP_FACEBOOK_URL`             | no       | idem                                             |
| `SHOP_YOUTUBE_URL`              | no       | idem                                             |
| `SHOP_TIKTOK_URL`               | no       | idem                                             |

## 3. Legal texts

Fill in `src/content/legal/index.ts` (`terms`, `privacy`, `shipping-returns`, `warranty`).
Checkout needs terms, privacy and shipping/returns; repair intake needs privacy. Have them
checked — do not copy another shop's texts.

## 4. Mollie

1. Create a Mollie account and finish onboarding.
2. Set `MOLLIE_API_KEY` (`test_…` first, `live_…` when going live).
3. Webhook: the app passes `https://<your-domain>/api/mollie/webhook` with every payment; nothing
   to configure in the Mollie dashboard. The payment status is always read back from Mollie.

## 5. Supabase

The migrations `20261013090000_shop_and_repairs.sql` and `20261201090000_tech_shop.sql` are
already applied to the Save Slot project (the second one was applied in two parts:
`tech_shop_schema` and `tech_shop_data`). Buckets: `product-images` (public) and `repair-photos` (private).
`SUPABASE_SECRET_KEY` must be set (it already is).

## 6. Products, example products and discount codes

- Until there is at least one visible product, the shop and homepage show clearly labelled
  **example products** (`src/lib/shop/demo.ts`). They cannot be added to the cart or ordered and
  disappear automatically as soon as you publish your first real product.
- Products without a photo show a brand-free illustration. Upload your own photos in
  `/admin/products/<id>`; do not use manufacturer press photos unless you are allowed to.
- Categories `apple`, `gaming`, `consoles` and `retro` exist; the header links use them.
- Label (Nieuw / Populair / Aanbieding), old price (shown struck through), brand and
  “uitgelicht op de homepage” are set per product.
- Discount codes: `/admin/discounts`. A code is checked again at checkout and only counted as
  used after payment.
- Repair price indications per device and problem: `/admin/repair-prices`.

## 7. Check

`/admin` shows a setup checklist. When every item is green, checkout and repair intake open.
Do a test order with a `test_` key before switching to `live_`.

## Not included yet

- E-mail notifications (order confirmation, repair status). Customers keep their order/repair
  link and can look up repairs with number + e-mail.
- Invoices/PDFs.
