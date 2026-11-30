# WorldForge 开发

Rust 的格式检查、构建、测试和 Clippy 只在 GitHub Actions 运行。浏览器验证使用同一次 CI 生成的示例、SDK 和 WASM。Chrome 交互回归在本机运行。

可复用实现放在 `crates/` 和 `packages/`。示例通过公开入口导入。修改接口时一并校对使用文档和示例。接入游戏的约定见 [WorldForge skill](skills/worldforge/SKILL.md)。
