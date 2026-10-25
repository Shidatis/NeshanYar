import fs from "fs";
import path from "path";
import * as fontkit from "fontkit";

const fontsDir = path.join(
  process.cwd(),
  "structure/fonts/sketch"
);

const outputFile = path.join(
  process.cwd(),
  "src/modules/dashboard/sketch/constants/SketchFonts.ts"
);

const extensions = new Set([
  ".ttf", ".otf", ".woff", ".woff2"
]);

function getFontFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        return getFontFiles(fullPath);
      }

      return extensions.has(
        path.extname(entry.name).toLowerCase()
      ) ? [fullPath] : [];
    });
}

if (!fs.existsSync(fontsDir)) {
  throw new Error(`Fonts folder not found: ${fontsDir}`);
}

const files = getFontFiles(fontsDir);
const families = new Map();

for (const file of files) {
  try {
    const font = fontkit.openSync(file);
    const familyName = font.familyName?.trim();

    if (!familyName) continue;

    const key = familyName.toLowerCase();

    if (!families.has(key)) {
      families.set(key, {
        id: familyName,
        label: familyName,
      });
    }
  } catch (error) {
    console.warn("Could not read:", file, error.message);
  }
}

const fonts = [...families.values()].sort(
  (a, b) => a.label.localeCompare(b.label, "fa")
);

fs.mkdirSync(path.dirname(outputFile), {
  recursive: true,
});

fs.writeFileSync(
  outputFile,
  `// Auto-generated. Do not edit manually.\n` +
  `export const SKETCH_FONTS = ${JSON.stringify(fonts, null, 2)};\n`,
  "utf8"
);

console.log(`Files found: ${files.length}`);
console.log(`Font families found: ${fonts.length}`);
console.log(`Saved to: ${outputFile}`);
