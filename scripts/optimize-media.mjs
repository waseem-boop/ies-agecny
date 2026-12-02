import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const IMAGES_DIR = path.join(PUBLIC_DIR, "images");
const BACKUP_DIR = path.join(ROOT_DIR, ".media-backup");
const SITE_CONFIG_PATH = path.join(ROOT_DIR, "src", "data", "siteConfig.ts");

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".avi", ".mkv"]);

const MAX_IMAGE_WIDTH = 1920;
const WEBP_QUALITY = 80;
const MAX_VIDEO_WIDTH = 1280;
const WEBM_CRF = "32";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toWebPath(absolutePath) {
  return "/" + path.relative(PUBLIC_DIR, absolutePath).replace(/\\/g, "/");
}

async function collectFiles(dir, allowedExtensions) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const results = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(fullPath, allowedExtensions)));
    } else if (allowedExtensions.has(path.extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

async function moveToBackup(filePath) {
  const rel = path.relative(PUBLIC_DIR, filePath);
  const backupPath = path.join(BACKUP_DIR, rel);
  await fs.mkdir(path.dirname(backupPath), { recursive: true });
  await fs.rename(filePath, backupPath);
}

async function convertImageToWebp(inputPath) {
  const outputPath = inputPath.replace(/\.(png|jpe?g)$/i, ".webp");
  const beforeSize = (await fs.stat(inputPath)).size;

  await sharp(inputPath)
    .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY, effort: 6 })
    .toFile(outputPath);

  const afterSize = (await fs.stat(outputPath)).size;
  const savedPct = (((beforeSize - afterSize) / beforeSize) * 100).toFixed(1);
  console.log(
    `[IMG] ${toWebPath(inputPath)} -> ${toWebPath(outputPath)} | ${formatBytes(beforeSize)} -> ${formatBytes(afterSize)} (-${savedPct}%)`,
  );

  await moveToBackup(inputPath);
  return [toWebPath(inputPath), toWebPath(outputPath)];
}

async function getFfmpegPath() {
  try {
    const mod = await import("ffmpeg-static");
    return mod.default || null;
  } catch {
    return null;
  }
}

async function convertVideoToWebm(inputPath, ffmpegPath) {
  const outputPath = inputPath.replace(/\.(mp4|mov|avi|mkv)$/i, ".webm");
  const beforeSize = (await fs.stat(inputPath)).size;

  await execFileAsync(ffmpegPath, [
    "-y",
    "-i",
    inputPath,
    "-vf",
    `scale='min(${MAX_VIDEO_WIDTH},iw)':-2`,
    "-c:v",
    "libvpx-vp9",
    "-crf",
    WEBM_CRF,
    "-b:v",
    "0",
    "-row-mt",
    "1",
    "-deadline",
    "good",
    "-cpu-used",
    "2",
    "-c:a",
    "libopus",
    "-b:a",
    "96k",
    outputPath,
  ]);

  const afterSize = (await fs.stat(outputPath)).size;
  const savedPct = (((beforeSize - afterSize) / beforeSize) * 100).toFixed(1);
  console.log(
    `[VID] ${toWebPath(inputPath)} -> ${toWebPath(outputPath)} | ${formatBytes(beforeSize)} -> ${formatBytes(afterSize)} (-${savedPct}%)`,
  );

  await moveToBackup(inputPath);
  return [toWebPath(inputPath), toWebPath(outputPath)];
}

async function updateSiteConfigPaths(replacements) {
  if (replacements.size === 0) return;
  let content = await fs.readFile(SITE_CONFIG_PATH, "utf8");
  let updatedCount = 0;

  for (const [oldPath, newPath] of replacements.entries()) {
    if (content.includes(oldPath)) {
      content = content.replaceAll(oldPath, newPath);
      updatedCount++;
    }
  }

  if (updatedCount > 0) {
    await fs.writeFile(SITE_CONFIG_PATH, content, "utf8");
    console.log(`\nUpdated ${updatedCount} media path(s) in src/data/siteConfig.ts`);
  }
}

async function main() {
  const replacements = new Map();

  const images = await collectFiles(IMAGES_DIR, IMAGE_EXTENSIONS);
  console.log(`Found ${images.length} image(s) in public/images...`);
  for (const imgPath of images) {
    const [oldWeb, newWeb] = await convertImageToWebp(imgPath);
    replacements.set(oldWeb, newWeb);
  }

  const videos = await collectFiles(PUBLIC_DIR, VIDEO_EXTENSIONS);
  console.log(`\nFound ${videos.length} video(s) in public...`);
  if (videos.length > 0) {
    const ffmpegPath = await getFfmpegPath();
    if (!ffmpegPath) {
      console.log(
        "[VID] Skipped video conversion (ffmpeg-static is not installed). Install it later or convert 16.mp4 manually.",
      );
    } else {
      for (const vidPath of videos) {
        const [oldWeb, newWeb] = await convertVideoToWebm(vidPath, ffmpegPath);
        replacements.set(oldWeb, newWeb);
      }
    }
  }

  await updateSiteConfigPaths(replacements);
  console.log(`\nDone! Originals backed up safely in: ${path.relative(ROOT_DIR, BACKUP_DIR)}`);
}

main().catch((err) => {
  console.error("Media optimization failed:", err);
  process.exit(1);
});
