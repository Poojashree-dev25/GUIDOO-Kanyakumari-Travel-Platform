import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../../client/public/images');
const creditsPath = path.join(outDir, 'credits.json');
const credits = fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, 'utf-8')) : {};

// Exact English Wikipedia articles whose lead photos are authentic Kanyakumari landmarks
const WIKI_ARTICLES = [
  { slug: 'hero-kanyakumari', titles: ['Kanyakumari', 'Kanniyakumari'] },
  { slug: 'kanyakumari-beach', titles: ['Kanyakumari_Beach', 'Kanyakumari'] },
  { slug: 'vivekananda-rock-memorial', titles: ['Vivekananda_Rock_Memorial'] },
  { slug: 'thiruvalluvar-statue', titles: ['Thiruvalluvar_Statue'] },
  { slug: 'thanumalayan-temple', titles: ['Suchindram_Temple'] },
  { slug: 'thirparappu-waterfalls', titles: ['Thirparappu_Falls', 'Thirparappu'] },
  { slug: 'vattakottai-fort', titles: ['Vattakottai_Fort'] },
  { slug: 'sothavilai-beach', titles: ['Sothavilai_Beach', 'Kanyakumari_district'] },
  { slug: 'udayagiri-fort', titles: ['Udayagiri_Fort'] },
  { slug: 'maruthuva-malai', titles: ['Marunthuvazh_Malai', 'Maruthuvamalai'] },
];

const UA = 'GuidooKanyakumariApp/1.0 (contact: dev@guidoo.local)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWikiSummary(title) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  return res.json();
}

async function fetchImageFromCommonsThumb(imgUrl, destPath) {
  // Prefer original or resize cleanly from upload.wikimedia.org
  const res = await fetch(imgUrl, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Image HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 10000) throw new Error(`Too small (${buf.length}b)`);
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

(async () => {
  for (const item of WIKI_ARTICLES) {
    const destPath = path.join(outDir, `${item.slug}.jpg`);
    if (fs.existsSync(destPath) && credits[item.slug]) {
      console.log(`  [cached] ${item.slug}.jpg`);
      continue;
    }

    let done = false;
    for (const title of item.titles) {
      try {
        const data = await fetchWikiSummary(title);
        const imgUrl = data?.originalimage?.source || data?.thumbnail?.source;
        if (!imgUrl) continue;
        // Skip already used image URLs if possible
        const alreadyUsed = Object.values(credits).some((c) => c.sourceUrl === imgUrl);
        if (alreadyUsed && item.titles.length > 1) continue;

        const thumbUrl = data?.thumbnail?.source
          ? data.thumbnail.source.replace(/\/\d+px-/, '/1280px-')
          : imgUrl;

        let bytes;
        try {
          bytes = await fetchImageFromCommonsThumb(thumbUrl, destPath);
        } catch {
          bytes = await fetchImageFromCommonsThumb(imgUrl, destPath);
        }

        credits[item.slug] = {
          file: `/images/${item.slug}.jpg`,
          title: `Wikipedia: ${data.title}`,
          author: 'Wikimedia Commons Contributor (see Wikipedia file page)',
          license: 'CC / Wikimedia Commons',
          sourceUrl: data?.content_urls?.desktop?.page || imgUrl,
        };
        console.log(`  [ok] ${item.slug}.jpg (${Math.round(bytes / 1024)} KB) from ${data.title}`);
        done = true;
        break;
      } catch (e) {
        console.warn(`  [warn] ${item.slug} (${title}): ${e.message}`);
      }
      await sleep(800);
    }
    if (!done) console.warn(`  [miss] ${item.slug}`);
    await sleep(900);
  }

  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
  console.log(`Total photos recorded: ${Object.keys(credits).length}/15`);
})();
