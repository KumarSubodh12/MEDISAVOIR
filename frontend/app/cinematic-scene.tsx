"use client";

import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

type Scene = "heart" | "capsule";

function HeartStudy({ scene, playing }: { scene: Scene; playing: boolean }) {
  const gltf = useLoader(GLTFLoader, "/models/anatomical-heart.glb");
  const group = useRef<THREE.Group>(null);
  const time = useRef(0);
  const model = useMemo(() => {
    const object = gltf.scene.clone(true);
    object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const scale = 2.65 / Math.max(size.x, size.y, size.z);
    const meshes: THREE.Mesh[] = [];
    object.traverse(child => {
      if (child instanceof THREE.Mesh) {
        meshes.push(child);
        child.material = new THREE.MeshPhysicalMaterial({
          color: "#96372f", metalness: .18, roughness: .37,
          clearcoat: .48, clearcoatRoughness: .3,
          emissive: "#360c0b", emissiveIntensity: .12
        });
      }
    });
    const positions: number[] = [];
    const colors: number[] = [];
    const v = new THREE.Vector3();
    const palette = [new THREE.Color("#fbc1a6"), new THREE.Color("#a72d26"), new THREE.Color("#e96c4d")];
    for (const mesh of meshes) {
      const sampler = new MeshSurfaceSampler(mesh).build();
      const count = Math.max(50, Math.floor(9500 / meshes.length));
      for (let i = 0; i < count; i++) {
        sampler.sample(v);
        v.applyMatrix4(mesh.matrixWorld).sub(center).multiplyScalar(scale);
        v.addScaledVector(v.clone().normalize(), Math.random() * .055);
        positions.push(v.x, v.y, v.z);
        const c = palette[Math.floor(Math.random() * palette.length)];
        colors.push(c.r, c.g, c.b);
      }
    }
    const points = new THREE.BufferGeometry();
    points.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    points.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return { object, center, scale, points };
  }, [gltf]);
  useFrame(({ pointer }, delta) => {
    if (!group.current) return;
    if (playing) time.current += Math.min(delta, .05);
    const t = time.current;
    const target = scene === "heart" ? 1 : .001;
    const s = THREE.MathUtils.damp(group.current.scale.x, target, 3.2, delta);
    const beat = Math.pow(Math.max(0, Math.sin(t * 5.4)), 14) * .025;
    group.current.scale.setScalar(s * (1 + beat));
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -.25 + Math.sin(t * .48) * .22 + pointer.x * .12, 3, delta);
    group.current.rotation.z = -.08 + Math.sin(t * .4) * .025;
    group.current.visible = s > .008;
  });
  return <group ref={group}>
    <group scale={model.scale} position={model.center.clone().multiplyScalar(-model.scale).toArray()}>
      <primitive object={model.object}/>
    </group>
    <points geometry={model.points}><pointsMaterial size={.017} vertexColors transparent opacity={.83} depthWrite={false} sizeAttenuation /></points>
  </group>;
}

function CapsuleStudy({ scene, playing }: { scene: Scene; playing: boolean }) {
  const group = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const time = useRef(0);
  const profile = useMemo(() => {
    const points: THREE.Vector2[] = [];
    points.push(new THREE.Vector2(.42, 0), new THREE.Vector2(.42, .55));
    for (let i = 1; i <= 20; i++) {
      const a = i / 20 * Math.PI / 2;
      points.push(new THREE.Vector2(.42 * Math.cos(a), .55 + .42 * Math.sin(a)));
    }
    return new THREE.LatheGeometry(points, 64);
  }, []);
  useFrame(({ pointer }, delta) => {
    if (!group.current || !left.current || !right.current) return;
    if (playing) time.current += Math.min(delta, .05);
    const t = time.current;
    const s = THREE.MathUtils.damp(group.current.scale.x, scene === "capsule" ? 1 : .001, 3.2, delta);
    group.current.scale.setScalar(s);
    group.current.visible = s > .008;
    group.current.rotation.set(.12 + Math.sin(t * .6) * .08, -.15 + pointer.x * .15, -.42 + Math.sin(t * .65) * .10);
    group.current.position.y = Math.sin(t * .9) * .09;
    const open = .36 + Math.sin(t * .8) * .17;
    left.current.position.x = -open;
    right.current.position.x = open;
  });
  return <group ref={group}>
    <group ref={left} rotation={[0, 0, Math.PI / 2]}>
      <mesh geometry={profile}><meshPhysicalMaterial color="#619fc3" metalness={.12} roughness={.18} clearcoat={1} side={THREE.DoubleSide}/></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.42, .012, 10, 64]}/><meshStandardMaterial color="#add9f5" metalness={.5} roughness={.2}/></mesh>
    </group>
    <group ref={right} rotation={[0, 0, -Math.PI / 2]}>
      <mesh geometry={profile}><meshPhysicalMaterial color="#e5f2fb" metalness={.09} roughness={.21} clearcoat={1} transparent opacity={.88} side={THREE.DoubleSide}/></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.42, .012, 10, 64]}/><meshStandardMaterial color="#b2d2eb" metalness={.4} roughness={.2}/></mesh>
    </group>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[.16, .38, 10, 24]}/><meshPhysicalMaterial color="#b9e3ff" transparent opacity={.65} roughness={.12} metalness={.25}/></mesh>
  </group>;
}

function Atmosphere({ playing, scene }: { playing: boolean; scene: Scene }) {
  const ref = useRef<THREE.Points>(null);
  const time = useRef(0);
  const geometry = useMemo(() => {
    const p = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      p[i * 3] = (Math.random() - .5) * 5;
      p[i * 3 + 1] = (Math.random() - .5) * 4;
      p[i * 3 + 2] = (Math.random() - .5) * 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    if (playing) time.current += Math.min(delta, .05);
    ref.current.rotation.y = Math.sin(time.current * .15) * .12;
    ref.current.position.y = Math.sin(time.current * .4) * .09;
  });
  return <points ref={ref} geometry={geometry}>
    <pointsMaterial color={scene === "heart" ? "#bd5b43" : "#eff9ff"} size={.022} transparent opacity={.55} depthWrite={false}/>
  </points>;
}

function CameraMotion({ playing }: { playing: boolean }) {
  const time = useRef(0);
  useFrame(({ camera, pointer }, delta) => {
    if (playing) time.current += Math.min(delta, .05);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * .16 + Math.sin(time.current * .27) * .09, 2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * .10, 2, delta);
    camera.position.z = 5.4 + Math.sin(time.current * .32) * .08;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function CinematicScene({ scene, playing }: { scene: Scene; playing: boolean }) {
  return <div className="ci-canvas" role="img" aria-label={scene === "heart" ? "Rotating anatomical heart with fine particles" : "Floating, opening medicine capsule"}>
    <Canvas camera={{ position: [0, 0, 5.4], fov: 38 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}
      fallback={<div className={"ci-still ci-still-" + scene}/>}>
      <ambientLight intensity={1.1}/>
      <directionalLight position={[3, 4, 4]} intensity={2.5} color="#fff0e2"/>
      <directionalLight position={[-3, 1, 2]} intensity={1.4} color={scene === "heart" ? "#ff8e70" : "#98d6ff"}/>
      <pointLight position={[1, -2, -2]} intensity={12} color={scene === "heart" ? "#ee6c50" : "#80bdff"}/>
      <Suspense fallback={null}><HeartStudy scene={scene} playing={playing}/></Suspense>
      <CapsuleStudy scene={scene} playing={playing}/>
      <Atmosphere scene={scene} playing={playing}/>
      <CameraMotion playing={playing}/>
    </Canvas>
  </div>;
}
