import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import { spawn } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const sampleCsvPath = path.join(repoRoot, 'storage', 'sample_load_data.csv');
const videoDir = path.join(repoRoot, 'docs');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const runCommand = (command, args) => new Promise((resolve, reject) => {
  const process = spawn(command, args, { stdio: 'inherit' });
  process.on('error', reject);
  process.on('close', (code) => {
    if (code === 0) {
      resolve();
      return;
    }
    reject(new Error(`${command} exited with code ${code}`));
  });
});
const smoothScroll = async (page, steps = 6, distance = 350, delay = 250) => {
  for (let i = 0; i < steps; i += 1) {
    await page.mouse.wheel(0, distance);
    await wait(delay);
  }
};

const run = async () => {
  await fs.mkdir(videoDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: videoDir },
  });
  const page = await context.newPage();
  const video = page.video();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await wait(800);

    const fileInput = page.locator('[data-testid="csv-upload-input"]');
    await fileInput.setInputFiles(sampleCsvPath);
    await wait(600);

    const submitButton = page.getByRole('button', { name: 'Run Advanced Analysis' });
    await submitButton.scrollIntoViewIfNeeded();
    await wait(400);
    await submitButton.click();

    await page.locator('[data-testid="analysis-results"]').waitFor({ timeout: 120000 });
    await wait(600);
    await smoothScroll(page, 6, 300, 250);
    await wait(800);
  } finally {
    await context.close();
    if (video) {
      const recordedPath = await video.path();
      const finalVideoPath = path.join(videoDir, 'demo-ui.webm');
      const finalGifPath = path.join(videoDir, 'demo-ui.gif');
      await fs.rename(recordedPath, finalVideoPath);

      try {
        await runCommand('ffmpeg', [
          '-y',
          '-i', finalVideoPath,
          '-vf', 'fps=8,scale=960:-1:flags=lanczos',
          finalGifPath,
        ]);
      } catch (error) {
        console.warn('ffmpeg not available; skipping GIF export.');
      }
    }
    await browser.close();
  }
};

run().catch((error) => {
  console.error('Failed to record demo video:', error);
  process.exitCode = 1;
});
