import { Color, DirectionalLight, GridHelper, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ResourceScope, SceneSlot, startFixedLoop } from "@worldforge/web";
import { catalog, type Exhibit } from "./catalog";

const canvas = document.querySelector("canvas")!;
const picker = document.querySelector<HTMLSelectElement>("#asset")!;
const finish = document.querySelector<HTMLSelectElement>("#finish")!;
const play = document.querySelector<HTMLButtonElement>("#play")!;
const output = document.querySelector("output")!;
const scope = new ResourceScope();
const slot = new SceneSlot<string>();
const renderer = scope.own(new WebGLRenderer({ canvas, antialias: true }));
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
const scene = new Scene();
scene.background = new Color(0x283337);
scene.add(new HemisphereLight(0xfff4e1, 0x536775, 1.6));
const sun = new DirectionalLight(0xffecd1, 2.2);
sun.position.set(3, 5, 2);
scene.add(sun);
scene.add(scope.own(new GridHelper(8, 16, 0x627478, 0x48595d)));
const camera = new PerspectiveCamera(38, 1, 0.05, 40);
camera.position.set(2.8, 1.9, 3.4);
const controls = scope.own(new OrbitControls(camera, canvas));
controls.target.set(0, 0.7, 0);
controls.minDistance = 1.1;
controls.maxDistance = 9;
controls.update();
controls.saveState();
scope.defer(() => slot.clear());

let tick = 0;
let update: ReturnType<Exhibit["mount"]> = () => {};
let stopLoop: (() => void) | undefined;
function draw() {
  camera.updateMatrixWorld();
  update(tick / 60, camera);
  renderer.render(scene, camera);
  output.value = "帧 " + tick;
}
function setPlaying(value: boolean) {
  if (value && !stopLoop)
    stopLoop = startFixedLoop({ stepMs: 1000 / 60, maxStepsPerFrame: 6, step: () => { tick++; }, render: draw });
  if (!value) { stopLoop?.(); stopLoop = undefined; }
  play.textContent = value ? "暂停" : "播放";
}
function select(id: string, variant = 0) {
  const exhibit = catalog.find((entry) => entry.id === id);
  if (!exhibit || !Number.isInteger(variant) || !exhibit.variants[variant]) throw RangeError("未知展品或材质");
  setPlaying(false);
  picker.value = id;
  finish.replaceChildren(...exhibit.variants.map((label, i) => new Option(label, String(i))));
  finish.value = String(variant);
  slot.enter(id + "/" + variant, (resources) => { update = exhibit.mount(scene, resources, variant); });
  tick = 0;
  controls.reset();
  draw();
}
const lab = {
  list: () => catalog.map(({ id, label, variants }) => ({ id, label, variants: [...variants] })),
  select, setPlaying,
  step(frames = 1) {
    if (!Number.isInteger(frames) || frames < 0 || frames > 1800) throw RangeError("帧数范围为 0–1800");
    setPlaying(false);
    tick += frames;
    draw();
    return lab.snapshot();
  },
  snapshot: () => ({ version: 1, id: picker.value, variant: Number(finish.value), tick, playing: !!stopLoop,
    camera: camera.position.toArray(), draws: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  capture: () => { draw(); return canvas.toDataURL("image/png"); },
};
declare global { interface Window { assetLab: typeof lab } }
picker.replaceChildren(...catalog.map(({ id, label }) => new Option(label, id)));
picker.onchange = () => select(picker.value);
finish.onchange = () => select(picker.value, Number(finish.value));
play.onclick = () => setPlaying(!stopLoop);
document.querySelector<HTMLButtonElement>("#step")!.onclick = () => lab.step();
controls.addEventListener("change", draw);
scope.defer(() => controls.removeEventListener("change", draw));
const resize = () => {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  draw();
};
const observer = new ResizeObserver(resize);
observer.observe(canvas);
scope.defer(() => observer.disconnect());
scope.defer(() => setPlaying(false));
const requested = new URL(location.href).searchParams.get("asset");
select(catalog.find(({ id }) => id === requested)?.id ?? catalog[0].id);
resize();
window.assetLab = lab;
import.meta.hot?.dispose(() => scope.dispose());
