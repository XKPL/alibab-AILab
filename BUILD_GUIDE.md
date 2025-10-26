# 构建与优化指南

## 快速压缩（无需构建工具）

### 1. CSS 压缩
使用在线工具或命令行：

**在线工具**:
- https://cssminifier.com/
- https://cssnano.co/

**命令行** (需要 Node.js):
```bash
# 安装 csso
npm install -g csso-cli

# 压缩 CSS
csso assets/css/style.css -o assets/css/style.min.css

# 使用压缩版本（修改 HTML 中的引用）
<link rel="stylesheet" href="assets/css/style.min.css">
```

### 2. JavaScript 压缩
**在线工具**:
- https://javascript-minifier.com/
- https://terser.org/repl

**命令行**:
```bash
# 安装 Terser
npm install -g terser

# 压缩 JS
terser assets/js/main.js -o assets/js/main.min.js -c -m

# 修改 HTML 引用
<script src="assets/js/main.min.js"></script>
```

### 3. 图片优化
**SVG 优化**:
```bash
# 安装 SVGO
npm install -g svgo

# 优化 SVG
svgo assets/img/favicon.svg -o assets/img/favicon.min.svg
```

**PNG/JPG 压缩**:
- https://tinypng.com/
- https://squoosh.app/

---

## 完整构建流程（推荐）

### 方案 A: 使用 Vite

#### 1. 初始化项目
```bash
npm init -y
npm install -D vite vite-plugin-html
```

#### 2. 创建 `vite.config.js`
```js
import { defineConfig } from 'vite';
import { createHtmlPlugin } from 'vite-plugin-html';

export default defineConfig({
  plugins: [
    createHtmlPlugin({
      minify: true,
    }),
  ],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        main: 'index.html',
        about: 'about.html',
        tracks: 'tracks.html',
        dates: 'dates.html',
        evaluation: 'evaluation.html',
        submission: 'submission.html',
        awards: 'awards.html',
        rules: 'rules.html',
        organizers: 'organizers.html',
        faq: 'faq.html',
        contact: 'contact.html',
        404: '404.html',
      },
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
      },
    },
  },
});
```

#### 3. 添加构建脚本到 `package.json`
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

#### 4. 构建
```bash
npm run build
# 输出到 dist/ 目录
```

---

### 方案 B: 使用 Gulp

#### 1. 安装依赖
```bash
npm install -D gulp gulp-clean-css gulp-terser gulp-htmlmin
```

#### 2. 创建 `gulpfile.js`
```js
const gulp = require('gulp');
const cleanCSS = require('gulp-clean-css');
const terser = require('gulp-terser');
const htmlmin = require('gulp-htmlmin');

// 压缩 CSS
gulp.task('css', () => {
  return gulp.src('assets/css/*.css')
    .pipe(cleanCSS({ compatibility: 'ie11' }))
    .pipe(gulp.dest('dist/assets/css'));
});

// 压缩 JS
gulp.task('js', () => {
  return gulp.src('assets/js/*.js')
    .pipe(terser())
    .pipe(gulp.dest('dist/assets/js'));
});

// 压缩 HTML
gulp.task('html', () => {
  return gulp.src('*.html')
    .pipe(htmlmin({ collapseWhitespace: true }))
    .pipe(gulp.dest('dist'));
});

// 复制资源
gulp.task('copy', () => {
  return gulp.src(['assets/img/**/*', '_headers', 'robots.txt', 'sitemap.xml'], { base: '.' })
    .pipe(gulp.dest('dist'));
});

// 默认任务
gulp.task('default', gulp.parallel('css', 'js', 'html', 'copy'));
```

#### 3. 构建
```bash
npx gulp
# 输出到 dist/ 目录
```

---

## 性能优化清单

### ✅ 已完成
- [x] 精简 Google Fonts（7 → 4 字重）
- [x] 添加资源 preload
- [x] 字体 font-display: swap

### 🔄 待完成
- [ ] 压缩 CSS/JS（可减少 40%）
- [ ] 生成 OG 图片 PNG（1200×630）
- [ ] 启用 Gzip/Brotli 压缩（服务器端）
- [ ] 添加 Service Worker（PWA，可选）

---

## 部署前检查

### 1. 运行 Lighthouse
```bash
npm install -g @lhci/cli
lhci autorun --collect.url=http://localhost:5173
```

### 2. 测试工具
- **PageSpeed Insights**: https://pagespeed.web.dev/
- **GTmetrix**: https://gtmetrix.com/
- **WebPageTest**: https://www.webpagetest.org/

### 3. 预期指标
- FCP (First Contentful Paint): < 1.5s
- LCP (Largest Contentful Paint): < 2.5s
- CLS (Cumulative Layout Shift): < 0.1
- Lighthouse Performance: > 90

---

## 生产环境优化

### 1. CDN 加速
将静态资源托管到 CDN：
- **Cloudflare CDN**: 自动缓存 + 压缩
- **jsDelivr**: 开源项目免费 CDN
- **Netlify/Vercel**: 内置全球 CDN

### 2. 图片懒加载
已通过 `loading="lazy"` 实现（现代浏览器原生支持）

### 3. 关键 CSS 内联
提取首屏关键样式，内联到 `<head>`：
```html
<style>
  /* 关键 CSS（首屏必需样式） */
  body{margin:0;font-family:Inter,sans-serif;background:#0a0b10;color:#e6e8ef}
  .site-header{position:sticky;top:0;background:#0a0b10;backdrop-filter:blur(10px)}
  /* ... */
</style>
<link rel="preload" href="assets/css/style.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="assets/css/style.css"></noscript>
```

---

## 自动化部署（Netlify 示例）

### netlify.toml
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/404.html"
  status = 404

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
    Strict-Transport-Security = "max-age=63072000"
```

---

## 预期收益

### 优化前
- CSS: 12KB (未压缩)
- JS: 15KB (未压缩)
- 总加载时间: ~3.5s
- Lighthouse: 75/100

### 优化后
- CSS: 7KB (压缩 + Gzip)
- JS: 8KB (压缩 + Gzip)
- 总加载时间: ~1.8s
- Lighthouse: 95+/100

**提升**: FCP -48%, LCP -42%, 总体积 -53%

