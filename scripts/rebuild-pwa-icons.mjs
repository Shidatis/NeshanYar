import sharp from "sharp";
import path from "path";

const SRC = path.join("resources/icon.png");
const OUT = "public/images/favicon_io";
const PUBLIC_ICONS = "public/icons";
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

async function logoOnCanvas(size, logoScale, { round = false } = {}) {
  const logoSize = Math.round(size * logoScale);
  const { data, info } = await sharp(SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    if (data[i] + data[i + 1] + data[i + 2] < 40) data[i + 3] = 0;
  }

  const transparentLogo = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .resize(logoSize, logoSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  let img = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: WHITE,
    },
  }).composite([{ input: transparentLogo, gravity: "centre" }]);

  if (round) {
    const r = Math.round(size * 0.22);
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
        <rect width="${size}" height="${size}" rx="${r}" ry="${r}" fill="#fff"/>
      </svg>`,
    );
    img = sharp(await img.png().toBuffer()).composite([
      { input: mask, blend: "dest-in" },
    ]);
  }

  return img.png();
}

async function write(size, logoScale, outPath, round) {
  await (await logoOnCanvas(size, logoScale, { round })).toFile(outPath);
  console.log("wrote", outPath, round ? "(rounded)" : "(square/maskable)");
}

await write(192, 0.58, path.join(OUT, "web-app-manifest-192x192.png"), false);
await write(512, 0.58, path.join(OUT, "web-app-manifest-512x512.png"), false);
await write(512, 0.58, path.join(PUBLIC_ICONS, "icon-512-maskable.png"), false);

await write(192, 0.78, path.join(OUT, "android-chrome-192x192.png"), true);
await write(512, 0.78, path.join(OUT, "android-chrome-512x512.png"), true);
await write(192, 0.78, path.join(PUBLIC_ICONS, "icon-192.png"), true);
await write(512, 0.78, path.join(PUBLIC_ICONS, "icon-512.png"), true);
await write(180, 0.78, path.join(OUT, "apple-touch-icon.png"), true);
await write(180, 0.78, "app/apple-touch-icon.png", true);
await write(180, 0.78, "app/apple-icon.png", true);

console.log("done");
