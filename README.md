# Boutique

A phone-first **boutique manager** for a real tailor: FADS Studio, a home boutique that sews
**baju kurung moden** and **kurung Pahang**. Built for **ILMUcode: Jom Bina** (YTL AI Labs, 1–8 Dec 2026).

**Who it's for:** one of our mums. Today she runs the boutique on a paper order form, WhatsApp
and memory: 23 measurements per customer, order dates and fittings in her head, deposits tracked
by hand. This app puts all of it in one place on her phone.

> **Status (4 Dec):** being rebuilt. The live link currently shows an early cutting-plan prototype
> only. It is a demo, not what we're building.

## What we're building

| | Feature | What it does |
|---|---|---|
| ★ | **Customers** | Name, WhatsApp number and her 23 measurements in inches, in the same order as her paper form. Says "re-measure?" after 2 months. |
| ★ | **Orders + Today** | Each order moves through her steps: measured → cutting → sewing → fitting → ready → collected. The Today screen shows what's due first. |
| ★ | **Calendar** | Month and week view of fittings, collections and due dates. Shows full days (she sews max 1 piece a day). |
| ★ | **Payments + invoice** | Moden RM80, Pahang RM70, lining doubles the price, rush +RM50, add-ons. 50% deposit, balance on collection. Invoice sent on WhatsApp. |
| | Cutting plan (extra) | Her marks per piece with her allowances (¾" seams, 1" hem), and how much fabric to bring (45" → 4 m, 60" → 3.5 m, +1 m for a motif). |

★ = the management core. Build these first.

## Stack

- **ILMUcode**: we build with it (hackathon rule). Other tools are allowed if credited, see Credits.
- **Next.js 16** (App Router, TypeScript, Tailwind): front and back end, this repo.
- **Supabase**: Postgres database + login. Each account sees only its own data (row-level security).
  A **demo account** with made-up customers is for the judges; Mum's real account is separate.
- **Vercel**: hosting. Every push to `main` redeploys.

## Team and tasks

Airil (lead) · Alya · Izzah · Zapan

| Issue | Task |
|---|---|
| #1 | Supabase database, login, app shell + Customers |
| #2 | Orders + Today |
| new | Calendar |
| #3 | Payments + invoice + WhatsApp share |
| #4 | Cutting plan (moden + Pahang), demo data, deploy |
| – | 2-minute demo video, Mum's proof photos |

Claim a task by commenting **"taking this"** on its issue. #1 lands first (database, login and the
app shell); everything else builds on it.

## How we work

1. Build in **ILMUcode**. Be specific: name the files and the goal. Use GLM 5.3 Flash for small edits,
   GLM 5.3 for big ones, and a fresh session per task.
2. One branch per task, e.g. `issue-2-orders`. Each feature lives in its own folder under `src/app/`
   so we don't edit the same files.
3. Pull before you push. Small commits. Push your branch; it gets reviewed, then merged into `main`.
4. Commits must be dated **1–7 Dec**.

**Rules**
- **No real customer data** in the code, the demo account or the video. Use made-up customers.
- Never commit `.env.local`.
- It must work on a phone.

## Getting started

1. Accept the GitHub invite (check your email).
2. `git clone https://github.com/myinspiration1067-crypto/Boutique.git`, then `npm install`.
3. Get the `.env.local` values from Zapan privately (not in the group chat). See `.env.example`.
4. `npm run dev` and open http://localhost:3000.

## Data model

| Table | Key fields |
|---|---|
| customers | name, phone, notes |
| measurement_sets | customer_id, values (jsonb, her 23 fields in inches), taken_at |
| orders | customer_id, order_no, garment_type (kurung_moden / kurung_pahang / other), status, due_date, fitting_date, rush, lining, add_ons, price, notes |
| payments | order_id, kind (deposit / balance), amount, method (qr / transfer / cash), paid_at |

Every table also has `id`, `owner_id` and `created_at`.

## Submission (by 8 Dec, 11:59 am MYT)

Live link · 2-minute demo video · this repo with its commit history · proof that Mum used it.
Keep the live link working until judging ends on 14 Dec.

## Credits

- Initial scaffold, the cutting-plan prototype (`src/lib/cutting/`) and this README were drafted with
  **Claude Code** (Anthropic). Features from 5 Dec onwards are built in **ILMUcode**.
- Prototype default sizes: Che Ya, Shaari & Mansor (2023), *Journal of Creative Industry and
  Sustainable Culture*, pp. 74–75.
