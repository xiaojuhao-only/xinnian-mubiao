# 新年目标

在线使用：https://xiaojuhao-only.github.io/xinnian-mubiao/

手机网页版的个人目标管理应用。没有服务器、没有构建步骤，数据存在浏览器本地（localStorage）。

- `index.html` 入口；`style.css` 样式
- `logic.js` 日期、排期、动量、进度、数据校验（不碰界面）
- `art.js` 图标、夜景、吉祥物和植物；`data.js` 类别、目标点子、流程模板
- `app.js` 页面和交互；`sw.js` 离线缓存（仅 HTTPS 下生效）
- `test/` 逻辑测试（`node test/logic.test.js`），以及浏览器里用的示例数据和流程测试
