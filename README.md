# 江老师用 AI · jiangjf.com

个人品牌官网（个人主页 + 精选作品集），部署目标：**Cloudflare Pages**，绑定域名 **jiangjf.com**。

- 纯静态、零构建依赖：`index.html` + `styles.css` + `main.js` + `assets/`
- 视觉遵循 lab-skin v2.2「水彩天青晴光」：纯白画布 + 右上角极轻天青光晕 + 纯白浮卡 + 水彩钴蓝单主色 `#1d4ed8` + 亲和圆体 + 4 档整数字号（24 / 16 / 14 / 12）+ 零 Emoji
- 结构：居中单栏 `max-width: 880px` + 毛玻璃吸顶锚点导航（作品 / 观点 / 关于），兼容桌面 1440px 与手机 390px

## 目录

```
index.html                 单页站点（5 段：顶栏 / Hero / 精选作品 / 核心观点与最近发布 / 关于我 & 全平台入口 + 页脚）
styles.css                 设计令牌与全部样式（对齐 lab-skin v2.2）
main.js                    少量原生 JS：顶栏滚动状态、锚点高亮、进入视口浮现
favicon.ico                根路径回退站标（16/32/48 多尺寸 ICO，冰瓷蓝量子小精灵）
favicon.svg                旧版兼容站标（内嵌冰瓷蓝量子小精灵裁切派生图，非重画）
assets/
  avatar-circle.jpg        水彩头像（320×320，28KB，源：marketing/brand/assets/avatar-circle.jpg）
  apple-touch-icon.png     iOS 主屏图标（180×180，水彩头像，保持不变）
  icons/quantum-spirit-ice-ceramic-blue-v1/
                           页面标签图标（原图裁紧留白派生，版本化路径绕过旧缓存）
    favicon-16x16.png      16×16 PNG
    favicon-32x32.png      32×32 PNG
    favicon-48x48.png      48×48 PNG
    favicon.ico            16/32/48 多尺寸 ICO
                           原图：/Users/jaff/marketing/brand/assets/quantum-spirit-ice-ceramic-blue-v1.png
  og-cover.jpg             Open Graph 分享图（1200×630）
  works/                   三个项目的真实页面截图（1200×750 webp）
robots.txt / sitemap.xml   SEO
_headers                   Cloudflare Pages 响应头（安全头 + 静态资源缓存）
```

## 本地预览

```bash
# 方式一：直接双击 index.html（file:// 即可运行，零外链依赖）
open index.html

# 方式二：起本地静态服务
python3 -m http.server 8787
# 打开 http://127.0.0.1:8787/
```

## 部署到 Cloudflare Pages

站点是纯静态目录，**无需构建命令**，输出目录就是仓库根目录（`.`）。
GitHub 仓库已建好并推送：`https://github.com/jiangjinfeng/jiangjf-site`（`main`）。域名 `jiangjf.com` 已注册在 Cloudflare 且 DNS 托管在 Cloudflare。
本机 `wrangler` 尚未登录（`whoami` 返回 not authenticated），部署前需先完成 Cloudflare 授权。

### 方式 A：Cloudflare 控制台连接 GitHub（推荐，推送即自动部署）

1. 登录 Cloudflare 控制台 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → 选择 `jiangjinfeng/jiangjf-site`。
2. 构建配置：Framework preset 选 `None`，Build command 留空，Build output directory 填 `.`。
3. 部署成功后进入项目 → **Custom domains** → 添加 `jiangjf.com`（以及 `www.jiangjf.com` 按需）。域名 DNS 在同一 Cloudflare 账号下，会自动建好 CNAME / 完成验证。
4. 在 **SSL/TLS** 确认模式为 Full，开启 Always Use HTTPS。

### 方式 B：本机 Wrangler 直传（不需要接 GitHub）

```bash
# 首次登录（会打开浏览器授权 Cloudflare；也可改用 CLOUDFLARE_API_TOKEN 环境变量）
npx -y wrangler@latest login
npx -y wrangler@latest whoami

# 首次建项目
npx -y wrangler@latest pages project create jiangjf-site --production-branch main

# 部署到生产环境（输出目录为当前目录）
npx -y wrangler@latest pages deploy . --project-name jiangjf-site --branch main

# 自定义域名：到 Cloudflare 控制台 → Workers & Pages → jiangjf-site → Custom domains 添加 jiangjf.com
# （wrangler 4 没有 pages domain 子命令，绑域名走控制台）
```

## 内容数据源（只读引用）

- 品牌定位与金句：`/Users/jaff/marketing/brand/identity.md`
- 视觉规范：`/Users/jaff/marketing/brand/design-system.md`、`lab-skin` v2.2
- 项目台账：`/Users/jaff/marketing/projects/index.md`
- 已发布内容：`/Users/jaff/marketing/content/published.md`

## 已核实链接 / 待补链接

| 项 | 地址 | 状态 |
| :--- | :--- | :--- |
| GitHub 极简版 线上站 | https://github-minimal-a6mb.zai.site/ | 已核实 200 |
| GitHub 极简版 仓库 | https://github.com/jiangjinfeng/github-minimal | 已核实公开仓库 |
| 我的 YouTube 首页 线上站 | — | 待补（本机 `/Users/jaff/playground/newyoutube`，未部署） |
| 课堂教学游戏工坊 游戏地图 | https://kids-math-track-d2ku.zai.site/ | 已核实 200（自动进入 `content/_maps/index.html`） |
| 小红书 / 视频号 主页 | — | 待补（`channels.md` 暂未登记主页链接） |
| 抖音 / B站 | 现链到已核实的最新一期视频 | 主页链接待补 |
