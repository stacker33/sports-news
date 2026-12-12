// After the collector publishes: is the live site really showing this run's data?
//
// GitHub Pages keys deployments by commit. Once one deployment of a commit failed, later deploys of that commit report "success"
// without publishing (2026-10-11, and 2026-12-12: the site stayed on the 02:00Z data for 8 hours while every run was green).
// Nothing inside the run noticed. So the run now reads the live data/version.json (the file the app itself polls) and compares.
//
// If the site does not show this run's data, the run does NOT fail (its token is read-only on purpose, and a failed run would
// hide the jam from the watchdog, which looks for succeeded runs). It wakes the watchdog (workflow_dispatch, input "expect"),
// whose token can make the unjamming commit at once instead of at the next 15-minute check (src/watchdog.js).
//
// CLI (collect.yml): node src/verifylive.js   env: BASE (site address), REPO, GH_TOKEN. Always exits 0.

import { readFile } from 'node:fs/promises';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// → { ok, live }: ok when the live site's generatedAt is the built one or newer (a later run may already have published)
export async function verifyLive({ base, built, tries = 9, waitMs = 10000, fetchImpl = fetch, sleepImpl = sleep }) {
  let live = 0;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetchImpl(`${base.replace(/\/$/, '')}/data/version.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (res.ok) live = Number((await res.json()).generatedAt) || 0;
    } catch {
      // the site did not answer this time: try again
    }
    if (live >= built) return { ok: true, live };
    if (i < tries - 1) await sleepImpl(waitMs);
  }
  return { ok: false, live };
}

// wake the watchdog and tell it what the collector just published
export async function wakeWatchdog({ repo, token, built, fetchImpl = fetch }) {
  const res = await fetchImpl(`https://api.github.com/repos/${repo}/actions/workflows/watchdog.yml/dispatches`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'sports-radar-collector' },
    body: JSON.stringify({ ref: 'main', inputs: { expect: String(built) } }),
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
}

async function main() {
  const { BASE, REPO, GH_TOKEN } = process.env;
  if (!BASE) return console.log('no BASE: nothing to check');
  const built = Number(JSON.parse(await readFile('public/data/version.json', 'utf8')).generatedAt);
  const { ok, live } = await verifyLive({ base: BASE, built });
  if (ok) return console.log(`live site shows this run's data (${live})`);
  console.log(`::warning::published, but the live site still shows ${live || 'nothing'} and not ${built}: waking the watchdog`);
  if (!GH_TOKEN || !REPO) return console.log('no GH_TOKEN / REPO: cannot wake the watchdog');
  try {
    await wakeWatchdog({ repo: REPO, token: GH_TOKEN, built });
    console.log('watchdog dispatched');
  } catch (e) {
    console.log(`::warning::could not wake the watchdog: ${e.message}`);
  }
}

if (process.argv[1]?.endsWith('verifylive.js')) main().catch((e) => console.log(`::warning::live check failed: ${e.message}`));
