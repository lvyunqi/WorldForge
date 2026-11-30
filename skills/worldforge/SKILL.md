---
name: worldforge
description: 使用 WorldForge 为浏览器游戏接入固定步模拟、飞行、布料或高斯渲染。新增角色、材质、动作或场景效果时，指导建立独立资产展台并通过 API 复现测试。
---

# 使用 WorldForge

先看宿主的 package.json 和 Cargo.lock，确认使用的引擎版本。从该版本的公开导出查签名。安装包带 ESM 和类型声明，三个入口为 `@worldforge/web`、`@worldforge/web/three`、`@worldforge/render-gaussian`。Rust 宿主依赖 `engine-core`。版本和源码见 [WorldForge](https://github.com/lvyunqi/WorldForge)。

## 写游戏

- 游戏目录保存角色配方、关卡、输入绑定和胜负条件。把可单独创建的资产写成工厂，传入场景、材质参数和资源作用域，使游戏与展台能调用同一实现。
- 在固定步推进玩法，显示帧按 `alpha` 插值。循环的时间参数是毫秒；布料和高斯动画的时间是秒。切场景用 `SceneSlot`，将当前场景的几何、纹理和监听器登记到 `ResourceScope`。共享资源交给加载它的宿主管理。
- 飞行按需读取本版 SDK 的 `@worldforge/web/flight.wasm`。用 `FlightRuntime.create(module, map)` 建实例，复用 `createFlightPose()` 的输出对象。高度样本数是 `(cells + 1)²`，Y 向上，偏航 0 朝 −Z。Rust 检查、编译与测试走引擎 CI。

## 给资产做展台

新项目需要测试模型、骨骼、材质或特效时，在游戏旁建立独立入口，例如 `apps/asset-lab/`。已有展台就注册新展品。引擎的 [可运行模板](https://github.com/lvyunqi/WorldForge/tree/v0.1.0/examples/asset-lab) 提供网格地面、光源、鼠标和触控环视、材质切换及捕获接口。

1. 为每个展品分配稳定 ID 和显示名，让目录项调用游戏使用的工厂。用材质球对照材质；角色加载真实骨架和动作；粒子效果使用固定种子。把种子、光照、动作和视角中会影响复现的参数暴露给测试。
2. 增加直达链接，如 `?asset=lantern`，并让检查器与脚本接口共用同一套控制函数。模板的 `window.assetLab` 支持 `list()`、`select(id, variant)`、`setPlaying(false)`、`step(frames)`、`snapshot()` 和 `capture()`。新增模拟类展品时逐 tick 执行求解器；模板中的萤灯可直接以绝对时间采样。
3. 选中展品并暂停，步进到指定帧，记录姿态、材质和绘制统计。固定画幅和浏览器，重复选择同一展品、设置同一参数并捕获该帧。检查状态一致、材质变化可见、截图不会推进时间；切走再切回，确认资源已释放、事件只触发一次。手机输入用可拖动视口和足够大的控件，并在目标设备单独量帧时。

```js
const lab = window.assetLab;
lab.select("lantern", 1);
const frame = lab.step(30);
const png = lab.capture();
```

交付时给出展台入口、展品 ID 和能复现结果的调用。若只改服务端或纯数学函数，用对应的 Rust 或 SDK 测试即可。
