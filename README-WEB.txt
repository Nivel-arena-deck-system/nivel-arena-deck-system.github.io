NIVEL ARENA DECK SYSTEM — Web/PWA 3.214.0
=========================================

将本目录的所有内容原样部署到任意静态网站根目录（GitHub Pages、Cloudflare Pages、Netlify、自建 Nginx）。
首次打开需要 HTTP(S) 和网络连接；随后可以安装为 PWA，并在“设置 → 离线资源”下载完整离线资源。

目录中 sw.js 与 asset-manifest.json 由 scripts/package_web.py 生成，请勿单独移动其中的文件。
本机预览：python -m http.server 8779 --bind 127.0.0.1

3.214.0 说明：
- 宽屏会使用桌面专用布局：卡牌图鉴、牌组列表、卡牌详情、选牌弹层与模拟大厅的卡图更大。
- 牌组制造的领袖区使用「更改领袖」「查阅」两个独立小按钮；查阅为只读卡牌详情。

已知说明：
- 网页不能锁定手机方向；横版对战棋盘在宽屏/横屏窗口使用。
- 网页音频受浏览器自动播放限制，首次可能需要手动按播放。
- 卡图、角色名称、卡牌文本与音乐的权利属于原权利人；本工具为玩家自制，与官方无从属关系。
- Noto Sans SC 字体以 SIL Open Font License 1.1 分发，许可文本见 composeResources 目录中的 OFL 文件。
