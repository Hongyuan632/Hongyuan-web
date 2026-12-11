# 傅虹渊 — 个人网站

纯 HTML + CSS + JavaScript 实现的单页个人网站（复旦大学保险硕士，风险建模 / 数据分析 / AI 辅助开发）。
内容按简历整理，整站为中文，无框架、无构建步骤、无外部依赖。

视觉方向：深色幻灯片式（16:9 全屏翻页），粒子网络背景、青紫粉渐变文字、玻璃质感卡片、
等宽字体小标题。桌面端用 ← → / 滑动翻页，M 打开目录，F 全屏；手机或竖屏自动改为纵向滚动。

## 目录结构

```
.
├── index.html              # 页面结构：封面 / 路线图 / 教育经历 / 项目经历×3 / 技能 / 联系 / 结尾
├── css/
│   └── deck.css            # 全部样式：设计变量、幻灯片布局、卡片、窄屏纵向模式
├── js/
│   └── deck.js             # 交互：翻页、目录、进度条、粒子背景、时钟、复制邮箱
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

- **幻灯片模式**：1920×1080 舞台按窗口等比缩放；键盘 ← → / 空格、触屏滑动、底部按钮翻页；URL 带 `#页面id`，可直接分享某一页。
- **目录与进度**：M 键或左下角按钮打开目录；顶部渐变进度条；右下角页码。
- **入场动画**：每页元素（`.r`）逐个淡入；支持 `prefers-reduced-motion`。
- **粒子网络背景**：canvas 绘制，减少动效时静止。
- **窄屏 / 竖屏**：自动切换为普通纵向滚动布局。
- **其他**：UTC+8 时钟、邮箱一键复制、违约率条形图。

## 换成你自己的内容

1. **文案**：直接编辑 `index.html` 中对应章节的文字。
2. **配色**：修改 `css/style.css` 顶部 `:root` 中的设计变量（`--black`、`--white`、`--muted`、`--signal` 等）。
3. **图片**：把 `assets/img/` 下的 SVG 换成同名图片，或修改 `index.html` 里的 `src`。
   现有 SVG 的画布尺寸：背景类 1920×1200，图表类 1600×1000，面板类 1600×1200。
4. **联系方式**：当前邮箱 `26210680319@m.fudan.edu.cn`、电话 `19993888006`。
   若要换邮箱，在 `index.html` 里全局替换即可（联系页的 mailto、显示文字和 data-copy）。

## 配图

`assets/img/` 下的 SVG 目前只用了 favicon，其余保留备用。
