import { Mesh, MeshStandardMaterial, SphereGeometry, type PerspectiveCamera, type Scene } from "three";
import { GaussianBatch } from "@worldforge/render-gaussian";
import type { ResourceScope } from "@worldforge/web";

export interface Exhibit {
  id: string;
  label: string;
  variants: readonly string[];
  mount(scene: Scene, scope: ResourceScope, variant: number): (seconds: number, camera: PerspectiveCamera) => void;
}

export const catalog: readonly Exhibit[] = [
  {
    id: "clay", label: "陶土材质球", variants: ["赤陶", "青釉"],
    mount(scene, scope, variant) {
      const material = scope.own(new MeshStandardMaterial({ color: variant ? 0x76bab0 : 0xb66948, roughness: variant ? 0.22 : 0.86 }));
      const ball = new Mesh(scope.own(new SphereGeometry(0.65, 32, 24)), material);
      ball.position.y = 0.65;
      scene.add(ball);
      scope.defer(() => ball.removeFromParent());
      return () => {};
    },
  },
  {
    id: "lantern", label: "萤灯 · 高斯", variants: ["琥珀", "冰蓝"],
    mount(scene, scope, variant) {
      const batch = scope.own(new GaussianBatch([
        { p: [0, 0, 0], s: [0.22, 0.36, 0.22], c: variant ? "#56baff" : "#ffa65a", a: 0.85 },
        { p: [0, 0.08, 0], s: [0.085, 0.16, 0.085], c: variant ? "#d4f5ff" : "#fff3bc", a: 1 },
      ], { blend: "add" }));
      scene.add(batch.mesh);
      scope.defer(() => batch.mesh.removeFromParent());
      return (seconds, camera) => {
        batch.mesh.position.y = 0.85 + 0.13 * Math.sin(seconds * 2);
        batch.mesh.updateMatrixWorld();
        batch.update(camera, 0, seconds);
      };
    },
  },
];
