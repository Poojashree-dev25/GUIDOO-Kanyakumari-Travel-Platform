import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../../client/public/images');
const creditsPath = path.join(outDir, 'credits.json');
const credits = JSON.parse(fs.readFileSync(creditsPath, 'utf-8'));

const UA = 'GuidooKanyakumariApp/1.0 (contact: dev@guidoo.local)';

const FIXES = [
  {
    slug: 'thanumalayan-temple',
    wikiTitles: ['Thanumalayan_Temple', 'Suchindram', 'Sthanumalaya_Temple'],
    commonsFiles: ['File:Suchindram temple tower.jpg', 'File:Thanumalayan Temple Suchindram.jpg', 'File:Suchindram Temple Gopuram.jpg'],
  },
  {
    slug: 'thirparappu-waterfalls',
    wikiTitles: ['Tirparappu_Waterfalls', 'Tirparappu', 'Thirparappu_Falls'],
    commonsFiles: ['File:Thirparappu waterfalls.jpg', 'File:Tirparappu Waterfalls.jpg', 'File:Thirparappu Waterfalls.JPG'],
  },
  {
    slug: 'kanyakumari-beach',
    wikiTitles: ['Cape_Comorin', 'Kanyakumari_district', 'Sunrise_at_Kanyakumari'],
    commonsFiles: ['File:Kanyakumari Beach.jpg', 'File:Sunrise at Kanyakumari.jpg', 'File:Triveni Sangam Kanyakumari.jpg'],
  },
];

async function tryDownload(url, destPath) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 15000) return null;
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function resolveCommonsFile(fileTitle) {
  const url =
    'https://commons.wikimedia.org/w/api.php?' +
    new URLSearchParams({ action: 'query', format: 'json', titles: fileTitle, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '1280' });
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  const json = await res.json();
  const page = Object.values(json?.query?.pages || {})[0];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  return {
    downloadUrl: info.thumburl || info.url,
    sourceUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle.replace(/ /g, '_'))}`,
    title: fileTitle,
    license: (info.extmetadata?.LicenseShortName?.value || 'CC / Wikimedia Commons').replace(/<[^>]*>/g, ''),
  };
}

async function resolveWikiSummary(title) {
  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, {
    headers: { 'User-Agent': UA },
  });
  if (!res.ok) return null;
  const data = await res.json();
  const imgUrl = data?.thumbnail?.source ? data.thumbnail.source.replace(/\/\d+px-/, '/1280px-') : data?.originalimage?.source;
  if (!imgUrl) return null;
  if (imgUrl.includes('Map') || imgUrl.includes('map') || imgUrl.includes('locator') || imgUrl.includes('India_Tamil_Nadu')) return null;
  return {
    downloadUrl: imgUrl,
    sourceUrl: data?.content_urls?.desktop?.page || imgUrl,
    title: `Wikipedia: ${data.title}`,
    license: 'CC / Wikimedia Commons',
  };
}

(async () => {
  for (const fix of FIXES) {
    const destPath = path.join(outDir, `${fix.slug}.jpg`);
    let resolved = null;

    for (const wt of fix.wikiTitles) {
      resolved = await resolveWikiSummary(wt);
      if (resolved) break;
      await new Promise((r) => setTimeout(r, 400));
    }
    if (!resolved) {
      for (const cf of fix.commonsFiles) {
        resolved = await resolveCommonsFile(cf);
        if (resolved) break;
        await new Promise((r) => setTimeout(r, 400));
      }
    }
    if (!resolved) {
      console.warn(`[miss] ${fix.slug}`);
      continue;
    }

    const bytes = await tryDownload(resolved.downloadUrl, destPath);
    if (bytes) {
      credits[fix.slug] = {
        file: `/images/${fix.slug}.jpg`,
        title: resolved.title,
        author: 'Wikimedia Commons Contributor',
        license: resolved.license,
        sourceUrl: resolved.sourceUrl,
      };
      console.log(`[ok] ${fix.slug}.jpg (${Math.round(bytes / 1024)} KB) — ${resolved.title}`);
    } else {
      console.warn(`[fail-dl] ${fix.slug}`);
    }
    await new Promise((r) => setTimeout(r, 600));
  }

  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
  console.log(`Final credits count: ${Object.keys(credits).length}/15`);
})();
