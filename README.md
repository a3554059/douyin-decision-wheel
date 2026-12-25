# 今天吃啥 · 霓虹决策转盘（抖音小站互动内容）

按抖音小站 CLI（`douyin-interact-bridge-cli` v1.3.0 / SDK 3.0.0）竖屏 Canvas 2D 规范构建，零外链、**零自由文本输入**、离线可用、Feed 与详情页双场景拆分。

## 目录结构

- `wheel-app/`：抖音小站互动内容工程根目录（直接对其执行 `check` / `preview` / `pack` / `upload`）
  - `scenes/feed.js`：Feed 推荐流场景（4 大高频预设场景一键切换「今天吃啥 / 今天谁买单 / 周末去哪玩 / 摸鱼还是干活」，纯单击开转 + 毒舌判词 + 自绘按钮调 `dy.enterDetail()`）
  - `scenes/detail.js`：详情页扩展至 6 大场景（新增「情侣约会盲盒」「聚会轻松惩罚」），内置**纯点选筛除选项**（可剔除不想要的预设项，至少保留 2 项）+ `dy.loadArchive` / `dy.saveArchive` 云存档
  - `fonts/NotoSansSC-Subset.ttf` + `OFL.txt`：内置精准中文字体子集
- `cover-wheel.png`：1080×1920 竖版封面（放在工程目录外，不打进主包）

## Muse 侧一键校验与上传步骤

```bash
# 1. 静态校验与转换
douyin-interact-bridge-cli check ./wheel-app --json

# 2. 双 DPR 无头模拟器自检
douyin-interact-bridge-cli preview ./wheel-app --json --no-open --port 0 --selftest-browser auto --dpr both

# 3. 上传草稿（确认首屏截图与标题/封面后再发布）
douyin-interact-bridge-cli upload ./wheel-app --title "今天吃啥命运转盘" --cover ./cover-wheel.png --json

# 4. 确认无误后打开发布页投稿（每个互动内容仅投稿一次，不可覆盖更新）
douyin-interact-bridge-cli publish ./wheel-app --json
```
