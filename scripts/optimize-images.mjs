/**
 * Generates responsive WebP variants for the services carousel.
 *
 * The original exports are camera/stock files 6000-8000px wide (3.7-11.6 MB each).
 * The carousel only ever renders them at ~411 CSS px, so we downscale to
 * 600/900/1200w and bake in the colour grade that used to come from the CSS
 * `filter: saturate(.2) brightness(.88) contrast(1.05)` on `.service-img img`.
 *
 * Usage: npm run optimize:images
 */
import sharp from 'sharp';
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'images/services-carousel';
const OUT = path.join(SRC, 'optimized');
const WIDTHS = [600, 900, 1200];
const QUALITY = 78;

// CSS filter parity: saturate(0.2) -> brightness(0.88) -> contrast(1.05)
const GRADE = {
  saturation: 0.2,
  brightness: 0.88,
  contrast: 1.05,
};
// sharp .linear(a, b) == a * x + b; contrast(c) pivots around mid-grey.
const CONTRAST_OFFSET = 127.5 * (1 - GRADE.contrast);

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

await mkdir(OUT, { recursive: true });

// Only the five assets the page actually references (service-1.webp .. service-5.webp).
// The `service (1).jpg` siblings are unused originals and are ignored.
const files = (await readdir(SRC)).filter((file) =>
  /^service-\d+\.(webp|jpe?g|png)$/i.test(file)
);

if (!files.length) {
  console.error(`No source images found in ${SRC}`);
  process.exit(1);
}

let before = 0;
let after = 0;

for (const file of files) {
  const input = path.join(SRC, file);
  const base = path.parse(file).name;
  const source = sharp(input).rotate(); // honour EXIF orientation if present
  const meta = await source.metadata();
  const sourceBytes = (await stat(input)).size;
  before += sourceBytes;

  console.log(`\n${file} (${meta.width}x${meta.height}, ${kb(sourceBytes)})`);

  for (const width of WIDTHS) {
    const target = path.join(OUT, `${base}-${width}.webp`);
    const info = await sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .modulate({ saturation: GRADE.saturation, brightness: GRADE.brightness })
      .linear(GRADE.contrast, CONTRAST_OFFSET)
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(target);

    const { size } = await stat(target);
    after += size;
    console.log(
      `  ${path.basename(target).padEnd(24)} ${String(info.width).padStart(4)}x${String(
        info.height
      ).padEnd(4)} ${kb(size)}`
    );
  }
}

console.log(
  `\nDone. Source ${kb(before)} -> variants ${kb(after)} (all widths counted).`
);
