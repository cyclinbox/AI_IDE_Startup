# AI IDE 到远程 Linux 试学演示站

这是可直接运行的静态站点，包含 8 个教程与工具页面，以及附文1至附文5五篇按 Markdown 原稿渲染的技术文稿。

## 本地打开

双击 <code>index.html</code>。

也可以在 GitHub Pages 发布，或在当前目录运行：

~~~powershell
python -m http.server 8000
~~~

然后访问 <code>http://localhost:8000</code>。

## GitHub Pages

把本目录中的 <code>index.html</code>、<code>css/</code>、<code>js/</code>、<code>assets/</code> 上传到仓库根目录，不要多套一层 <code>site/</code>。

附文引用的 33 张图片已经镜像在 <code>assets/attachments/</code>，上传时请保留完整目录；页面运行时不请求远程图片、脚本或样式。

在仓库 Settings → Pages 中选择：

- Source: Deploy from a branch
- Branch: main
- Folder: / (root)

## 数据说明

- 首次打开会载入 3 条明确标注的示例记录；
- 进度点和记录保存在当前浏览器；
- 不同浏览器、本地文件、localhost 与线上域名可能使用不同存储空间；
- 需要迁移或留档时，请在“试学记录”中导出 JSON；
- 正式提交前必须用实际试学数据替换示例，并清理密码、私钥、Token、vkey 与个人隐私。
