# 纸间 AI

一个用于记录人工智能课程笔记的轻量网站。无需安装依赖，上传到 GitHub 后即可通过 GitHub Pages 发布。

## 已实现

- 新建、编辑、搜索、置顶、复制和删除课程笔记
- 横线纸、方格纸、点阵纸、康奈尔纸和空白纸自由切换
- A4、A5、Letter 页面规格，以及纵向/横向切换
- 四种墨色与正文字号调节
- “学习中 / 待复习 / 已掌握”学习状态
- 浏览器本地自动保存
- 单页导出 Markdown
- 全部笔记 JSON 备份与导入
- 打印或导出 PDF
- 桌面与手机响应式布局
- PWA 离线缓存（通过 HTTPS 发布后生效）

## 本地预览

直接双击 `index.html` 即可使用，不需要构建步骤。

如果希望使用更接近线上环境的本地地址，可在项目目录运行：

```powershell
python -m http.server 8080
```

然后访问 `http://localhost:8080`。

## 发布到 GitHub Pages

### 1. 创建仓库

在 GitHub 新建一个公开仓库，例如 `ai-course-notes`。

### 2. 上传项目

最简单的做法是在仓库页面选择 **Add file → Upload files**，把本项目中的所有文件上传，包括隐藏的 `.github` 文件夹。

也可以使用命令行：

```powershell
git init
git branch -M main
git add .
git commit -m "Create AI course notes website"
git remote add origin https://github.com/你的用户名/ai-course-notes.git
git push -u origin main
```

### 3. 开启 GitHub Pages

1. 打开仓库的 **Settings → Pages**。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
3. 如果页面没有自动开始部署，打开 **Actions → Deploy static site to GitHub Pages → Run workflow**。
4. 部署完成后，网站地址通常为：

```text
https://你的用户名.github.io/ai-course-notes/
```

项目包含 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)，之后每次推送 `main` 分支都会自动重新发布。

## 笔记保存在哪里

GitHub 仓库保存的是网站程序，笔记内容通过浏览器的 `localStorage` 自动保存在当前浏览器中，不会自动提交到公开仓库。这可以避免把私人课堂笔记公开到 GitHub。

因此请注意：

- 更换电脑、浏览器或清理浏览器数据前，先点击左下角 **备份** 下载 JSON 文件。
- 在新设备打开网站后，点击左下角 **导入** 恢复全部笔记。
- 如果以后需要多设备实时同步，应再接入 Supabase、Firebase 或自己的后端；仅靠 GitHub Pages 无法安全地保存私人笔记。

## 常用快捷键

| 快捷键 | 功能 |
| --- | --- |
| `Ctrl + N` | 新建笔记 |
| `Ctrl + S` | 立即保存 |
| `Ctrl + P` | 打印或导出 PDF |
| `/` | 聚焦搜索框 |
| `Esc` | 关闭面板 |

## 自定义

- 页面结构和按钮位于 `index.html`
- 颜色、纸张纹理与响应式样式位于 `styles.css`
- 数据、交互与本地保存逻辑位于 `app.js`

笔记默认保存在键名为 `zhijian-ai-notes.v1` 的浏览器存储中，不要把键名改得过于频繁，否则旧数据将不会自动出现在新版本里。
