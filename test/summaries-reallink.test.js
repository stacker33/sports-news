// The title and the link a story shows must belong to the same article. realLink (the decoded address of a Google News item) is shown behind
// the story's title and in Telegram, so it may come only from the lead article (story.id), never from another member of the story.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fillSummaries } from '../src/summaries.js';

const item = (id, o = {}) => ({ id, title: 'Some headline ' + id, link: 'https://example.com/' + id, summary: '', lang: 'en', weight: 1, google: false, ...o });
const story = (lead, members) => ({ id: lead.id, title: lead.title, link: lead.link, _members: members });

test('a direct lead keeps its own link: a Google member decoded to another article does not become the story link', async () => {
  const lead = item('lead', { link: 'https://maariv.example/article/1', lang: 'he' });
  const other = item('g1', { link: 'https://news.google.com/rss/articles/CBMi123', google: true });
  const s = story(lead, [lead, other]);
  await fillSummaries([s], { g1: { text: 'A summary of the Greek article about the same match.', url: 'https://sport24.example/gr/article', at: 1 } }, { maxFetch: 0 });
  assert.equal(s.realLink, undefined);
});

test('a Google News lead gets the address decoded from the lead itself', async () => {
  const lead = item('g0', { link: 'https://news.google.com/rss/articles/CBMi000', google: true });
  const other = item('g1', { link: 'https://news.google.com/rss/articles/CBMi111', google: true });
  const s = story(lead, [lead, other]);
  await fillSummaries([s], { g0: { text: 'The lead article summary, long enough to count.', url: 'https://real.example/lead', at: 1 }, g1: { text: 'The other article summary, also long enough.', url: 'https://real.example/other', at: 1 } }, { maxFetch: 0 });
  assert.equal(s.realLink, 'https://real.example/lead');
});

test('a Google News lead with nothing decoded for itself gets no realLink, even when another member was decoded', async () => {
  const lead = item('g0', { link: 'https://news.google.com/rss/articles/CBMi000', google: true });
  const other = item('g1', { link: 'https://news.google.com/rss/articles/CBMi111', google: true });
  const s = story(lead, [lead, other]);
  await fillSummaries([s], { g1: { text: 'The other article summary, long enough to count.', url: 'https://real.example/other', at: 1 } }, { maxFetch: 0 });
  assert.equal(s.realLink, undefined);
  assert.ok(s.sum, 'the other member still supplies the summary text');
});
