// Reads the list of posts this entry hands in, reports everything wrong with it at once,
// and copies it unchanged to the output folder when nothing is.
import * as fs from 'node:fs';
import * as path from 'node:path';

const inputFile = path.resolve(process.env.MAKEFUN_BOT_DIR ?? '/bot', 'POSTS.json');
const outputFile = path.resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'POSTS.json');

const STATUS_LINK = /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/(i\/web|\w{1,15})\/status\/(\d{1,19})(?:[/?#].*)?$/i;

// The bounty's window. A post id carries its creation time in the bits above the lowest 22,
// as milliseconds since X's own epoch, so a post from another round shows without a request.
const OPENS = Date.parse('2026-12-21T20:00:00Z');
const CLOSES = Date.parse('2026-12-22T20:00:00Z');
const X_EPOCH = 1288834974657;
const postedAt = (status: bigint) => Number(status >> 22n) + X_EPOCH;

// account is null for an /i/web/status/ address, which names no account
type Post = { account: string | null; status: bigint };

function readLink(link: unknown): Post | null {
  const found = typeof link === 'string' ? STATUS_LINK.exec(link) : null;
  if (!found) return null;
  const account = found[1].toLowerCase();
  return { account: account === 'i/web' ? null : account, status: BigInt(found[2]) };
}

function findProblems(links: unknown[]): string[] {
  const problems: string[] = [];
  if (links.length === 0 || links.length > 4) problems.push(`expected 1 to 4 posts, found ${links.length}`);

  const parsed = links.map(readLink);
  parsed.forEach((post, n) => {
    const label = `post ${n + 1}`;
    if (!post) return void problems.push(`${label}: not the address of a post on X`);
    if (post.account === 'makefunai') problems.push(`${label}: belongs to @makefunai, not to the entrant`);
    if (parsed.findIndex((other) => other?.status === post.status) < n) problems.push(`${label}: already listed`);
    const time = postedAt(post.status);
    if (time < OPENS || time >= CLOSES) problems.push(`${label}: made ${new Date(time).toISOString()}, outside the window`);
  });

  const accounts = new Set(parsed.flatMap((post) => (post?.account ? [post.account] : [])));
  if (accounts.size > 1) problems.push(`posts come from ${accounts.size} accounts: ${[...accounts].join(', ')}`);
  return problems;
}

function readList(bytes: Buffer): unknown[] {
  const list = JSON.parse(bytes.toString('utf8'))?.posts;
  if (!Array.isArray(list)) throw new Error('no "posts" list in the file');
  return list;
}

try {
  const bytes = fs.readFileSync(inputFile);
  const problems = findProblems(readList(bytes));
  if (problems.length > 0) throw new Error(problems.join('\n'));
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, bytes);
} catch (error) {
  console.error(`${inputFile}\n${(error as Error).message}`);
  process.exitCode = 1;
}
