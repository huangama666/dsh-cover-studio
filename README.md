# 封面系统

在 Harness Web 中制作小红书和公众号封面。插件内置 22 套小红书竖幅和 20 套公众号横幅案例，可编辑版式提示词、准备标题文案，也可添加一张参考图。

## 安装

准备 Node.js 24、pnpm 和 DeepSeek Harness Web `0.2.2-rc.1`。在仓库根目录打包，用绝对路径将产物安装到 Web 配置。若使用 Harness 源码版，在 Harness 根目录用 `pnpm dsh` 代替下方的 `dsh`。

```sh
npm pack --ignore-scripts
dsh plugin --profile web add --ignore-scripts "$PWD/dsh-xhs-cover-local-0.1.6.tgz"
dsh web
```

如果当前 Web 进程未加载新插件，重启 Web 后再打开工作台。

同一 Web 配置还需安装并启用[高级图片生成](https://github.com/huangama666/dsh-apii-image)，并在高级图片生成中设置自己的 `APII_IMAGE_API_KEY`。

## 开始使用

1. 打开侧栏的「封面系统」，选择小红书或公众号。选中案例后，界面会填好构图和排字提示词。
2. 填写标题与文案。可上传不超过 10 MB 的 JPEG、PNG 或 WebP 作为参考，再点击「生成封面」。小红书按 3:4 构图，公众号成品为 1880 × 800 WebP。
3. 点击成品查看原图。在「生成历史」可按平台回看状态、参考图和结果。

生成记录保存在当前 Harness profile 的 `xhs-cover/history.sqlite` 和 `wechat-cover/history.sqlite`。[模板目录](templates/)存放案例预览。[小红书基础版式参考](https://github.com/huangama666/xhs-cover-templates)。

## 署名

黄啊码负责此 Harness 插件的打包与维护，微信号为 `ama-huangama`。
