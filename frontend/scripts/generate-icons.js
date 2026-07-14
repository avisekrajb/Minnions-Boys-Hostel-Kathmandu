// scripts/generate-icons.js
// Run: node scripts/generate-icons.js

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const sourceIcon = path.join(__dirname, '../public/logo512.png');

// Create icons directory if not exists
const iconsDir = path.join(__dirname, '../public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
  console.log('📁 Created icons directory');
}

console.log('🔄 Generating PWA icons...');

// Check if source icon exists
if (!fs.existsSync(sourceIcon)) {
  console.error(`❌ Source icon not found: ${sourceIcon}`);
  console.log('📝 Please create a 512x512 PNG file at: public/logo512.png');
  console.log('💡 Open public/create-icon.html in browser to generate one.');
  console.log('💡 Or use any image editor to create a 512x512 icon.');
  process.exit(1);
}

// Generate icons for each size
let generated = 0;
let errors = 0;

sizes.forEach(size => {
  const outputPath = path.join(iconsDir, `icon-${size}x${size}.png`);
  
  sharp(sourceIcon)
    .resize(size, size, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 1 }
    })
    .png()
    .toFile(outputPath)
    .then(() => {
      generated++;
      console.log(`✅ Generated ${size}x${size} icon`);
      if (generated + errors === sizes.length) {
        console.log(`\n✨ Icon generation completed!`);
        console.log(`📁 ${generated} icons saved in: ${iconsDir}`);
      }
    })
    .catch(err => {
      errors++;
      console.error(`❌ Error generating ${size}x${size}:`, err.message);
      if (generated + errors === sizes.length) {
        console.log(`\n⚠️ Completed with ${errors} errors`);
      }
    });
});

console.log('⏳ Processing...');