# WebTool

使用 React、TypeScript、Vite 和 [KevinZonda 设计系统](https://design.kevinzonda.com/) 构建的静态工具站。两个工具都在浏览器中运行，页面不会上传或持久化密码和输入文本。

- `#password` 通过 Web Crypto 生成 4 至 64 位随机密码，默认 20 位。每种选定字符至少出现一次。强度根据长度和可用字符集大小粗略估算。
- `#base64` 实时转换 UTF-8 文本和标准 Base64。解码时也接受 URL 安全字符、空白和省略末尾填充的输入。点击“编码”或“解码”会保留输入，点击双向箭头会把结果作为新输入并切换方向。

## 本地开发

使用 Node.js 24 或更高版本。首次运行先执行 `pnpm install`，然后执行 `pnpm dev`。

- `pnpm test` 运行密码生成和 Base64 编解码测试。
- `pnpm build` 执行类型检查并生成静态文件到 `dist/`。
- `pnpm preview` 预览构建产物。

可将 `dist/` 部署到静态文件服务器。请使用 HTTPS 或 localhost，以便浏览器允许一键复制。若浏览器拒绝剪贴板权限，可手动选中并复制结果。
