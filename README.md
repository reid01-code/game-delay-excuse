# game-delay-excuse

A tiny deterministic program that writes one funny excuse for a game studio delaying its biggest game again to /output/entry.txt and prints it.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or later, standard library only. It writes the same bytes on every run.
