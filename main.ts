// Entry program for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261209-2000). The entry itself is the four quote posts on X
// listed in POSTS.json at this repository's root; this program only hands that
// list to the grader. Node 22, standard library only: no network, no wall
// clock, no files outside the repository, so repeated runs write the same bytes.
//
// The grader runs it with /bot as the repository root and /output as the
// output directory. Outside the grader, MAKEFUN_BOT_DIR and
// MAKEFUN_OUTPUT_DIR stand in for those two paths:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
