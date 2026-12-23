# JSONL Object Filter (Node 22)

[![make.fun competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![make.fun rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/jinan86/jsonl-object-filter-dec24/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![make.fun reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/jinan86/jsonl-object-filter-dec24/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

A Node 22 program that filters a JSON Lines file, keeping only the lines
that are JSON objects.

## How it works

`main.ts` reads the single `*.in` file from the input directory
(`MAKEFUN_INPUT_DIR`, falling back to `/input`) and writes the matching
`<id>.out` file to the output directory (`MAKEFUN_OUTPUT_DIR`, falling
back to `/output`).

The input is handled as raw bytes and split into lines at LF bytes
(0x0A) only, so a CR stays part of its line, a final line without an LF
still counts, and a trailing LF does not create an extra empty line.
For each line, a quick scan skips leading JSON white space (space, tab,
CR) and drops the line unless the first remaining byte is `{`. Lines
that pass that gate are decoded as UTF-8 and checked with `JSON.parse`,
which implements the RFC 8259 grammar exactly; the line is kept only
when the parsed value is a plain object (not `null`, not an array).

Kept lines are copied from the original buffer byte for byte — never
reformatted, reordered or re-escaped — each followed by a single LF.
Arrays, strings, numbers, booleans, `null`, malformed JSON and blank
lines are dropped without a trace. The output file is always written,
even when it ends up empty. Standard library only, no network,
deterministic.

## License

MIT — see [LICENSE](LICENSE).
