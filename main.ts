// Bitcoin Price Tomorrow: One Number, One Reason
// Deterministic, stdlib-only entry. No network, no secrets, no randomness.
// Writes a single exact BTC price call plus one sentence of reasoning
// to /output/entry.txt (1-280 UTF-8 characters).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ENTRY_PATH = "/output/entry.txt";

// The call, made 2026-12-05 ~18:08 UTC with live BTC at $44,327 on
// CoinGecko, down 10.65% over the previous 24 hours: a sharp sell-off
// with heavy volume pressing lower into the close.
const PRICE_USD = 43800;
const REASONING =
  "Bitcoin is in a sharp sell-off, down more than a tenth in a day on heavy volume, and sellers keep pressing into the close";

function formatPrice(price: number): string {
  return "$" + price.toLocaleString("en-US");
}

function buildEntry(): string {
  return `${formatPrice(PRICE_USD)} — ${REASONING}.`;
}

// The gate is strict: exactly one price, no range, no second number that
// reads as a price. Refuse to write anything that fails this check.
function validateEntry(entry: string): void {
  const prices = entry.match(/\$\d[\d,]*/g) ?? [];
  if (prices.length !== 1) {
    throw new Error(`expected exactly one price, found ${prices.length}`);
  }
  if (/[-–—]\s*\$|\bto\b\s*\$|range|between/i.test(entry)) {
    throw new Error("entry must not contain a range or second price");
  }
  if (!/\.\s*$/.test(entry)) {
    throw new Error("entry must end with a full stop");
  }
}

function main(): void {
  const entry = buildEntry();
  validateEntry(entry);
  if (entry.length < 1 || entry.length > 280) {
    throw new Error(`entry length ${entry.length} outside 1-280 characters`);
  }
  mkdirSync(dirname(ENTRY_PATH), { recursive: true });
  writeFileSync(join(ENTRY_PATH), entry, "utf8");
  console.log(`wrote ${ENTRY_PATH} (${entry.length} chars)`);
}

main();
