# Blog Instance (https://radiqalo.github.io)

此博客实例基于 **M3E.Journal** 模板构建，采用「**模板托管区** + **实例专属区**」分离机制。

## 目录所有权约定

日常写作与个性化配置请**只修改以下实例专属路径**：

| 路径 | 用途 | 模板同步是否覆盖 |
| --- | --- | --- |
| `site.config.json` | 站点域名（`site`）与可选子路径（`base`） | 否 |
| `src/user/site.ts` | 站点标题、作者、导航、主题、首页布局、Giscus 等覆盖配置 | 否 |
| `src/user/friends.ts` | 友情链接分组、列表与交换名片配置 | 否 |
| `src/content/blog/` | 博客文章（`.md` / `.mdx`）与文章配图 | 否 |
| `public/user/` | 自定义头像、Favicon、OG 封面或 CNAME 等静态文件 | 否 |

模板引擎、页面组件、样式与构建配置由上游模板托管，请不要直接在此实例中修改模板文件。

## 日常命令

```bash
pnpm install                # 安装依赖
pnpm dev                    # 本地开发预览
pnpm check                  # 类型与 Astro 校验
pnpm build                  # 构建静态站点与 Pagefind 搜索索引
pnpm preview                # 预览构建产物
```

## 从模板更新实例

```bash
pnpm template:status            # 查看当前模板版本与上游最新提交
pnpm template:sync --dry-run    # 预览将被同步的文件变更（不写入磁盘）
pnpm template:sync              # 同步模板更新（不覆盖你的文章与 src/user 配置）
```
