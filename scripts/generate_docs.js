/**
 * Menjalankan backend + frontend (jika belum jalan), melatih model LSTM,
 * generate prediksi 2026, lalu screenshot semua halaman web (full page)
 * dan menyusunnya jadi satu file Word.
 *
 * Cara pakai:  npm run docs   (dijalankan dari folder root project)
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.resolve(__dirname, '..');
const BACKEND_DIR = path.join(ROOT, 'backend');
const FRONTEND_DIR = path.join(ROOT, 'frontend');
const OUT_DOCX = path.join(ROOT, 'Dokumentasi_Web_SIDO_LSTM.docx');
const SHOTS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'sido-docs-'));

const BACKEND_URL = 'http://localhost:8000';
const FRONTEND_URL = 'http://localhost:5173';

const IS_WIN = process.platform === 'win32';

const PAGES = [
  { path: '/', file: '01_Beranda.png', title: '1. Beranda' },
  { path: '/stock', file: '02_Data_Saham.png', title: '2. Data Saham' },
  { path: '/pipeline', file: '03_Alur_Model.png', title: '3. Alur Model (Pipeline)' },
  { path: '/results', file: '04_Hasil_Prediksi.png', title: '4. Hasil Prediksi' },
  { path: '/forecast', file: '05_Prediksi_2026.png', title: '5. Prediksi 2026' },
  { path: '/theory', file: '06_Teori_LSTM.png', title: '6. Teori LSTM' },
  { path: '/about', file: '07_Tentang.png', title: '7. Tentang' },
];

const TRAIN_CONFIG = {
  time_step: 60,
  train_ratio: 0.8,
  lstm_units: 50,
  dense_units: 25,
  epochs: 50,
  batch_size: 32,
  learning_rate: 0.001,
};

const spawned = [];

function log(msg) {
  console.log(`[docs] ${msg}`);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function urlIsUp(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function waitUntilUp(url, label, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await urlIsUp(url)) {
      log(`${label} siap (${url})`);
      return true;
    }
    await sleep(1500);
  }
  return false;
}

function startProcess(label, cmd, args, cwd) {
  log(`Menyalakan ${label}...`);
  const child = spawn(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', () => {});
  child.stderr.on('data', () => {});
  child.on('error', (err) => {
    console.error(`[docs] Gagal menyalakan ${label}: ${err.message}`);
  });
  spawned.push({ label, child });
  return child;
}

async function ensureBackend() {
  if (await urlIsUp(`${BACKEND_URL}/api/health`)) {
    log('Backend sudah jalan, dipakai langsung.');
    return;
  }
  const pythonCmd = IS_WIN ? 'python' : 'python3';
  startProcess('Backend (FastAPI)', pythonCmd, ['-m', 'uvicorn', 'app.main:app', '--port', '8000'], BACKEND_DIR);
  const ok = await waitUntilUp(`${BACKEND_URL}/api/health`, 'Backend', 120000);
  if (!ok) {
    throw new Error(
      'Backend gagal menyala dalam 2 menit. Pastikan sudah menjalankan "pip install -r requirements.txt" di folder backend/.'
    );
  }
}

async function ensureFrontend() {
  if (await urlIsUp(FRONTEND_URL)) {
    log('Frontend sudah jalan, dipakai langsung.');
    return;
  }
  const npmCmd = IS_WIN ? 'npm.cmd' : 'npm';
  startProcess('Frontend (Vite)', npmCmd, ['run', 'dev'], FRONTEND_DIR);
  const ok = await waitUntilUp(FRONTEND_URL, 'Frontend', 90000);
  if (!ok) {
    throw new Error(
      'Frontend gagal menyala dalam 90 detik. Pastikan sudah menjalankan "npm install" di folder frontend/.'
    );
  }
}

async function trainModel() {
  log('Mengambil data saham & melatih model LSTM (bisa beberapa menit, mohon tunggu)...');
  const tick = setInterval(() => log('...masih melatih model, mohon tunggu...'), 20000);
  try {
    const res = await fetch(`${BACKEND_URL}/api/model/train/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(TRAIN_CONFIG),
      signal: AbortSignal.timeout(15 * 60 * 1000),
    });
    const text = await res.text();
    const events = text
      .split('\n\n')
      .map((block) => block.trim())
      .filter((block) => block.startsWith('data:'))
      .map((block) => {
        try {
          return JSON.parse(block.slice(5).trim());
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    const last = events[events.length - 1];
    if (!last || last.type === 'error') {
      throw new Error(last?.message || 'Training gagal tanpa pesan error yang jelas.');
    }
    if (last.type !== 'done') {
      throw new Error('Training tidak selesai dengan sempurna (tidak ada event "done").');
    }
    log(`Training selesai. RMSE=${last.rmse}, MAPE=${last.mape}%`);
    return true;
  } catch (err) {
    console.error(`[docs] Training gagal: ${err.message}`);
    console.error('[docs] Halaman Hasil Prediksi & Prediksi 2026 mungkin tampil kosong/error di dokumen nanti.');
    return false;
  } finally {
    clearInterval(tick);
  }
}

function pngSize(buf) {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

async function screenshotAllPages() {
  const { chromium } = require('playwright');
  log('Membuka browser headless untuk screenshot...');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const results = [];
  for (const p of PAGES) {
    const outPath = path.join(SHOTS_DIR, p.file);
    let ok = false;
    for (let attempt = 1; attempt <= 2 && !ok; attempt++) {
      try {
        await page.goto(`${FRONTEND_URL}${p.path}`, {
          waitUntil: attempt === 1 ? 'domcontentloaded' : 'load',
          timeout: 30000,
        });
        await page.waitForTimeout(2000);
        await page.screenshot({ path: outPath, fullPage: true });
        ok = true;
        log(`OK  - ${p.title}`);
      } catch (err) {
        log(`Percobaan ${attempt} gagal untuk ${p.title}: ${err.message}`);
        await sleep(1000);
      }
    }
    if (!ok) {
      log(`GAGAL total - ${p.title} (halaman ini akan dilewati di dokumen)`);
    }
    results.push({ ...p, ok, outPath });
  }

  await browser.close();
  return results.filter((r) => r.ok);
}

async function buildDocx(shots) {
  const { Document, Packer, Paragraph, HeadingLevel, ImageRun, AlignmentType, PageBreak } = require('docx');

  if (shots.length === 0) {
    throw new Error('Tidak ada satupun screenshot berhasil diambil — dokumen tidak dibuat.');
  }

  const MAX_W = 600;
  const children = [
    new Paragraph({
      text: 'Dokumentasi Tampilan Web — SIDO LSTM Dashboard',
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      text: 'Prediksi Harga Saham PT Sido Muncul Tbk (SIDO.JK) Menggunakan LSTM',
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({ text: '' }),
  ];

  shots.forEach((p, idx) => {
    const buf = fs.readFileSync(p.outPath);
    const { width, height } = pngSize(buf);
    const dispW = Math.min(MAX_W, width);
    const dispH = Math.round(height * (dispW / width));

    if (idx > 0) children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(new Paragraph({ text: p.title, heading: HeadingLevel.HEADING_1 }));
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({ data: buf, transformation: { width: dispW, height: dispH }, type: 'png' })],
      })
    );
  });

  const doc = new Document({ sections: [{ properties: {}, children }] });
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT_DOCX, buffer);
}

function cleanup() {
  for (const { label, child } of spawned) {
    try {
      log(`Mematikan ${label}...`);
      if (IS_WIN) {
        spawn('taskkill', ['/pid', child.pid, '/f', '/t']);
      } else {
        child.kill('SIGTERM');
      }
    } catch {
      // ignore
    }
  }
  try {
    fs.rmSync(SHOTS_DIR, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

async function main() {
  try {
    await ensureBackend();
    await ensureFrontend();
    await trainModel();
    const shots = await screenshotAllPages();
    await buildDocx(shots);
    log(`SELESAI. Dokumen tersimpan di: ${OUT_DOCX}`);
    if (shots.length < PAGES.length) {
      log(`Catatan: ${PAGES.length - shots.length} dari ${PAGES.length} halaman gagal di-screenshot, dilewati.`);
    }
  } catch (err) {
    console.error(`[docs] GAGAL: ${err.message}`);
    process.exitCode = 1;
  } finally {
    cleanup();
  }
}

main();
