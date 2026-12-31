# NIVEL ARENA DECK SYSTEM — Web / PWA 3.214.0

在线使用：**https://william-dynamix.github.io/nivel-arena-deck-system/**

本仓库保存可直接部署的纯静态 Web / PWA 站点。应用在浏览器端运行，完整规则引擎由 Kotlin 编译为 WebAssembly；无需后端服务。

- 手机、平板与电脑浏览器打开链接即可使用
- 桌面 Chrome / Edge 可安装为 PWA
- 离线使用：进入「设置 → 离线资源 → 下载完整离线资源」
- 静态站包含 `index.html`、`sw.js`、`asset-manifest.json`、压缩资源目录与卡牌/音乐资源
- 源码工程与 Android 版不在此仓库；由维护者另行保存
- 卡图、角色、商标、卡牌文本与音乐的权利属于原权利人；本项目为玩家自制，与官方无从属关系

本地预览：

```powershell
python -m http.server 8779 --bind 127.0.0.1 --directory .
```
