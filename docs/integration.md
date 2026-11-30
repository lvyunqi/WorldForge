# 接入游戏 / Integration

## Web

在 [Releases](https://github.com/lvyunqi/WorldForge/releases) 选一个版本。基础包包含 ESM、类型声明和可按需加载的飞行 WASM。下面安装 0.1.0。高斯和 Three.js 适配器使用 Three.js 0.181.x。

```sh
npm install https://github.com/lvyunqi/WorldForge/releases/download/v0.1.0/worldforge-web-0.1.0.tgz
# 使用高斯时再安装
npm install three@0.181.2 https://github.com/lvyunqi/WorldForge/releases/download/v0.1.0/worldforge-render-gaussian-0.1.0.tgz
```

把模拟与绘制放在两个回调里。下面的物体每秒向右走 60 个单位，显示帧在相邻两个模拟位置之间插值。

```ts
import { startFixedLoop } from "@worldforge/web";

let x = 0, previous = 0;
const stop = startFixedLoop({
  stepMs: 1000 / 60, maxStepsPerFrame: 6,
  step() { previous = x; x += 1; },
  render(_nowMs, _deltaMs, alpha) {
    document.body.style.setProperty("--player-x", (previous + (x - previous) * alpha) + "px");
  },
});
// 离开场景时调用 stop()
```

飞行场景可通过 Vite 的 URL 导入同一包里的 WASM。每张地图创建独立实例，在模拟步里调用 `step(input, pose)`。地图尺寸、出生点与障碍均使用米。把地图和飞行入口放进动态导入的场景模块，避免首屏请求 WASM。

```ts
import { FlightRuntime, createFlightPose } from "@worldforge/web";
import wasmUrl from "@worldforge/web/flight.wasm?url";
const res = await fetch(wasmUrl);
if (!res.ok) throw Error("Flight WASM: HTTP " + res.status);
const module = await WebAssembly.compile(await res.arrayBuffer());
const flight = await FlightRuntime.create(module, {
  cells: 8, origin: [-40, -40], spacing: 10, base: 0, scale: 1, heights: new Uint16Array(81),
});
const pose = flight.reset(0, 8, 0, 0, createFlightPose());
flight.step({ turn: 0.2 }, pose);
```

## Rust

```toml
[dependencies]
engine-core = { git = "https://github.com/lvyunqi/WorldForge.git", tag = "v0.1.0" }
```

`engine_core::physics` 提供定步移动、分轴滑动和跳跃接触计时；`flight`、`flight_space`、`flight_path` 提供飞行、地形碰撞和进近规划。提交 Cargo.lock 和 package-lock.json，升级时一起更新 SDK、WASM 和 Rust。Rust 验证与构建由 GitHub Actions 执行。

## 项目目录

```text
apps/game/          游戏入口、输入、UI
apps/asset-lab/     展品目录、检查器、脚本接口
src/assets/         游戏与展台共用的模型、材质、特效工厂
content/            地图、角色、掉落等玩法数据
```

场景通过 `ResourceScope` 释放私有资源，`SceneSlot` 在切换前关闭上一个场景。可共享的加载结果由宿主持有。`@worldforge/web` 的根入口可用于 Canvas 游戏；地形、云与分层渲染从 `@worldforge/web/three` 导入。刚性蒙皮用 `RigidSkinPalette`，布料用 `ClothSurface`。角色的绑定姿态、碰撞胶囊和服装网格由游戏提供。

## English

Install the versioned SDK tarball above and commit your lockfile. Use the root entry for simulation and resource lifetimes. Import the Three.js adapter or Gaussian package when a scene needs it. The optional flight WASM ships in the Web package. Native hosts use the matching Git tag for `engine-core`.

Keep game rules in the host. Share asset factories with a separate lab so you can select an asset, pause it, advance a known number of ticks and capture the result. The runnable lab and its API are in [examples/asset-lab](../examples/asset-lab).
