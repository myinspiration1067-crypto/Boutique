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
