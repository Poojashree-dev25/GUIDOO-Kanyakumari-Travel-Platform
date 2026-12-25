import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../../client/public/images');
fs.mkdirSync(outDir, { recursive: true });

const creditsPath = path.join(outDir, 'credits.json');
const credits = fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, 'utf-8')) : {};
const usedTitles = new Set(Object.values(credits).map((c) => c.title));

const TARGETS = [
  { slug: 'hero-kanyakumari', queries: ['Vivekananda Rock Memorial sunrise', 'Kanyakumari sunrise'] },
  { slug: 'kanyakumari-beach', queries: ['Kanyakumari beach', 'Kanniyakumari beach'] },
  { slug: 'vivekananda-rock-memorial', queries: ['Vivekananda Rock Memorial'] },
  { slug: 'thiruvalluvar-statue', queries: ['Thiruvalluvar Statue'] },
  { slug: 'thanumalayan-temple', queries: ['Suchindram temple', 'Sthanumalaya'] },
  { slug: 'padmanabhapuram-palace', queries: ['Padmanabhapuram Palace'] },
  { slug: 'thirparappu-waterfalls', queries: ['Thirparappu waterfalls', 'Thiruparappu'] },
  { slug: 'mathur-aqueduct', queries: ['Mathur Aqueduct'] },
  { slug: 'vattakottai-fort', queries: ['Vattakottai Fort'] },
  { slug: 'muttom-beach', queries: ['Muttom beach', 'Muttom lighthouse'] },
  { slug: 'sothavilai-beach', queries: ['Sothavilai'] },
  { slug: 'udayagiri-fort', queries: ['Udayagiri Fort'] },
  { slug: 'maruthuva-malai', queries: ['Marunthuvazh Malai', 'Maruthuvamalai'] },
  { slug: 'chitharal-jain-monuments', queries: ['Chitharal Jain'] },
  { slug: 'pechiparai-dam', queries: ['Pechiparai Dam'] },
];

const UA = 'GuidooKanyakumariApp/1.0 (https://github.com/guidoo-kanyakumari; dev@guidoo.local)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stripHtml(str = '') {
  return String(str).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

async function fetchJsonWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) {
      await sleep(3000 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }
  throw new Error('HTTP 429 after retries');
}

async function searchWikimedia(query) {
  const url =
    'https://commons.wikimedia.org/w/api.php?' +
    new URLSearchParams({
      action: 'query',
      format: 'json',
      generator: 'search',
      gsrnamespace: '6',
      gsrlimit: '20',
      gsrsearch: query,
      prop: 'imageinfo',
      iiprop: 'url|size|mime|extmetadata',
      iiurlwidth: '1280',
    });

  const json = await fetchJsonWithRetry(url);
  const pages = Object.values(json?.query?.pages || {});

  return pages
    .map((p) => {
      const info = p.imageinfo?.[0];
      if (!info) return null;
      const mime = info.mime || '';
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) return null;
      const width = info.width || 0;
      const height = info.height || 0;
      if (width < 600 || height < 350) return null;
      if (usedTitles.has(p.title)) return null;
      const lowTitle = p.title.toLowerCase();
      if (/(map|logo|icon|stamp|diagram|coat|flag|painting|drawing|plan|sketch|poster|sign|board|banner|ticket|plaque)/.test(lowTitle)) return null;
      const landscapeBonus = width >= height ? 0 : 1.5;
      return {
        title: p.title,
        downloadUrl: info.thumburl || info.url,
        width,
        height,
        pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
        author: stripHtml(info.extmetadata?.Artist?.value || 'Wikimedia Commons Contributor'),
        license: stripHtml(info.extmetadata?.LicenseShortName?.value || 'CC / Wikimedia Commons'),
        ratioScore: Math.abs(width / height - 1.55) + landscapeBonus,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.ratioScore - b.ratioScore || b.width - a.width);
}

async function downloadFile(url, destPath) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) {
      await sleep(3500 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`Download failed ${res.status}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 15000) throw new Error(`File too small (${buffer.length} bytes)`);
    fs.writeFileSync(destPath, buffer);
    return buffer.length;
  }
  throw new Error('Download HTTP 429 after retries');
}

(async () => {
  console.log(`Fetching missing authentic Wikimedia Commons photos into ${outDir}...`);
  for (const target of TARGETS) {
    const destPath = path.join(outDir, `${target.slug}.jpg`);
    if (fs.existsSync(destPath) && credits[target.slug]) {
      console.log(`  [cached] ${target.slug}.jpg`);
      continue;
    }

    let picked = null;
    for (const q of target.queries) {
      try {
        const candidates = await searchWikimedia(q);
        if (candidates.length > 0) {
          picked = candidates[0];
          break;
        }
      } catch (e) {
        console.warn(`  [warn] query "${q}": ${e.message}`);
      }
      await sleep(1600);
    }

    if (!picked) {
      console.warn(`  [skip] No candidate found for ${target.slug}`);
      continue;
    }

    try {
      const bytes = await downloadFile(picked.downloadUrl, destPath);
      usedTitles.add(picked.title);
      credits[target.slug] = {
        file: `/images/${target.slug}.jpg`,
        title: picked.title,
        author: picked.author,
        license: picked.license,
        sourceUrl: picked.pageUrl,
      };
      console.log(`  [ok] ${target.slug}.jpg (${Math.round(bytes / 1024)} KB) — ${picked.title} [${picked.license}]`);
    } catch (e) {
      console.warn(`  [err] ${target.slug}: ${e.message}`);
    }
    await sleep(1800);
  }

  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
  console.log(`Done! Total verified photos in credits.json: ${Object.keys(credits).length}/${TARGETS.length}.`);
})();
