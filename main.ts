// JSONL object filter.
//
// Reads the single *.in file from the input directory and writes, to the
// matching *.out file in the output directory, exactly those lines that
// parse (per RFC 8259) as one JSON value whose top level is an object.
// Passing lines are copied byte for byte, each followed by one LF.
//
// Line boundaries are LF bytes (0x0A) and nothing else: a CR is an
// ordinary byte of its line, and a final line with no LF still counts,
// while a file that ends with an LF has no extra line after it.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const CR = 0x0d;
const TAB = 0x09;
const SPACE = 0x20;
const OPEN_BRACE = 0x7b; // '{'

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The grader places exactly one input file, named <id>.in. Sorting the
// directory listing first keeps the choice deterministic even if a stray
// second .in file were ever present.
const inputName = readdirSync(inputDir)
  .sort()
  .find((name) => name.endsWith(".in"));
if (inputName === undefined) {
  throw new Error(`no .in file found in ${inputDir}`);
}
const id = inputName.slice(0, -".in".length);

const data = readFileSync(join(inputDir, inputName));

const newline = Buffer.from([LF]);
const kept: Buffer[] = [];

// Walk the buffer line by line, splitting only at LF bytes. Working on
// the raw bytes (rather than a decoded string) keeps multi-byte UTF-8
// sequences intact and lets passing lines be copied exactly as read.
let start = 0;
while (start < data.length) {
  const lfIndex = data.indexOf(LF, start);
  const lineEnd = lfIndex === -1 ? data.length : lfIndex;

  // Cheap gate before parsing: after any JSON white space that can occur
  // inside a line (space, tab, CR), an object must begin with '{'. Every
  // other line -- blank, an array, a string, a number, a literal, or junk
  // such as a no-break space -- is dropped without a parse attempt.
  let i = start;
  while (i < lineEnd && (data[i] === SPACE || data[i] === TAB || data[i] === CR)) {
    i++;
  }

  if (i < lineEnd && data[i] === OPEN_BRACE) {
    // JSON.parse accepts exactly the RFC 8259 grammar: it rejects raw
    // control characters and unknown escapes in strings, numbers with a
    // leading zero or a bare '.', trailing commas, a second value after
    // the first, and any non-JSON white space, while accepting huge
    // numbers, duplicate keys, "__proto__" keys and lone-surrogate
    // escapes. The input is guaranteed valid UTF-8, so decoding this one
    // line for the parse cannot lose information; the bytes written out
    // still come from the original buffer, never from the parsed value.
    let value: unknown;
    let parsed = true;
    try {
      value = JSON.parse(data.toString("utf8", start, lineEnd));
    } catch {
      parsed = false;
    }
    if (
      parsed &&
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    ) {
      kept.push(data.subarray(start, lineEnd), newline);
    }
  }

  if (lfIndex === -1) break;
  start = lfIndex + 1;
}

// The output file is written unconditionally: when nothing passes (an
// empty input included) the correct answer is an empty file.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, `${id}.out`), Buffer.concat(kept));
