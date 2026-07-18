# BugPocket Relay

BugPocket Relay 面向移动端 QA、客户成功、内测人员和移动开发者。它在本地收集截图、短视频或音频引用、文字或语音复现备注，以及非敏感设备元数据，并导出结构化 GitHub Issue 证据包。

## 快速开始

```bash
npm ci
npm run web
```

完整验收：

```bash
npm run lint && npm run typecheck && npm run test:coverage && npm run test:e2e && npm run build
npm run package
```

也可以使用：

```bash
make verify
make demo
make package
make release-check
```

## 已实现功能

- 创建本地 bug 会话。
- 添加截图、短视频、音频和备注记录。
- 采集平台、系统版本、应用版本、屏幕尺寸、时区和语言环境。
- 将备注整理为复现步骤、预期结果、实际结果和环境信息。
- 对 PNG 截图指定区域写入黑色像素，导出前真实遮挡。
- 导出 `issue.md`、`manifest.json` 和附件 ZIP。
- 提供三套离线合成样例：登录失败、布局溢出、离线同步冲突。

## 隐私边界

本项目不会自动上传数据，不会创建远程 Issue，不采集 Cookie、Token、密码、键盘输入、浏览器本地存储或后台网络日志。示例数据为程序生成，不包含真实个人信息。

## 差异化

公开仓库抽样检索未发现同名且高度同构的活跃项目。相邻产品多为 SDK 上报、浏览器截图工具或直接上传到工单系统；BugPocket Relay 聚焦本地证据包导出，适合上传前人工复核和脱敏。

## 文档

- [架构](docs/ARCHITECTURE.md)
- [隐私与安全](docs/PRIVACY_AND_SECURITY.md)
- [竞品抽样](docs/COMPETITOR_SCAN.md)
- [发布检查](docs/RELEASE_CHECKLIST.md)
