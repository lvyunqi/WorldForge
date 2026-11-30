# 山灯 / Lantern Run

在仓库根目录运行 `npm ci` 和 `npm run dev:example`。方向键或 A、D 移动，空格跳跃。收齐灯火后进入出口。手机使用屏幕上的方向和跳跃按钮。

`world.ts` 处理碰撞和通关，`paint.ts` 绘制角色，`main.ts` 用 Web SDK 挂载场景、推进固定步和响应输入。用 `?inspect` 打开页面后可读取 `window.platformerDemo.snapshot()`。

Run the commands above from the repository root. Move with the arrow keys and jump with Space. Collect every light to open the exit.
