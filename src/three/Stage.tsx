import { Environment, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { products } from '../data/products'
import { live, samplePose, type Placement } from '../lib/journey'
import { gsap } from '../lib/scroll'
import { createBlob, createCrema } from './crema'
import { labelTexture } from './label'

const MODEL = '/models/lacet.glb'
const BEANS = matchMedia('(max-width: 820px)').matches ? 16 : 34
const pointer = { x: 0, y: 0 }

useGLTF.preload(MODEL)

const useMeshes = () => useGLTF(MODEL).nodes as unknown as Record<string, THREE.Mesh>

/** Eases a group toward its place in the journey. Returns false when it is off screen. */
const settle = (group: THREE.Group, target: Placement, size: number, view: { width: number; height: number }, delta: number) => {
  const ease = 1 - Math.exp(-delta * 9)
  const scale = (target.s * view.height) / size
  group.position.x += ((target.x * view.width) / 2 - group.position.x) * ease
  group.position.y += ((target.y * view.height) / 2 - group.position.y) * ease
  group.rotation.x += (target.rx + pointer.y * 0.05 - group.rotation.x) * ease
  group.rotation.y += (target.ry + pointer.x * 0.12 - group.rotation.y) * ease
  group.rotation.z += (target.rz - group.rotation.z) * ease
  group.scale.setScalar(group.scale.x + (scale - group.scale.x) * ease)
  const reach = group.scale.x * size * 0.75
  group.visible = Math.abs(group.position.y) < view.height / 2 + reach && Math.abs(group.position.x) < view.width / 2 + reach
  return group.visible
}

const steamVertex = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const steamFragment = `varying vec2 vUv; uniform float t,o;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 u=vUv; float w=n(vec2(u.y*2.4-t*.32,3.))-.5; u.x+=w*.42*u.y+sin(u.y*5.-t*.7)*.035;
  float s=n(vec2(u.x*7.,u.y*2.2-t*.42))*.6+n(vec2(u.x*15.,u.y*4.6-t*.7))*.4;
  float a=smoothstep(.46,.86,s)*smoothstep(.0,.18,vUv.y)*smoothstep(1.,.35,vUv.y)*smoothstep(.5,.1,abs(u.x-.5));
  gl_FragColor=vec4(vec3(1.,.95,.88),a*o); }`

const Steam = () => {
  const uniforms = useMemo(() => ({ t: { value: 0 }, o: { value: 0 } }), [])
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock, camera }) => {
    uniforms.t.value = clock.elapsedTime
    uniforms.o.value = 0.34 * Math.max(0, live.intro * 2 - 1)
    ref.current?.parent?.getWorldQuaternion(ref.current.quaternion).invert().multiply(camera.quaternion)
  })
  return (
    <mesh ref={ref} position={[0, 1.2, 0]} renderOrder={5}>
      <planeGeometry args={[1, 1.7]} />
      <shaderMaterial vertexShader={steamVertex} fragmentShader={steamFragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  )
}

/** Sits a little nearer the camera than the bag, so the two can overlap without touching. */
const Cup = () => {
  const ref = useRef<THREE.Group>(null)
  const nodes = useMeshes()
  const materials = useMemo(
    () => ({
      glaze: new THREE.MeshPhysicalMaterial({ color: '#611023', roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.14, envMapIntensity: 0.85 }),
      inner: new THREE.MeshPhysicalMaterial({ color: '#f0e0c4', roughness: 0.25, clearcoat: 0.6, side: THREE.DoubleSide }),
      coffee: new THREE.MeshPhysicalMaterial({ map: createCrema(), roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.18, side: THREE.DoubleSide }),
      shadow: new THREE.MeshBasicMaterial({ map: createBlob(), transparent: true, depthWrite: false, dithering: true }),
    }),
    [],
  )
  useFrame(({ clock }, delta) => {
    const group = ref.current
    const pose = samplePose(scrollY)
    if (!group || !pose) return
    const { intro } = live
    const fall = 1 - intro
    // the entrance: down from above, turning, then a small settle handled by the tween's ease
    const target = { ...pose.cup, y: pose.cup.y + fall * 2.9 + Math.sin(clock.elapsedTime * 0.9) * 0.012, ry: pose.cup.ry - fall * 3.4, rz: pose.cup.rz - fall * 0.35, rx: pose.cup.rx - fall * 0.25 }
    settle(group, target, 1.6, view.current, Math.min(delta, 0.05))
  })
  const view = useView()
  return (
    <group ref={ref} position={[0, 9, 1.3]} scale={0.001}>
      <group position={[0, -0.24, 0]}>
        <mesh geometry={nodes.cupO.geometry} material={materials.glaze} castShadow receiveShadow />
        <mesh geometry={nodes.handle.geometry} material={materials.glaze} castShadow />
        <mesh geometry={nodes.saucer.geometry} material={materials.glaze} receiveShadow />
        <mesh geometry={nodes.cupI.geometry} material={materials.inner} receiveShadow />
        <mesh geometry={nodes.coffee.geometry} material={materials.coffee} receiveShadow />
        <mesh material={materials.shadow} rotation-x={-Math.PI / 2} position={[0.05, -0.12, 0.06]} renderOrder={-1}>
          <planeGeometry args={[2.5, 2.3]} />
        </mesh>
        <Steam />
      </group>
    </group>
  )
}

/** The model's back panel shares the front's UVs; send it to the side artwork so the type appears once. */
const splitBackPanel = (source: THREE.BufferGeometry) => {
  const geometry = source.clone()
  const uv = geometry.attributes.uv
  const normal = geometry.attributes.normal
  const front = 1.1 / 1.6
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i)
    if (normal.getZ(i) < 0 && u < front - 1e-3) uv.setX(i, front + (1 - u / front) * (1 - front))
  }
  return geometry
}

const Bag = () => {
  const ref = useRef<THREE.Group>(null)
  const nodes = useMeshes()
  const view = useView()
  const geometry = useMemo(() => splitBackPanel(nodes.bag.geometry), [nodes])
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ map: labelTexture(products[5]), roughness: 0.44, clearcoat: 0.22, clearcoatRoughness: 0.35, envMapIntensity: 1.05, side: THREE.DoubleSide }),
    [],
  )
  const { gl } = useThree()
  useEffect(() => {
    // paint and upload the artwork one bag at a time, so no flavour change drops frames
    // after the entrance, starting with the flavours that are met first
    let i = 0
    let timer = 0
    const next = () => {
      gl.initTexture(labelTexture(products[i++]))
      if (i < products.length) timer = window.setTimeout(next, 350)
    }
    gl.initTexture(labelTexture(products[5]))
    timer = window.setTimeout(next, 4200)
    return () => clearTimeout(timer)
  }, [gl])
  useFrame(({ clock }, delta) => {
    const group = ref.current
    const pose = samplePose(scrollY)
    if (!group || !pose) return
    const time = clock.elapsedTime
    settle(group, { ...pose.bag, y: pose.bag.y + Math.sin(time * 0.7) * 0.014, rz: pose.bag.rz + Math.sin(time * 0.5) * 0.012 }, 1.78, view.current, Math.min(delta, 0.05))
    // one full turn per flavour: the label changes while its back is to the viewer
    const turn = Math.round(group.rotation.y / (Math.PI * 2))
    const product = turn < 0 || turn >= products.length ? products[5] : products[turn]
    const map = labelTexture(product)
    if (material.map !== map) material.map = map
  })
  return (
    <group ref={ref} position={[0, 12, 0]} scale={0.001}>
      <mesh geometry={geometry} material={material} position={[0, -0.95, 0]} castShadow receiveShadow />
    </group>
  )
}

const Beans = () => {
  const ref = useRef<THREE.InstancedMesh>(null)
  const nodes = useMeshes()
  const view = useView()
  const amount = useRef(0)
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#43200f', roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.3 }), [])
  const seeds = useMemo(
    () =>
      Array.from({ length: BEANS }, (_, i) => {
        const r = (k: number) => THREE.MathUtils.seededRandom(i * 13 + k)
        // keep the middle of the frame clear for the product
        const side = i % 2 ? 1 : -1
        return { x: side * (0.3 + r(1) * 0.75), y: r(2), z: -3.2 + r(3) * 5.4, spin: 0.2 + r(4) * 0.5, size: 0.13 + r(5) * 0.09, turn: r(6) * 6 }
      }),
    [],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock, camera }) => {
    const mesh = ref.current
    const pose = samplePose(scrollY)
    if (!mesh || !pose) return
    amount.current += (pose.beans * live.intro - amount.current) * 0.08
    mesh.visible = amount.current > 0.01
    if (!mesh.visible) return
    const time = clock.elapsedTime
    seeds.forEach((seed, i) => {
      const depth = (camera.position.z - seed.z) / camera.position.z
      const height = view.current.height * depth * 1.3
      const travel = (seed.y + (scrollY / innerHeight) * (0.16 + (seed.z + 3.2) * 0.05) + time * 0.006) % 1
      dummy.position.set((seed.x * view.current.width * depth) / 2, (travel - 0.5) * height, seed.z)
      dummy.rotation.set(time * seed.spin * 0.4 + seed.turn, time * seed.spin * 0.3 + seed.turn * 2 + scrollY * 0.001, seed.turn)
      dummy.scale.setScalar(seed.size * Math.min(1, amount.current * 1.6 - (i / BEANS) * 0.6 < 0 ? 0.0001 : amount.current))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[nodes.bean.geometry, material, BEANS]} frustumCulled={false} />
}

/** Visible world size at the product plane, kept in a ref to avoid re-renders. */
const useView = () => {
  const { camera, size } = useThree()
  const ref = useRef({ width: 1, height: 1 })
  const height = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov) / 2)
  ref.current = { height, width: (height * size.width) / size.height }
  return ref
}

/** Renders on demand: every frame while something is on stage, not at all when it is empty. */
const Pulse = () => {
  const { invalidate, scene, gl, camera } = useThree()
  useEffect(() => {
    // compile every material behind the curtain, including those of objects still off stage
    void gl.compileAsync(scene, camera).finally(() => (live.ready = true))
    let last = ''
    let awake = 0
    const tick = () => {
      // things that are still off stage need frames too, or they could never arrive
      const now = `${scrollY}:${live.intro}`
      awake = now === last ? awake - 1 : 90
      last = now
      const isActive = scene.children.some((child) => child.userData.actor && child.children.some((actor) => actor.visible))
      if (isActive || awake > 0) invalidate()
    }
    const move = (event: PointerEvent) => {
      pointer.x = (event.clientX / innerWidth) * 2 - 1
      pointer.y = (event.clientY / innerHeight) * 2 - 1
    }
    gsap.ticker.add(tick)
    addEventListener('pointermove', move, { passive: true })
    return () => {
      gsap.ticker.remove(tick)
      removeEventListener('pointermove', move)
    }
  }, [invalidate, scene, gl, camera])
  return null
}

const Stage = () => (
  <Canvas
    className="stage" frameloop="demand" shadows="percentage" dpr={[1, 1.5]} camera={{ fov: 28, position: [0, 0, 10] }}
    gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} style={{ position: 'fixed', pointerEvents: 'none' }} aria-hidden
  >
    <Suspense fallback={null}>
      <Environment files="/hdr/studio.hdr" environmentIntensity={0.62} environmentRotation={[0, 1.2, 0]} />
      <directionalLight position={[-3.5, 5, 4.5]} intensity={2.5} color="#fff0dc" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-4.5, 4.5, 3.2, -3.2, 0.1, 16]} />
      </directionalLight>
      <directionalLight position={[4, 1.5, -3]} intensity={3.2} color="#ffcfa0" />
      <directionalLight position={[-5, 0.5, -2.5]} intensity={1.6} color="#ffd9c4" />
      <group userData={{ actor: true }}>
        <Cup />
        <Bag />
        <Beans />
      </group>
      <Pulse />
    </Suspense>
  </Canvas>
)

export default Stage
