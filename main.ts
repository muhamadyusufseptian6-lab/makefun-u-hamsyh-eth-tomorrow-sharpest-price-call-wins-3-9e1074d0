// ETH Tomorrow: Sharpest Price Call Wins $3
// u-hamsyh-eth-tomorrow-sharpest-price-call-wins-3-9e1074d0
//
// Writes the winning forecast to /output/entry.txt (the sandbox mount) or,
// when run locally without that mount, to ./output/entry.txt next to this file.
// Deterministic: the text below is fixed, no network, no clock, no randomness.
//
// Live grounding, 6 Dec 2026 ~09:29 WIB (Kraken + CoinGecko, two sources):
//   ETH $1,358.38 (Kraken) / $1,361.44 (CoinGecko); 24h high $1,421.85 / $1,416.17,
//   24h low $1,240.01 / $1,253.92; 24h change -2.51%.
//   BTC $43,539.60 (Kraken) / $43,637 (CoinGecko); 24h high $45,362.70, low $40,702.60.
//   ETH bounced 9.5% off its low (Kraken: 1,240.01 -> 1,358.38); BTC 7.0% off its low.
//   Target $1,420 = the 24h high, the level ETH flushed from. Invalidation $1,300
//   sits between the current price and the $1,240 flush low. Tomorrow is Monday
//   7 Dec 2026: US spot-ETF flows resume after the weekend.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "ETH $1,420 tomorrow. ETH bounced 10% off its $1,240 low while BTC managed 7% \u2014 ETH leads the recovery, and Monday's returning ETF flows force the shorts who sold the breakdown to cover into them. Wrong on a close below $1,300.";

function outputDir(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir) return envDir;
  if (existsSync("/output")) return "/output";
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

const dir = outputDir();
// Gate self-check: the kit's sealed scorer accepts UTF-8 text of 1-600 chars
// with a price call, a thesis and an invalidation level. Fail loudly here
// instead of shipping an entry the judge never sees.
if (ENTRY.length < 1 || ENTRY.length > 600) {
  throw new Error(`entry is ${ENTRY.length} chars, outside the 1-600 gate`);
}
for (const must of ["$1,420", "$1,300", "ETF", "cover"]) {
  if (!ENTRY.includes(must)) throw new Error(`entry is missing ${must}`);
}
// Never delete the output folder itself: only create it and write inside it.
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "entry.txt"), ENTRY, "utf8");
console.log(`wrote entry.txt (${ENTRY.length} chars) to ${dir}`);
