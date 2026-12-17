import path from "node:path";
import pngjs from "./native/vendor/pngjs/lib/png.js";

const { PNG } = pngjs;
const BYTES_PER_PIXEL = 4;
const ALLOWED_SCALES = [1, 2, 5];
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function isPng(buffer) {
  return buffer.length >= PNG_SIGNATURE.length && buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE);
}

function copyPixelBlocks(image, scale) {
  const preview = new PNG({ width: image.width * scale, height: image.height * scale });
  const sourceRowBytes = image.width * BYTES_PER_PIXEL;
  const previewRowBytes = preview.width * BYTES_PER_PIXEL;
  const blockRowBytes = scale * BYTES_PER_PIXEL;

  for (let y = 0; y < image.height; y++) {
    const sourceRow = y * sourceRowBytes;
    const firstPreviewRow = y * scale * previewRowBytes;

    for (let x = 0; x < image.width; x++) {
      const sourcePixel = sourceRow + x * BYTES_PER_PIXEL;
      const previewPixel = firstPreviewRow + x * blockRowBytes;
      preview.data.fill(
        image.data.subarray(sourcePixel, sourcePixel + BYTES_PER_PIXEL),
        previewPixel,
        previewPixel + blockRowBytes,
      );
    }

    for (let row = 1; row < scale; row++) {
      preview.data.copy(
        preview.data,
        firstPreviewRow + row * previewRowBytes,
        firstPreviewRow,
        firstPreviewRow + previewRowBytes,
      );
    }
  }

  return preview;
}

async function renderPreview(file, scale, host) {
  if (!ALLOWED_SCALES.includes(scale)) {
    throw new Error(`Scale must be one of ${ALLOWED_SCALES.join(", ")}.`);
  }
  if (host.signal?.aborted) throw new Error("Cancelled.");

  host.progress(`Reading ${file}`);
  const raw = await host.read(file);
  const original = Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength);
  if (!isPng(original)) {
    throw new Error(`Expected a PNG image (${file}). Pixel Preview only supports PNG files.`);
  }

  const image = PNG.sync.read(original);
  if (!image.width || !image.height) {
    throw new Error(`PNG image ${file} has invalid dimensions (${image.width}×${image.height}).`);
  }
  if (host.signal?.aborted) throw new Error("Cancelled.");

  const outWidth = image.width * scale;
  const outHeight = image.height * scale;
  host.progress(`Upscaling ${image.width}×${image.height} → ${outWidth}×${outHeight} (${scale}×)`);
  const preview = scale === 1 ? original : PNG.sync.write(copyPixelBlocks(image, scale));

  const stem = (path.parse(file).name || "image").replace(/[\\/\0]+/g, "-");
  const outputName = `${stem}-preview-${scale}x-${Date.now()}.png`;
  const savedPath = await host.save(outputName, preview);

  return {
    text: `Saved ${scale}× pixel preview (${image.width}×${image.height} → ${outWidth}×${outHeight}): ${outputName}`,
    data: {
      file: savedPath,
      source: file,
      scale,
      sourceWidth: image.width,
      sourceHeight: image.height,
      width: outWidth,
      height: outHeight,
    },
  };
}

export default [
  {
    name: "zoom",
    command: ["zoom"],
    summary: "Upscale a PNG pixel art image by 1×, 2×, or 5× using nearest-neighbor block copy",
    description:
      "Reads a project-relative PNG image, copies each source pixel into a crisp scale×scale block preserving exact RGBA colors and transparency, and saves the preview to project plugin media.",
    risk: "write",
    scope: "project",
    positional: ["file"],
    tool: {
      media: ["image"],
      title: {
        en: "Pixel upscale (5×)",
        "zh-CN": "像素放大预览 (5×)",
      },
    },
    input: {
      type: "object",
      properties: {
        file: {
          type: "string",
          minLength: 1,
          description: "Project-relative path to a PNG pixel art image",
        },
        scale: {
          type: "integer",
          enum: ALLOWED_SCALES,
          default: 5,
          description: "Nearest-neighbor scale factor (1, 2, or 5)",
        },
      },
      required: ["file"],
    },
    examples: [
      { input: { file: "assets/hero.png", scale: 5 }, about: "Upscale a PNG sprite to 5×" },
      { input: { file: "assets/hero.png", scale: 2 }, about: "Upscale a PNG sprite to 2×" },
    ],
    run: (input, host) => renderPreview(input.file, input.scale ?? 5, host),
  },
  {
    name: "zoom_2x",
    command: ["zoom-2x"],
    summary: "Upscale a PNG pixel art image to a crisp 2× preview using nearest-neighbor block copy",
    description:
      "One-click 2× nearest-neighbor pixel upscale file action for Canvas image nodes and the Image viewer toolbar, preserving exact RGBA colors and transparency.",
    risk: "write",
    scope: "project",
    positional: ["file"],
    tool: {
      media: ["image"],
      title: {
        en: "Pixel upscale (2×)",
        "zh-CN": "像素放大预览 (2×)",
      },
    },
    input: {
      type: "object",
      properties: {
        file: {
          type: "string",
          minLength: 1,
          description: "Project-relative path to a PNG pixel art image",
        },
      },
      required: ["file"],
    },
    examples: [
      { input: { file: "assets/hero.png" }, about: "One-click 2× pixel preview" },
    ],
    run: (input, host) => renderPreview(input.file, 2, host),
  },
];
