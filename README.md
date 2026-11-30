# WorldForge

WorldForge 是一套给浏览器游戏用的 Rust 和 TypeScript 模块。可以用 Canvas 做横版游戏，也可以接 Three.js 做地形、角色布料和高斯特效。Rust 内核可在服务端运行，飞行模拟也可通过 WASM 在浏览器运行。

## 跑起来

需要 Node.js 24。在仓库根目录运行：

```sh
npm ci
npm run dev:lab
```

展台里有陶土材质球和一盏高斯萤灯。拖动环视，切换材质，点「前进一帧」检查动画。运行 `npm run dev:example` 可试玩两关 Canvas 横版游戏。[接入自己的游戏](docs/integration.md) · [展台脚本接口](examples/asset-lab/README.md) · [下载 SDK](https://github.com/lvyunqi/WorldForge/releases)

| 目录 | 内容 |
| --- | --- |
| `crates/engine-core` | 移动、碰撞、飞行与降落路径 |
| `crates/flight-web` | 飞行内核的 WASM 接口 |
| `packages/engine-web` | 游戏循环、输入、镜头、资源管理、蒙皮、布料和地形；Three.js 适配器有独立入口 |
| `packages/render-gaussian` | 高斯点的投影、排序和实例化绘制 |
| `examples/` | 横版游戏和可复制的资产展台 |
| `skills/worldforge` | 给编程助手用的引擎接入与展台测试指南 |

开发时用 `npm test` 跑 SDK 测试。Rust 检查、编译和测试在 GitHub Actions 运行，CI 同时打包带类型声明的 SDK 和配套 WASM。需要 Codex 自动发现 skill 时，将整个 [worldforge](skills/worldforge) 目录复制到 `~/.codex/skills/`。

## English

WorldForge provides a Rust simulation core and a TypeScript SDK for browser games. Use Canvas for 2D, or add Three.js for terrain, cloth and Gaussian splats. The flight core runs natively or as WebAssembly.

With Node.js 24, run `npm ci` and `npm run dev:lab` to open the asset lab. Use `npm run dev:example` for the platformer. Applications install the versioned SDK from GitHub Releases. The repository includes an integration skill for coding agents. [Integration guide](docs/integration.md) · [Asset lab API](examples/asset-lab/README.md)

WorldForge 使用 AGPLv3，迁入代码的原许可和署名随包分发。 [License](LICENSE) · [Notices](NOTICE)
