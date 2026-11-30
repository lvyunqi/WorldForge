# 资产展台 / Asset lab

在仓库根目录运行 `npm ci` 和 `npm run dev:lab`。拖动环视，滚轮或双指缩放。`?asset=lantern` 可直达萤灯。选展品或换材质会暂停播放、归零时间并恢复机位。

```js
const lab = window.assetLab;
lab.list();                        // 展品 ID、名称、材质
lab.select("lantern", 1);          // 第二种颜色
const state = lab.step(30);        // 60 Hz，第 30 帧
const png = lab.capture();         // PNG data URL
lab.setPlaying(true);
```

`snapshot()` 返回版本、展品、材质、帧号、相机位置和绘制统计。截图按当前机位重绘。萤灯使用绝对时间计算高度，可直接定位到某一帧。

接入自己的资产时，复制本目录到宿主的展台入口，按项目调整 TypeScript 配置。把真实资产工厂导入 `src/catalog.ts`，填写稳定 ID、名称、材质预设，并用传入的 `ResourceScope` 登记私有资源。物理或骨骼求解器需逐 tick 推进，可将固定步回调改为调用游戏的同一 `step`。

Run `npm run dev:lab` from the repository root. Register game asset factories in `src/catalog.ts`. Use the same controls and API for manual inspection and repeatable browser tests. Selecting an asset resets its clock and camera.
