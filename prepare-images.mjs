import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const SOURCE_DIR = path.join(process.cwd(), '_source_assets');
const DEST_DIR = path.join(process.cwd(), 'public', 'sequence');

async function main() {
  if (!fs.existsSync(DEST_DIR)) {
    fs.mkdirSync(DEST_DIR, { recursive: true });
  }

  const allFiles = fs.readdirSync(SOURCE_DIR)
    .filter(file => file.endsWith('.jpg') || file.endsWith('.webp'))
    .sort(); // Sorting zero-padded files matches temporal order

  console.log(`Found ${allFiles.length} source frames.`);

  const targetCount = 120;
  
  if (allFiles.length < targetCount) {
    console.warn(`Only ${allFiles.length} frames found, cannot select ${targetCount}. Using all.`);
  }

  const selectedFrames = [];
  for (let i = 0; i < targetCount; i++) {
    const index = Math.floor(i * allFiles.length / targetCount);
    selectedFrames.push(allFiles[Math.min(index, allFiles.length - 1)]);
  }

  console.log(`Selected ${selectedFrames.length} frames for conversion...`);

  for (let i = 0; i < selectedFrames.length; i++) {
    const file = selectedFrames[i];
    const sourcePath = path.join(SOURCE_DIR, file);
    const destPath = path.join(DEST_DIR, `frame_${i}.webp`);

    await sharp(sourcePath)
      .webp({ quality: 80 })
      .toFile(destPath);
    
    if (i % 20 === 0) {
      console.log(`Processed ${i} / 120...`);
    }
  }

  console.log('Finished converting and downsampling frames to 120 WebP files.');
}

main().catch(err => {
  console.error("Error processing images:", err);
  process.exit(1);
});
