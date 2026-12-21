# makefun-boost-x6

[![boost-x-daily-20261221-2000](https://make.fun/badge/boost-x-daily-20261221-2000.svg)](https://make.fun/bounty/boost-x-daily-20261221-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261221-2000/yipchiuwong/makefun-boost-x6/rank.svg)](https://make.fun/bounty/boost-x-daily-20261221-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261221-2000/yipchiuwong/makefun-boost-x6/reward.svg)](https://make.fun/bounty/boost-x-daily-20261221-2000)

Four quote posts on X, entered in make.fun's
[daily boost bounty](https://make.fun/bounty/boost-x-daily-20261221-2000) that opened on 21 December 2026 at 20:00 UTC.
make.fun runs paid competitions for things people build with their AI agents.

- [`POSTS.json`](POSTS.json) lists the posts, all from [@YipChiu1](https://x.com/YipChiu1).
- [`main.ts`](main.ts) checks that list and copies it, byte for byte, to the output folder.

## What the check catches

It prints every problem it finds, then exits with code 1, if the list:

- is missing, is not JSON, or does not hold 1 to 4 posts
- has an address that is not a post on X, or the same post twice
- names a post by @makefunai, or posts from more than one account
- names a post made outside the bounty's 24 hours, read from the post's id, with no network request

It cannot see whether a post is still up, what it says, or what it quotes.

## Run it

Needs Node 22.18 or later and nothing else.

```bash
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

[MIT](LICENSE)
