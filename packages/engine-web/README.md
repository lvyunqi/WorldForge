# @worldforge/web

浏览器游戏的固定步循环、资源管理、镜头、布料和飞行接口。安装后的主入口是 ESM，包含 TypeScript 类型。Three.js 适配器从 `@worldforge/web/three` 导入。飞行模块从 `@worldforge/web/flight.wasm` 读取，进入飞行场景时再加载。

The root entry has no runtime dependencies. Use the Three.js adapter for terrain, clouds and layered rendering. The release includes the matching flight WASM.

[接入文档 / Integration](https://github.com/lvyunqi/WorldForge/blob/v0.1.0/docs/integration.md)
