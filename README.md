# 像素预览 / Pixel Preview

按 1×、2× 或 5× 对 PNG 像素图进行无损邻近像素放大预览，完整保留原始像素颜色与透明度。

Upscale PNG pixel art by 1×, 2×, or 5× using exact nearest-neighbor block copy, preserving RGBA pixel colors and transparency.

An [OhMyGame](https://github.com/WhiteTowerAI/ohmygame) v3 plugin (`muxi0930/pixel-preview`, requires OhMyGame `0.0.0-beta.6` or newer).

## Install / 安装

```bash
omg plugin add muxi0930/pixel-preview
```

Or install from **Plugins › Discover** in OhMyGame.

## Usage / 使用方式

### Canvas & Image viewer / 画布与图片查看器

Both entries are registered as OhMyGame v3 image file tools (`tool: { media: ["image"] }`):

- **Canvas node context menu**: right-click any PNG image node on Canvas and choose **像素放大预览 (5×)** / **Pixel upscale (5×)** or **像素放大预览 (2×)** / **Pixel upscale (2×)**. The upscaled PNG is saved to project media and placed directly beside the source node.
- **Image viewer bottom toolbar**: open any PNG image in the Image viewer and click **Pixel upscale (5×)** or **Pixel upscale (2×)** in the bottom action bar.

### CLI / 命令行

```bash
# Default 5× upscale / 默认 5× 放大
omg pixel-preview zoom assets/hero.png

# Custom scale (1, 2, or 5) / 指定倍率（1、2 或 5）
omg pixel-preview zoom assets/hero.png --scale 5
omg pixel-preview zoom assets/hero.png --scale 2
omg pixel-preview zoom assets/hero.png --scale 1

# Convenience 2× command / 快捷 2× 命令
omg pixel-preview zoom-2x assets/hero.png
```

## Develop / 开发与校验

```bash
# Validate manifest, entries, and examples / 校验插件清单、入口与示例
omg plugin check .

# Link locally with live reload / 本地热重载调试
omg plugin dev . --yes
```

## Publish / 发布

1. Bump `version` in `omg-plugin.json`.
2. Run `omg plugin check .` to confirm there are no issues.
3. Run `omg plugin publish .` (requires `omg github login`), or create a GitHub Release `v<version>` with `pixel-preview-<version>.tar.gz` (or no `.zip` asset, so OhMyGame's v3 Discover index picks up the source tarball within 30 minutes).

Released under the [MIT License](LICENSE).
