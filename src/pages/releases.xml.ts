// The release feed: every release of both products, newest first, as RSS 2.0.
import type { APIRoute } from 'astro';
import { releasesOf, componentName } from '../lib/releases';
import { RELEASES_FEED, releasesHref } from '../lib/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const releases = await releasesOf();
  const items = releases.map((r) => {
    const link = url(releasesHref(r.data.component, r.data.version));
    return [
      '    <item>',
      `      <title>${esc(`${componentName(r.data.component)} ${r.data.version}`)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${r.data.date.toUTCString()}</pubDate>`,
      // Readers read a description as HTML, so the notes go in as plain text.
      `      <description>${esc(r.body ?? r.data.title)}</description>`,
      '    </item>',
    ].join('\n');
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>intentional releases</title>',
    `    <link>${url('/releases/')}</link>`,
    '    <description>What changed in each release of intentional and Intentional Release.</description>',
    '    <language>en</language>',
    `    <atom:link href="${url(RELEASES_FEED)}" rel="self" type="application/rss+xml" />`,
    ...(releases.length ? [`    <lastBuildDate>${releases[0].data.date.toUTCString()}</lastBuildDate>`] : []),
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
