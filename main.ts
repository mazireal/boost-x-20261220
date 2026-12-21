// Boost X entry for the 20 December 2026 round (Node 22, standard library only).
// The scored artifacts are the four quote posts listed in POSTS.json; this
// program simply copies that list into the output folder and exits cleanly.
// Local run: MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate the post list before copying it: the entry format is an object
// with a "posts" array holding one to four X status URLs, all distinct.
function validatePosts(raw: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('POSTS.json is not valid JSON');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('POSTS.json must be an object like {"posts": [...]}');
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error('POSTS.json "posts" must be an array of 1 to 4 URLs');
  }
  for (const post of posts) {
    if (typeof post !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
      throw new Error(`POSTS.json entry is not an X status URL: ${String(post)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error('POSTS.json contains duplicate post URLs');
  }
  return posts as string[];
}

let posts: string[];
try {
  posts = validatePosts(readFileSync(join(botDir, 'POSTS.json'), 'utf8'));
} catch (err) {
  console.error(`Invalid POSTS.json in ${botDir}: ${(err as Error).message}`);
  console.error('Expected shape: {"posts": ["https://x.com/<handle>/status/<id>", ...]} with 1-4 distinct URLs.');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${botDir} to ${outputDir}: ${(err as Error).message}`);
  process.exit(1);
}
console.log(`POSTS.json validated (${posts.length} post${posts.length === 1 ? '' : 's'}) and copied to ${outputDir}`);
