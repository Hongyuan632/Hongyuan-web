# 傅虹渊 — 个人网站

纯 HTML + CSS + JavaScript 实现的单页个人网站（Actuarial Science & Data Analytics 方向）。
整站为英文，无框架、无构建步骤、无外部依赖。

视觉方向：极简、冷峻、工业科技感与未来主义；黑白灰高对比、大字号无衬线字体、
大量留白与全屏视觉图片。

## 目录结构

```
.
├── index.html              # 页面结构：Hero / About / Research / Projects / Skills & Tools / Contact
├── css/
│   └── style.css           # 全部样式：设计变量、布局、动画、响应式
├── js/
│   └── main.js             # 交互：淡入动画、视差、导航、表单
└── assets/
    └── img/                # 全部为 SVG 图表（可直接替换为真实截图）
        ├── favicon.svg           # 站点图标：密度曲线标记
        ├── hero-field.svg        # Hero / 联系区背景：数据场与趋势曲线
        ├── correlation-field.svg # 研究方向背景：相关性矩阵
        ├── distribution-tail.svg # 分布与尾部风险
        ├── regression-scatter.svg# 散点与回归拟合
        ├── time-series.svg       # 时间序列与预测区间
        ├── tree-model.svg        # 决策树 / 集成模型
        ├── data-pipeline.svg     # 可复现分析流程
        ├── loss-distribution.svg # 损失分布拟合
        ├── calibration-curve.svg # 概率校准曲线
        ├── dashboard-panel.svg   # 仪表盘面板
        └── report-figure.svg     # 报告页面示意
```

## 本地运行

方式一：直接双击 `index.html` 打开即可（所有资源都是相对路径，无外部依赖）。

方式二（推荐，行为与线上一致）：在本目录启动一个静态服务器。

```bash
# Python 3
python -m http.server 8080

# 或 Node.js
npx serve .
```

然后访问 http://localhost:8080

## 已实现的效果

- **响应式布局**：桌面 / 平板 / 手机三档断点，手机端为全屏抽屉导航。
- **平滑滚动**：锚点跳转自动补偿固定导航栏高度。
- **淡入动画**：基于 `IntersectionObserver` 的滚动入场，支持逐项延迟（`--delay`）。
- **视差效果**：`data-parallax="0.16"` 控制强度，`data-parallax-scale` 控制缩放，由 `requestAnimationFrame` 节流。
- **Hover 交互**：按钮扫描填充、项目卡片图片缩放与指针光晕、研究方向行的光标跟随预览图、标题下划线展开。
- **其他**：顶部滚动进度条、当前章节导航高亮、数字滚动统计、Hero 短语轮播、跑马灯、UTC+8 时钟、邮箱一键复制、无后端联系表单（生成 `mailto:`）。
- **无障碍与体验**：完整支持 `prefers-reduced-motion`、键盘焦点样式、跳转链接、语义化标签。

## 换成你自己的内容

1. **文案**：直接编辑 `index.html` 中对应章节的文字。
2. **配色**：修改 `css/style.css` 顶部 `:root` 中的设计变量（`--black`、`--white`、`--muted`、`--signal` 等）。
3. **图片**：把 `assets/img/` 下的 SVG 换成同名图片，或修改 `index.html` 里的 `src`。
   现有 SVG 的画布尺寸：背景类 1920×1200，图表类 1600×1000，面板类 1600×1200。
4. **联系方式**：当前邮箱 `26210680319@m.fudan.edu.cn`、电话 `19993888006`。
   若要换邮箱，需同步 `index.html` 3 处（mailto / 显示文字 / data-copy）与 `js/main.js` 1 处（表单收件人）。

## 待替换的占位内容

页面中所有需要你本人信息的地方都标了 `TODO` 注释或占位文字，逐项替换即可：

- 项目卡：P-01 / P-02 已是真实项目；如要补年份、角色或评估指标，改 `project__meta` 的三个 `span` 与 `project__text`
- 外链：联系区当前只有 Phone / Email / Based in，如要加 LinkedIn、GitHub、Kaggle，按同一行格式追加 `<li class="channel">`
- 关于我的 4 个数字：4 Research directions / 5 Skill modules / 3 Core languages / 2026 Open to internships
- 配图：均为通用图表示意（无个人数据），可换成自己的图表或截图；`loss-distribution.svg` 目前未被引用，可留作备用
