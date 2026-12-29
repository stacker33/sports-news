// What the channel posted, written to a small file right after every post. The radar's memory is saved only at the end of a run:
// a run that stopped after posting used to post the same stories again. The next run reads this file and, when it is newer than
// the memory it started from, goes on from it. The workflow keeps the file (Actions cache) only when a run stops; it is never
// in the published folder.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export function readJournal(path, savedAt = 0) {
  try {
    const j = JSON.parse(readFileSync(path, 'utf8'));
    return Number.isFinite(j.run) && j.run > (savedAt || 0) && j.tg?.sent ? j.tg : null;
  } catch {
    return null; // no file, or cut off while being written: the memory is used as before
  }
}
export function writeJournal(path, run, tg) {
  try {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify({ run, tg }));
  } catch {} // never stops the posting
}
export const clearJournal = (path) => rmSync(path, { force: true });
