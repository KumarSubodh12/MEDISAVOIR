"use client";

import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import OrganParticles, { type OrganScene } from "./organ-particles";

type Scene = OrganScene | "capsule";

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
    <pointsMaterial color={scene !== "capsule" ? "#bd5b43" : "#eff9ff"} size={.022} transparent opacity={.55} depthWrite={false}/>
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
  return <div className="ci-canvas" role="img" aria-label={scene === "capsule" ? "Floating, opening medicine capsule" : "Anatomical " + scene + " forming from red particles"}>
    <Canvas camera={{ position: [0, 0, 5.4], fov: 38 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}
      fallback={<div className={"ci-still ci-still-" + scene}/>}>
      <ambientLight intensity={1.1}/>
      <directionalLight position={[3, 4, 4]} intensity={2.5} color="#fff0e2"/>
      <directionalLight position={[-3, 1, 2]} intensity={1.4} color={scene !== "capsule" ? "#ff8e70" : "#98d6ff"}/>
      <pointLight position={[1, -2, -2]} intensity={12} color={scene !== "capsule" ? "#ee6c50" : "#80bdff"}/>
      <Suspense fallback={null}><OrganParticles active={scene} playing={playing}/></Suspense>
      <CapsuleStudy scene={scene} playing={playing}/>
      <Atmosphere scene={scene} playing={playing}/>
      <CameraMotion playing={playing}/>
    </Canvas>
  </div>;
}
