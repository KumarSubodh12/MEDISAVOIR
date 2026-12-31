"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type OrganScene = "heart" | "lungs" | "brain";
const files = [
  "/models/anatomical-heart.glb",
  "/models/marrow/organs-thorax.hi.ee0a0563ef.glb",
  "/models/marrow/nervous-head.hi.ee15daae64.glb"
];
const vertex = `
  uniform float uProgress;
  uniform float uTime;
  uniform float uHeight;
  uniform float uPixelRatio;
  attribute vec3 aTint;
  attribute float aSeed;
  varying vec3 vTint;
  varying float vAlpha;
  void main() {
    float level = 0.5 - position.y / uHeight;
    float reveal = smoothstep(0.0, 0.20, uProgress * 1.22 - level);
    float scatter = 1.0 - reveal;
    vec3 p = position;
    p.y += scatter * (0.65 + aSeed * 0.65);
    p.x += scatter * sin(aSeed * 32.0 + uTime * 0.7) * 0.32;
    p.z += scatter * cos(aSeed * 25.0) * 0.22;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((2.25 + aSeed * 0.7) * uPixelRatio * 5.4 / -mv.z, 1.0, 5.0);
    vTint = aTint;
    vAlpha = reveal;
  }
`;
const fragment = `
  varying vec3 vTint;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5 || vAlpha < 0.08) discard;
    gl_FragColor = vec4(vTint, vAlpha * (1.0 - smoothstep(0.28, 0.5, d)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function makeCloud(source: THREE.Group, kind: OrganScene) {
  const scene = source.clone(true);
  scene.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  scene.traverse(obj => {
    if (!(obj instanceof THREE.Mesh)) return;
    const name = obj.name.toLowerCase();
    const center = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
    const selected = kind === "heart" || (kind === "lungs"
      ? /lung|bronchi|trachea/.test(name)
      : center.y > 1.52 && /frontal.lobe|parietal.lobe|temporal.lobe|occipital.lobe|cerebellum|pons|medulla|insula/.test(name));
    if (selected && obj.geometry.getAttribute("position")) meshes.push(obj);
  });
  const box = new THREE.Box3();
  for (const mesh of meshes) box.expandByObject(mesh);
  if (box.isEmpty()) return null;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const scale = 2.55 / Math.max(size.x, size.y, size.z);
  const weights = meshes.map(mesh => {
    const s = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3());
    return Math.max(.000001, s.x * s.y + s.y * s.z + s.z * s.x);
  });
  const total = weights.reduce((a,b) => a+b, 0);
  const pos: number[] = [], tint: number[] = [], seed: number[] = [];
  const v = new THREE.Vector3(), normal = new THREE.Vector3(), nm = new THREE.Matrix3();
  const light = new THREE.Vector3(-.5, .8, 1).normalize();
  const dark = new THREE.Color("#46110f"), mid = new THREE.Color("#a5362b"), bright = new THREE.Color("#f5a38a");
  const color = new THREE.Color();
  meshes.forEach((mesh, index) => {
    const sampler = new MeshSurfaceSampler(mesh).build();
    nm.getNormalMatrix(mesh.matrixWorld);
    const count = Math.max(12, Math.floor((kind === "heart" ? 125000 : 200000) * weights[index] / total));
    for (let i = 0; i < count; i++) {
      sampler.sample(v, normal);
      v.applyMatrix4(mesh.matrixWorld).sub(center).multiplyScalar(scale);
      normal.applyMatrix3(nm).normalize();
      v.addScaledVector(normal, .006);
      const r = Math.random();
      const l = THREE.MathUtils.clamp(normal.dot(light) * .55 + .43 + (r-.5)*.19, 0, 1);
      if (l < .55) color.copy(dark).lerp(mid, l / .55);
      else color.copy(mid).lerp(bright, (l-.55)/.45);
      pos.push(v.x,v.y,v.z); tint.push(color.r,color.g,color.b); seed.push(r);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute("aTint", new THREE.Float32BufferAttribute(tint,3));
  geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed,1));
  geometry.computeBoundingSphere();
  const shells = kind === "heart" ? meshes.map(mesh => {
    const g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    g.translate(-center.x,-center.y,-center.z);
    g.scale(scale,scale,scale);
    return g;
  }) : [];
  return { geometry, shells, height: size.y * scale };
}

const shellVertex = `
  uniform float uProgress;
  uniform float uHeight;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vReveal;
  void main() {
    float level = 0.5 - position.y / uHeight;
    vReveal = smoothstep(0.0, 0.20, uProgress * 1.22 - level);
    vec3 p = position;
    p.y += (1.0-vReveal) * 0.85;
    vec4 mv = modelViewMatrix * vec4(p,1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const shellFragment = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vReveal;
  void main() {
    if (vReveal < 0.08) discard;
    vec3 n = normalize(vNormal);
    vec3 l = normalize(vec3(-0.6, 0.85, 1.0));
    float diffuse = max(dot(n,l),0.0);
    float spec = pow(max(dot(reflect(-l,n),normalize(vView)),0.0),24.0);
    vec3 color = mix(vec3(0.055,0.006,0.004),vec3(0.40,0.045,0.025),diffuse);
    color += vec3(0.38,0.13,0.075)*spec;
    gl_FragColor = vec4(color,0.78*vReveal);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function Cloud({ source, kind, active, playing }: { source: THREE.Group; kind: OrganScene; active: boolean; playing: boolean }) {
  const data = useMemo(() => makeCloud(source, kind), [source,kind]);
  const group = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const time = useRef(0);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uProgress: { value: 0 }, uTime: { value: 0 }, uHeight: { value: data?.height || 2.5 }, uPixelRatio: { value: 1 } },
    vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: true
  }), [data]);
  const shellMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uProgress: { value: 0 }, uHeight: { value: data?.height || 2.5 } },
    vertexShader: shellVertex, fragmentShader: shellFragment, transparent: true, depthWrite: true
  }), [data]);
  useFrame(({ pointer, gl }, delta) => {
    if (!group.current || !data) return;
    const dt = Math.min(delta,.05);
    if (playing) time.current += dt;
    progress.current = THREE.MathUtils.clamp(progress.current + (active ? 1 : -1) * dt / 1.9, 0, 1);
    const p = progress.current;
    material.uniforms.uProgress.value = p*p*(3-2*p);
    shellMaterial.uniforms.uProgress.value = material.uniforms.uProgress.value;
    material.uniforms.uTime.value = time.current;
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
    group.current.visible = p > .001;
    const side = kind === "brain" ? 1.15 : kind === "lungs" ? -.1 : -.28;
    group.current.rotation.y = side + Math.sin(time.current * .4) * .13 + pointer.x * .09;
    group.current.rotation.z = -.06 + Math.sin(time.current * .5) * .025;
    group.current.position.x = .25;
    group.current.position.y = Math.sin(time.current * .65) * .035;
    if (kind === "heart") {
      const beat = Math.pow(Math.max(0,Math.sin(time.current*5.4)),14) * .025;
      group.current.scale.setScalar(1+beat);
    }
  });
  if (!data) return null;
  return <group ref={group}>
    {kind === "heart" && data.shells.map((g,i) => <mesh key={i} geometry={g} material={shellMaterial} renderOrder={1}/>)}
    <points geometry={data.geometry} material={material} renderOrder={2}/>
  </group>;
}

export default function OrganParticles({ active, playing }: { active: string; playing: boolean }) {
  const gltfs = useLoader(GLTFLoader, files, loader => loader.setMeshoptDecoder(MeshoptDecoder));
  const kinds: OrganScene[] = ["heart","lungs","brain"];
  return <>{kinds.map((kind,i) => <Cloud key={kind} source={gltfs[i].scene} kind={kind} active={active === kind} playing={playing}/>)}</>;
}
