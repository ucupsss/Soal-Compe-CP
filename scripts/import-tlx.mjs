// Mengimpor arsip TLX menjadi file edisi di src/data/editions/ tanpa dependensi tambahan.
//
//   node scripts/import-tlx.mjs            -> ambil langsung dari TLX
//   node scripts/import-tlx.mjs cache.json -> pakai/simpan cache hasil unduhan
//   node scripts/import-tlx.mjs --archive gemastik --years 2024,2025
//   node scripts/import-tlx.mjs --archive gemastik https://tlx.toki.id/problems/gemastik-2025-pemrograman-final
// --name mengatur nama lomba baru; --years menyaring tahun. URL membatasi edisi yang diimpor.
//
// Yang diambil hanya metadata (judul, huruf soal, tautan). Isi soal tidak disalin: soal dibaca
// dan dikerjakan di TLX. Babak Junior dilewati karena soalnya subset dari Senior.
// Tag, kesulitan, dan batas yang sudah diisi manual di file edisi dipertahankan saat impor ulang.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
function option(flag, fallback) {
  const i = args.indexOf(flag);
  if (i === -1) return fallback;
  if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Nilai ${flag} belum diisi`);
  return args.splice(i, 2)[1];
}
const ARCHIVE = option('--archive', 'compfest');
if (!/^[a-z0-9-]+$/.test(ARCHIVE)) throw new Error('Slug arsip tidak valid');
const SERIES = ARCHIVE;
const seriesName = option('--name', ARCHIVE.toUpperCase());
const yearsInput = option('--years', '');
const years = yearsInput ? yearsInput.split(',').map(Number) : [];
if (years.some((year) => !Number.isInteger(year) || year < 1900 || year > 2200)) {
  throw new Error('--years harus berisi tahun, misalnya 2024,2025');
}
const targetSlugs = new Set(args.filter((arg) => arg.startsWith('https://')).map((arg) => {
  const url = new URL(arg);
  const match = url.pathname.match(/^\/problems\/([a-z0-9-]+)\/?$/);
  if (url.hostname !== 'tlx.toki.id' || !match || match[1] === 'problemsets') {
    throw new Error(`Gunakan URL daftar soal satu edisi TLX: ${arg}`);
  }
  return match[1];
}));
const API = 'https://api.tlx.toki.id/v2';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'src', 'data', 'editions');
const remaining = args.filter((arg) => !arg.startsWith('https://'));
if (remaining.length > 1 || remaining.some((arg) => arg.startsWith('--'))) throw new Error('Argumen tidak dikenali');
const cachePath = remaining[0];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

async function download() {
  const sets = [];
  for (let page = 1; ; page++) {
    const { data } = await get(`${API}/problemsets?archiveSlug=${ARCHIVE}&page=${page}`);
    sets.push(...data.page);
    if (sets.length >= data.totalCount || data.page.length === 0) break;
    await sleep(300);
  }
  const out = [];
  for (const set of sets) {
    if (!selected(set)) continue;
    out.push({ set, res: await get(`${API}/problemsets/${set.jid}/problems`) });
    await sleep(300);
  }
  return out;
}

/** "COMPFEST 18" -> { year: 2026, name: "COMPFEST 18" }; "CompFest 2014" -> { year: 2014 }. */
function parseEdition(label) {
  if (ARCHIVE !== 'compfest') {
    const match = label.match(/\b(19\d{2}|20\d{2}|21\d{2})\b/);
    if (!match) throw new Error(`Tahun edisi tidak dikenali: ${label}`);
    return { year: Number(match[1]) };
  }
  const token = label.replace(/compfest/i, '').trim();
  const n = /^x$/i.test(token) ? 10 : Number(token);
  if (!Number.isInteger(n)) throw new Error(`Nama edisi tidak dikenali: ${label}`);
  return n > 1000 ? { year: n } : { year: 2008 + n, name: `COMPFEST ${n}` };
}

function selected(set) {
  if (targetSlugs.size && !targetSlugs.has(set.slug)) return false;
  const [label, round] = set.name.split(' - ').map((s) => s.trim());
  if (!round) throw new Error(`Babak edisi tidak dikenali: ${set.name}`);
  if (ARCHIVE === 'compfest' && /junior/i.test(round)) return false;
  return !years.length || years.includes(parseEdition(label).year);
}

function roundOrder(round) {
  const stage = /final/i.test(round) ? 2 : 0;
  const level = /senior|mahasiswa/i.test(round) ? 1 : 0;
  return stage + level + 1;
}

let data;
if (cachePath && existsSync(cachePath)) {
  data = JSON.parse(readFileSync(cachePath, 'utf8'));
} else {
  data = await download();
  if (cachePath) writeFileSync(cachePath, JSON.stringify(data));
}

mkdirSync(outDir, { recursive: true });
let editionCount = 0;
let problemCount = 0;
const pending = [];
const importedSlugs = new Set();

for (const { set, res } of data) {
  if (!selected(set)) continue;
  const [editionLabel, round] = set.name.split(' - ').map((s) => s.trim());
  const { year, name } = parseEdition(editionLabel);
  const file = join(outDir, `${SERIES}-${year}-${slugify(round)}.json`);
  const previous = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;

  if (!Array.isArray(res.data) || !res.data.length) throw new Error(`Daftar soal kosong: ${set.slug}`);
  const aliases = new Set();
  const problems = res.data.map((p) => {
    const info = res.problemsMap[p.problemJid];
    const title = info?.titlesByLanguage?.id ?? info?.titlesByLanguage?.[info.defaultLanguage];
    if (!/^[a-z0-9-]+$/i.test(p.alias) || !title || aliases.has(p.alias.toLowerCase())) {
      throw new Error(`Metadata soal tidak valid: ${set.slug} / ${p.alias}`);
    }
    aliases.add(p.alias.toLowerCase());
    const old = previous?.problems.find((q) => q.code === p.alias) ?? {};
    problemCount++;
    return {
      ...old,
      code: p.alias,
      title,
      tags: old.tags ?? [],
      links: { ...old.links, tlx: `https://tlx.toki.id/problems/${set.slug}/${p.alias}` },
    };
  });

  const edition = {
    ...previous,
    series: SERIES,
    year,
    ...(name ? { name } : {}),
    round,
    roundOrder: roundOrder(round),
    ...(previous?.tagsVerified !== undefined ? { tagsVerified: previous.tagsVerified } : {}),
    problems,
  };
  if (pending.some((item) => item.file === file)) throw new Error(`Edisi duplikat: ${file}`);
  pending.push({ file, edition });
  importedSlugs.add(set.slug);
  editionCount++;
}

const missing = [...targetSlugs].filter((slug) => !importedSlugs.has(slug));
if (missing.length) throw new Error(`Edisi tidak ditemukan: ${missing.join(', ')}`);
if (!pending.length) throw new Error('Tidak ada edisi yang cocok; data arsip tidak diubah.');
const seriesFile = join(root, 'src', 'data', 'series.json');
const seriesList = JSON.parse(readFileSync(seriesFile, 'utf8'));
if (!seriesList.some((s) => s.slug === SERIES)) seriesList.push({ slug: SERIES, name: seriesName });
// Semua unduhan dan validasi selesai sebelum menulis data arsip.
for (const { file, edition } of pending) writeFileSync(file, JSON.stringify(edition, null, 2) + '\n');
writeFileSync(seriesFile, JSON.stringify(seriesList, null, 2) + '\n');
console.log(`${editionCount} edisi, ${problemCount} soal.`);
