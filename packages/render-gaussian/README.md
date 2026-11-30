# @worldforge/render-gaussian

Three.js 的程序化高斯批次。每个点使用局部坐标 `p`、三轴标准差 `s`、颜色 `c` 和不透明度 `a`。相机矩阵更新后调用 `batch.update(camera, focusDepth, elapsed)`，焦距参数使用场景单位，动画时间使用秒。卸载时调用 `batch.dispose()`。

Instanced Gaussian splats for Three.js 0.181.x. Each batch owns its geometry and material. See the lantern sample for setup and cleanup.

[展台示例 / Asset lab](https://github.com/lvyunqi/WorldForge/tree/v0.1.0/examples/asset-lab)
