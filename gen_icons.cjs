const sharp = require('sharp');
const fs = require('fs');

const svgIcon = `<svg width="128" height="128" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="128" height="128" rx="24" fill="url(#paint0_linear)"/>
  <path d="M96 52H32" stroke="white" stroke-width="12" stroke-linecap="round"/>
  <path d="M52 32L32 52L52 72" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M96 84H56" stroke="white" stroke-width="10" stroke-linecap="round"/>
  <path d="M96 104H40" stroke="white" stroke-width="10" stroke-linecap="round"/>
  <defs>
    <linearGradient id="paint0_linear" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
      <stop stop-color="#4F46E5"/>
      <stop offset="1" stop-color="#7C3AED"/>
    </linearGradient>
  </defs>
</svg>`;

async function generate() {
    const b16 = await sharp(Buffer.from(svgIcon)).resize(16, 16).png().toBuffer();
    const b48 = await sharp(Buffer.from(svgIcon)).resize(48, 48).png().toBuffer();
    const b128 = await sharp(Buffer.from(svgIcon)).resize(128, 128).png().toBuffer();

    console.log('BASE64_16=' + b16.toString('base64'));
    console.log('BASE64_48=' + b48.toString('base64'));
    console.log('BASE64_128=' + b128.toString('base64'));
}

generate().catch(console.error);
