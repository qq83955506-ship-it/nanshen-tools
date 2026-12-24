# 楠神工具站

镜像自 GuYi 工具网（tools.xn--tlq395o.top）并改造：品牌换楠神工具站（by 楠神 → 83955506.xyz），
去掉原站会员/PHP 后端门槛，全部工具浏览器本地运行。

## 工具清单
- JS 混淆 / HTML 混淆（本地 Worker 引擎，含批量、嵌套、域名锁定、VM 保护）
- HTML 转 JS（本地生成 ZIP：index.html 壳 + app.js，原为服务器构建，已本地复刻）
- 免签 WebClip（本地生成 .mobileconfig，原为服务器构建，已本地复刻）
- 图片文字水印（批量、斜向平铺）
- QQ 强制聊天（生成 tencent:// / mqqwpa:// / wpa 链接）
- 实用工具：中文域名转码（Punycode）、二维码生成、域名 Whois（RDAP 公共接口）、ICP 备案查询（第三方 icp.cowmc.net 接口）

## 改造点
- 会员登录/授权接口（./api/user.php）移除：membership.js 改为本地构建实现，无门槛
- 云公告（cloudvariables.pages.dev）改为本地公告文案
- 壁纸视频背景已搬回：原站桌面 87MB / 手机 40MB HEVC 60fps，压缩为站内 H.264 30fps（assets/wallpaper/，含 poster 首帧），桌面/手机与原站一致
- 原站 logo/品牌/SEO 文案全部替换，自制 logo.png
- 水印默认文案 TG：GuYi0u0 → 楠神工具站

## 部署（Cloudflare Pages）
源文件即站点根目录。直传部署：`python3 build_worker.py` 生成 _worker.js（gzip 内嵌全部文件，约 1.1MB），
再经 Cloudflare API 建项目 nanshen-tools 并 POST deployments（multipart: manifest={}、branch=main、_worker.js）。
每次 CF execute 需用户点允许卡。自定义域名未绑（建议 tools.83955506.xyz，需用户批准 DNS）。

原始镜像备份：~/workspace/tools-site-mirror/

工具站由楠神维护，工具均在浏览器本地运行。
