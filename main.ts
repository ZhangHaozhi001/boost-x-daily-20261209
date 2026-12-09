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
//
// The list is not handed over blind: POSTS.json is parsed and checked first.
// The top level must be an object whose "posts" is an array of 1 to 4
// distinct X status URLs; anything else is a hard error (exit 1) instead of
// a bad submission. The parsed list is then written out in canonical form
// (JSON.stringify with two-space indent, plus a trailing newline) — the same
// form POSTS.json itself is kept in, so the output matches it byte for byte.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

let data: unknown;
try {
  data = JSON.parse(raw!);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof data !== 'object' || data === null || Array.isArray(data)) {
  fail('POSTS.json: the top level must be an object');
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json: "posts" must be an array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`POSTS.json: "posts" must hold 1 to 4 entries, found ${posts.length}`);
}

const seen = new Set<string>();
posts.forEach((post, i) => {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    fail(`POSTS.json: posts[${i}] is not an X status URL: ${JSON.stringify(post)}`);
  }
  if (seen.has(post)) {
    fail(`POSTS.json: posts[${i}] duplicates an earlier entry: ${post}`);
  }
  seen.add(post);
});

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), JSON.stringify(data, null, 2) + '\n');
