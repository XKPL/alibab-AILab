# OG 图片生成指南

## 当前问题
- 使用 SVG 格式，社交媒体兼容性差
- 使用相对路径，无法被外部平台抓取

## 解决方案

### 1. 生成 PNG 格式图片
使用以下工具将 SVG 转为 PNG（1200×630px）：
- [Figma](https://figma.com) - 设计并导出
- [Canva](https://canva.com) - 模板化设计
- ImageMagick 命令行：
```bash
convert -density 300 -background none og-cover.svg -resize 1200x630 og-cover.png
```

### 2. 设计规范
**尺寸**: 1200×630px (推荐)  
**格式**: PNG/JPG  
**大小**: < 1MB  
**安全区**: 距离边缘 40px  

**视觉元素**:
- 主标题：阿里巴巴 × 上海人工智能实验室
- 副标题：形式化科学竞赛 2025
- 关键词：自动定理证明、科学发现、符号推理
- 视觉元素：渐变背景、几何图形、科技感

### 3. 设计模板建议
```
┌────────────────────────────────────────┐
│  [Logo]                    [阿里 + 实验室 Logo] │
│                                          │
│   阿里巴巴 × 上海人工智能实验室          │
│   形式化科学竞赛 2025                    │
│   FormSci Challenge                      │
│                                          │
│   [几何装饰图形]                         │
│                                          │
│   自动定理证明 · 科学发现 · 符号推理     │
│                                          │
│   2025.01 - 2025.06                      │
└────────────────────────────────────────┘
```

### 4. 配色方案
- 背景：深色渐变 (#0a0b10 → #11131a)
- 主色：#6aa9ff (primary)
- 强调：#9b8cff (accent)
- 文字：#e6e8ef

### 5. 在线设计工具推荐
- **Figma**: https://www.figma.com/
- **Canva**: https://www.canva.com/
- **Adobe Express**: https://www.adobe.com/express/

### 6. 测试工具
- **Facebook Debugger**: https://developers.facebook.com/tools/debug/
- **Twitter Card Validator**: https://cards-dev.twitter.com/validator
- **LinkedIn Post Inspector**: https://www.linkedin.com/post-inspector/

## 临时解决方案
在生成 PNG 前，可以使用占位图：
```html
<meta property="og:image" content="https://example.org/formsci-2025/assets/img/og-cover.png">
```

占位图可以使用：
- Unsplash 高质量科技图片
- 自定义 HTML → Screenshot 工具生成

