import gulp from "gulp";
import plumber from "gulp-plumber";
import replace from "gulp-replace";
import svgmin from "gulp-svgmin";
import wrap from "gulp-wrap";
import fs from "fs";
import path from "path";
import { Transform } from "node:stream";

const svg_files_folder = "./svg-icon";
const dest_folder = "../structure/icons/";
const jsx_template = "./icon-template.txt";

let icons_component_list = [];

const toPascalCase = (str) => {
  const cleaned = str.replace(/[^a-zA-Z0-9]+/g, " ");
  return cleaned
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
};

const resolveViewBox = (content) => {
  const viewBoxMatch = content.match(/viewBox\s*=\s*["']([^"']+)["']/i);
  if (viewBoxMatch) {
    return viewBoxMatch[1];
  }

  const svgTagMatch = content.match(/<svg\b[^>]*>/i);
  if (svgTagMatch) {
    const svgTag = svgTagMatch[0];
    const widthMatch = svgTag.match(/\bwidth\s*=\s*["']?(\d+(?:\.\d+)?)/i);
    const heightMatch = svgTag.match(/\bheight\s*=\s*["']?(\d+(?:\.\d+)?)/i);
    if (widthMatch && heightMatch) {
      return `0 0 ${widthMatch[1]} ${heightMatch[1]}`;
    }
  }

  return "0 0 24 24";
};

const extractViewBox = () =>
  new Transform({
    objectMode: true,
    transform(file, _enc, cb) {
      if (file.isBuffer()) {
        const viewBox = resolveViewBox(file.contents.toString());
        file.data = { ...(file.data || {}), viewBox };
      }
      cb(null, file);
    },
  });

gulp.task("icons_components", function () {
  const createdFiles = [];

  return gulp
    .src(svg_files_folder + "/*.svg")
    .pipe(plumber())
    .pipe(extractViewBox())
    .pipe(
      svgmin({
        multipass: true,
        plugins: [
          { name: "cleanupIDs", params: { remove: true, minify: true } },
          "removeDoctype",
          "removeComments",
          "removeTitle",
          "removeDimensions",
          "collapseGroups",
          { name: "cleanupNumericValues", params: { floatPrecision: 4 } },
          { name: "convertColors", params: { names2hex: true, rgb2hex: true } },
          "removeStyleElement",
          "removeEmptyContainers",
          {
            name: "removeAttrs",
            params: {
              attrs: [
                "(filter|stroke|stroke-linecap|stroke-linejoin|stroke-width|transform|style|class|data.*)",
                "svg:(width|height)",
              ],
            },
          },
          "removeUselessDefs",
        ],
      }),
    )
    .pipe(replace(/stroke-width=/g, "strokeWidth="))
    .pipe(replace(/stroke-linecap=/g, "strokeLinecap="))
    .pipe(replace(/stroke-linejoin=/g, "strokeLinejoin="))
    .pipe(replace(/fill-rule=/g, "fillRule="))
    .pipe(replace(/clip-rule=/g, "clipRule="))
    .pipe(replace(/clip-path=/g, "clipPath="))
    .pipe(replace(/<\/?svg(.*?)>/g, ""))
    .pipe(wrap({ src: jsx_template }))
    .pipe(
      new Transform({
        objectMode: true,
        transform(file, _enc, cb) {
          const finalName = toPascalCase(path.basename(file.path, path.extname(file.path)));
          const destPath = path.join(dest_folder, "src", finalName + ".tsx");

          if (fs.existsSync(destPath)) {
            cb();
            return;
          }

          file.basename = finalName + ".tsx";
          icons_component_list.push(finalName);
          createdFiles.push(finalName);
          cb(null, file);
        },
      }),
    )
    .pipe(gulp.dest(dest_folder + "/src"))
    .on("end", () => {
      if (createdFiles.length > 0) {
        console.log("\nCreated files:");
        createdFiles.forEach((file) => console.log(`- ${file}.tsx`));
      } else {
        console.log("\nNo new files were created.");
      }
    });
});

gulp.task("icons_component_main", function (cb) {
  const srcDir = path.join(dest_folder, "src");

  const files = fs
    .readdirSync(srcDir)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => path.basename(file, ".tsx"));

  const content =
    "/* GENERATED FILE */\n\n" +
    files
      .map((item) => `export { default as Icon${item} } from './src/${item}';`)
      .join("\n");

  fs.writeFileSync(path.join(dest_folder, "icons.ts"), content);

  cb();
});

gulp.task("watch-icons", function () {
  gulp.watch(svg_files_folder + "/*.svg", gulp.series("default"));
});

gulp.task("default", gulp.series("icons_components", "icons_component_main"));
