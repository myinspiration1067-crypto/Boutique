# Ukur

A tailor's assistant for a real boutique that sews baju kurung. Built for **ILMUcode: Jom Bina**
(YTL AI Labs, 1–8 Dec 2026).

**Who it's for:** a boutique owner who keeps measurements, invoices, schedules and fabric sums by
hand, each in a different place.

## What works now

- **Cutting plan** (`/cutting`): customer measurements in, then all the baju kurung + kain pieces
  laid out on the fabric to scale, on grain, with the fabric to buy, the leftover from a 4 m batik
  and the waste %. Works in cm or inches.

## Coming this week

Customers and measurement history · orders through the boutique's stages · invoices with deposit
and balance, shared on WhatsApp · a due-date priority list · AI intake from a pasted WhatsApp chat.

## Team: start here

**Stack (decided 3 Dec):** Next.js (frontend *and* backend, in this repo) + **Supabase** (Postgres
database) + **Vercel** (hosting, every push to `main` redeploys). No separate Express server.

**What the app is:** one place for a boutique owner to keep customers, their measurements, orders,
invoices and the cutting plan. Her real flow, which the order status follows:
`consult → measured → invoiced → deposit_paid → cutting → sewing → fitting → ready → collected`.

**Who does what** (each has a GitHub issue with a "done when"):

| Who | Owns | First task |
|---|---|---|
| Airil | Database + Customers | Supabase project, `customers` + `measurement_sets` tables, `/customers` pages |
| Alya | Orders + Today | `orders` + `order_items` tables, `/orders` status board, `/today` priority list |
| Izzah | Invoices + demo video | `/orders/[id]/invoice` printable invoice, deposit/balance, WhatsApp share |
| Zapan | Cutting plan, Mum, glue | Mum's measurements and rules, cutting plan per order item, deploy, demo data |

**Data model:**

| Table | Key fields |
|---|---|
| customers | id, name, phone (WhatsApp), notes, created_at |
| measurement_sets | id, customer_id, garment_type, values (jsonb `{key: number}`), unit, taken_at |
| orders | id, customer_id, status, due_date, fitting_date, rush, notes, created_at |
| order_items | id, order_id, garment_type, design_notes, fabric_source (customer/shop), measurement_set_id, price |
| invoices | id, order_id, number (INV-2026-0001), issued_at, total, deposit_due |
| payments | id, invoice_id, kind (deposit/balance), amount, method (cash/transfer/DuitNow), paid_at |

**Rules for all of us**
- Commits must be dated **1–7 Dec**. Submission is **8 Dec, 12 pm**: live link, this repo, 2-min video,
  proof a real user used it.
- **No real customer data** in the repo, the demo or the video (names, phones, body measurements are
  personal data). Use made-up customers.
- Must work on a phone screen. Keep text short and simple, in English or Malay.
- Pull before you push. Small commits. If two of us touch the same file, say so in the group.
- Open question for the Discord rep: does code have to be written *in* ILMUcode, or can other tools
  be used? Check before writing big chunks.

**First time setup**
1. Accept the GitHub invite (check your email or github.com/notifications).
2. `git clone https://github.com/myinspiration1067-crypto/Boutique.git` then `npm install`.
3. `npm run dev` and open http://localhost:3000/cutting to see what already works.
4. Ask Airil for the Supabase keys once the project exists; put them in `.env.local` (never commit it).

## How the cutting plan works

- `src/lib/cutting/kurung.ts`: the 13-piece traditional baju kurung. Default sizes reproduce the
  Malaysian M-size table in Che Ya, Shaari & Mansor (2023), *Journal of Creative Industry and
  Sustainable Culture*, pp. 74–75. Other sizes are scaled from M and marked **Estimate** until the
  tailor's own rules replace them. Pesak are not included yet.
- `src/lib/cutting/pack.ts`: rectangle strip packing (skyline bottom-left), trying several
  orderings and every allowed rotation, keeping the shortest layout. Pieces stay on grain unless
  marked `crossGrainOk`. A piece wider than the fabric is reported, never drawn broken.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # cutting engine tests
```
