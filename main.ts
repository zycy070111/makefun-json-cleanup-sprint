// JSON Cleanup Sprint
//
// Reads a JSON array of objects from stdin, keeps only the first
// record for each `id`, sorts the survivors by ascending numeric id
// (negatives sort numerically, e.g. -10 before -2), and writes the
// resulting JSON array to stdout.
//
// Every field of a surviving record is preserved exactly, in the
// order it was parsed: records are passed through untouched, never
// rebuilt field by field.
//
// Inputs are guaranteed valid: ids are safe integers, duplicates may
// differ in their other fields, and the array may be empty.
//
// Node.js 22 standard library only. Run directly: `node main.ts`.

import { readFileSync } from "node:fs";

// A record is an object with a numeric id plus any other fields,
// which are carried through untouched.
type EntryRecord = { id: number } & { [key: string]: unknown };

function clean(records: EntryRecord[]): EntryRecord[] {
  // One pass, first record per id wins. A Set of seen ids gives O(1)
  // membership checks, so the whole dedupe is O(n).
  const seen = new Set<number>();
  const survivors: EntryRecord[] = [];
  for (const record of records) {
    if (!seen.has(record.id)) {
      seen.add(record.id);
      survivors.push(record);
    }
  }
  // Numeric comparison (not string order, not subtraction on values
  // that could overflow): safe integers compare exactly with </>.
  survivors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return survivors;
}

// Read all of stdin (fd 0) in one go; empty input means no records.
const input: string = readFileSync(0, "utf-8").trim();
const records: EntryRecord[] = input === "" ? [] : JSON.parse(input);
process.stdout.write(JSON.stringify(clean(records)) + "\n");
