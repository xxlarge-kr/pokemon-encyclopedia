/**
 * Generate PWA icons from SVG source using sharp.
 * Run: npx tsx scripts/generate-icons.ts
 */
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

const ICONS_DIR = path.join(process.cwd(), 'public/icons');
const SVG_PATH = path.join(ICONS_DIR, 'icon.svg');

const sizes = [
  { name: 'icon-192x192.png', size: 192 },
  { name: 'icon-512x512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
];

async function main() {
  const svgBuffer = fs.readFileSync(SVG_PATH);

  for (const { name, size } of sizes) {
    const outputPath = path.join(ICONS_DIR, name);
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(outputPath);
    console.log(`Generated ${name} (${size}x${size})`);
  }

  // Also copy apple-touch-icon to public root for Safari
  fs.copyFileSync(
    path.join(ICONS_DIR, 'apple-touch-icon.png'),
    path.join(process.cwd(), 'public/apple-touch-icon.png')
  );
  console.log('Copied apple-touch-icon.png to public/');

  // Create favicon.ico from 32x32
  const faviconPath = path.join(process.cwd(), 'public/favicon.ico');
  await sharp(svgBuffer)
    .resize(32, 32)
    .png()
    .toFile(faviconPath.replace('.ico', '.png'));
  // Copy the 32x32 png as favicon (browsers accept png favicons)
  fs.renameSync(faviconPath.replace('.ico', '.png'), faviconPath);
  console.log('Generated favicon.ico (32x32)');

  console.log('Done!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
