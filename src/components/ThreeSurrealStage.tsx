import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

interface ThreeSurrealStageProps {
  accentHex: string
  activeIndex: number
  images: string[]
}

const CAMERA_VIEWS = [
  { x: 0.0, y: 0.4, z: 20.0, lookX: 0.0, lookY: 0.2, fov: 56, zoom: 0.96, panX: 0.0 },
  { x: -0.9, y: 1.1, z: 16.5, lookX: -0.3, lookY: 0.5, fov: 52, zoom: 0.92, panX: -0.015 },
  { x: 0.9, y: 0.2, z: 14.5, lookX: 0.3, lookY: 0.0, fov: 48, zoom: 0.9, panX: 0.015 },
  { x: 0.0, y: -0.2, z: 16.0, lookX: 0.0, lookY: -0.1, fov: 50, zoom: 0.95, panX: 0.0 },
  { x: 0.0, y: 0.6, z: 21.0, lookX: 0.0, lookY: 0.3, fov: 55, zoom: 0.97, panX: 0.0 },
]

const BG_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const BG_FRAGMENT_SHADER = `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform vec2 uRes;
  uniform vec2 uTexResA;
  uniform vec2 uTexResB;
  uniform float uMix;
  uniform float uCalm;
  uniform float uTime;
  uniform float uZoom;
  uniform float uPanX;
  uniform float uVelocity;
  uniform vec3 uAccent;
  uniform vec2 uMouse;
  uniform vec2 uRippleOrigin;
  uniform float uRippleAge;
  uniform float uRippleStrength;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 texRes) {
    vec2 s = res;
    vec2 i = max(texRes, vec2(1.0));
    float rs = s.x / max(s.y, 1.0);
    float ri = i.x / max(i.y, 1.0);
    vec2 newUv = uv;
    if (rs > ri) {
      float scale = ri / rs;
      newUv.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = rs / ri;
      newUv.x = (uv.x - 0.5) * scale + 0.5;
    }
    return newUv;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uvA = coverUv(vUv, uRes, uTexResA);
    vec2 uvB = coverUv(vUv, uRes, uTexResB);

    vec2 camOffset = uMouse * 0.015 + vec2(uPanX, 0.0);
    uvA = (uvA - 0.5) * uZoom + 0.5 + camOffset;
    uvB = (uvB - 0.5) * uZoom + 0.5 + camOffset;

    if (uRippleStrength > 0.001) {
      vec2 aspectVec = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
      float dist = length((vUv - uRippleOrigin) * aspectVec);
      float wave = sin(dist * 34.0 - uRippleAge * 7.5) * exp(-dist * 5.5) * exp(-uRippleAge * 1.6);
      vec2 dir = normalize(vUv - uRippleOrigin + vec2(0.0001));
      vec2 disp = dir * wave * 0.016 * uRippleStrength;
      uvA += disp;
      uvB += disp;
    }

    float n = fbm(vUv * 4.2 + vec2(uTime * 0.055, -uTime * 0.035));
    float morphCurve = smoothstep(0.0, 1.0, uMix);
    float dispPower = sin(morphCurve * 3.14159265) * mix(0.075, 0.012, uCalm);

    vec2 mistA = uvA + vec2(n - 0.5, (n - 0.5) * 0.8) * dispPower;
    vec2 mistB = uvB - vec2(n - 0.5, (n - 0.5) * 0.8) * dispPower;

    float chroma = clamp(abs(uVelocity) * 0.0028, 0.0, 0.0045) * mix(1.0, 0.25, uCalm);
    vec4 colA = vec4(
      texture2D(uTexA, clamp(mistA + vec2(chroma, 0.0), 0.002, 0.998)).r,
      texture2D(uTexA, clamp(mistA, 0.002, 0.998)).g,
      texture2D(uTexA, clamp(mistA - vec2(chroma, 0.0), 0.002, 0.998)).b,
      1.0
    );
    vec4 colB = vec4(
      texture2D(uTexB, clamp(mistB + vec2(chroma, 0.0), 0.002, 0.998)).r,
      texture2D(uTexB, clamp(mistB, 0.002, 0.998)).g,
      texture2D(uTexB, clamp(mistB - vec2(chroma, 0.0), 0.002, 0.998)).b,
      1.0
    );

    float blendMask = smoothstep(0.0, 1.0, clamp(morphCurve * 1.35 - n * 0.35, 0.0, 1.0));
    vec3 finalCol = mix(colA.rgb, colB.rgb, blendMask);

    float rayAngle = vUv.x * 0.75 + vUv.y * 0.55;
    float rays = smoothstep(0.35, 0.9, noise(vec2(rayAngle * 5.0 - uTime * 0.08, uTime * 0.04)));
    float topFade = smoothstep(0.15, 0.95, vUv.y);
    finalCol += uAccent * rays * topFade * 0.085;

    float vig = smoothstep(1.15, 0.25, length((vUv - 0.5) * vec2(1.15, 1.0)));
    finalCol *= mix(0.68, 1.0, vig);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`

const PARTICLE_VERTEX = `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  attribute float aScale;
  attribute float aPhase;
  attribute float aBokeh;
  varying float vAlpha;
  varying float vBokeh;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.42 + aPhase) * 0.9 + uScroll * 0.003;
    pos.x += cos(uTime * 0.32 + aPhase * 1.3) * 0.7;
    pos.z += sin(uTime * 0.22 + aPhase * 0.7) * 0.5;
    pos.x += uMouse.x * (pos.z + 25.0) * 0.055;
    pos.y += uMouse.y * (pos.z + 25.0) * 0.055;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * (215.0 / -mvPosition.z);
    vAlpha = 0.28 + 0.55 * sin(uTime * 1.15 + aPhase);
    vBokeh = aBokeh;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const PARTICLE_FRAGMENT = `
  uniform vec3 uColor;
  varying float vAlpha;
  varying float vBokeh;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float falloff = mix(2.6, 1.4, vBokeh);
    float glow = pow(1.0 - d * 2.0, falloff);
    gl_FragColor = vec4(uColor, glow * vAlpha * 0.88);
  }
`

export function ThreeSurrealStage({ accentHex, activeIndex, images }: ThreeSurrealStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const targetColorRef = useRef(new THREE.Color(accentHex))
  const activeIndexRef = useRef(activeIndex)

  useEffect(() => {
    targetColorRef.current.set(accentHex)
    activeIndexRef.current = activeIndex
  }, [accentHex, activeIndex])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    const renderer = new THREE.WebGLRenderer({
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    container.appendChild(renderer.domElement)

    const bgScene = new THREE.Scene()
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const loader = new THREE.TextureLoader()
    const textures: THREE.Texture[] = images.map((url) => {
      const tex = loader.load(url)
      tex.minFilter = THREE.LinearFilter
      tex.magFilter = THREE.LinearFilter
      return tex
    })

    const getTexRes = (tex?: THREE.Texture) => {
      const img = tex?.image as { width?: number; height?: number } | undefined
      return new THREE.Vector2(img?.width || 1920, img?.height || 1080)
    }

    const currentColor = new THREE.Color(accentHex)

    const bgUniforms = {
      uTexA: { value: textures[0] },
      uTexB: { value: textures[0] },
      uRes: { value: new THREE.Vector2(width, height) },
      uTexResA: { value: new THREE.Vector2(1920, 1080) },
      uTexResB: { value: new THREE.Vector2(1920, 1080) },
      uMix: { value: 0 },
      uCalm: { value: 0 },
      uTime: { value: 0 },
      uZoom: { value: 0.96 },
      uPanX: { value: 0 },
      uVelocity: { value: 0 },
      uAccent: { value: currentColor },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRippleOrigin: { value: new THREE.Vector2(0.5, 0.5) },
      uRippleAge: { value: 10 },
      uRippleStrength: { value: 0 },
    }

    const bgQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: bgUniforms,
        vertexShader: BG_VERTEX_SHADER,
        fragmentShader: BG_FRAGMENT_SHADER,
        depthWrite: false,
        depthTest: false,
      })
    )
    bgScene.add(bgQuad)

    const pScene = new THREE.Scene()
    const pCamera = new THREE.PerspectiveCamera(56, width / Math.max(1, height), 0.1, 120)
    pCamera.position.set(0, 0.4, 20)

    const count = 900
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const phases = new Float32Array(count)
    const bokeh = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44
      positions[i * 3 + 1] = (Math.random() - 0.5) * 32
      positions[i * 3 + 2] = (Math.random() - 0.5) * 28 - 4
      const isForegroundBokeh = positions[i * 3 + 2] > 2
      scales[i] = isForegroundBokeh ? 1.8 + Math.random() * 2.2 : 0.6 + Math.random() * 1.5
      phases[i] = Math.random() * Math.PI * 2
      bokeh[i] = isForegroundBokeh ? 1.0 : 0.0
    }

    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    particleGeo.setAttribute('aBokeh', new THREE.BufferAttribute(bokeh, 1))

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uColor: { value: currentColor },
      },
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const points = new THREE.Points(particleGeo, particleMat)
    pScene.add(points)

    const composer = new EffectComposer(renderer)
    const bgPass = new RenderPass(bgScene, bgCamera)
    const pPass = new RenderPass(pScene, pCamera)
    pPass.clear = false
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.24, 0.5, 0.8)
    composer.addPass(bgPass)
    composer.addPass(pPass)
    composer.addPass(bloomPass)

    const mouse = new THREE.Vector2(0, 0)
    const targetMouse = new THREE.Vector2(0, 0)
    const camLookTarget = new THREE.Vector3(0, 0.2, -4)
    let smoothScrollProgress = 0
    let prevScrollY = window.scrollY
    let smoothVelocity = 0
    let lastRippleTrigger = 0

    function triggerRipple(clientX: number, clientY: number, strength = 1.0) {
      bgUniforms.uRippleOrigin.value.set(
        clientX / Math.max(1, window.innerWidth),
        1.0 - clientY / Math.max(1, window.innerHeight)
      )
      bgUniforms.uRippleAge.value = 0
      bgUniforms.uRippleStrength.value = strength
    }

    function onPointerMove(e: PointerEvent) {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1
      targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1
      const now = performance.now()
      if (now - lastRippleTrigger > 320) {
        lastRippleTrigger = now
        triggerRipple(e.clientX, e.clientY, 0.55)
      }
    }

    function onPointerDown(e: PointerEvent) {
      triggerRipple(e.clientX, e.clientY, 1.15)
    }

    function onResize() {
      if (!container) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      pCamera.aspect = w / Math.max(1, h)
      pCamera.updateProjectionMatrix()
      renderer.setSize(w, h)
      composer.setSize(w, h)
      bgUniforms.uRes.value.set(w, h)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('resize', onResize)

    const clock = new THREE.Clock()
    let rafId = 0
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    function onVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(rafId)
      } else {
        clock.getDelta()
        rafId = requestAnimationFrame(animate)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    function animate() {
      if (document.hidden) return
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = prefersReducedMotion ? 0 : clock.elapsedTime

      mouse.lerp(targetMouse, 0.055)
      currentColor.lerp(targetColorRef.current, 0.045)

      const curScrollY = window.scrollY
      const instantVel = (curScrollY - prevScrollY) / Math.max(dt, 0.016)
      prevScrollY = curScrollY
      smoothVelocity += (instantVel * 0.001 - smoothVelocity) * 0.12

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const rawNorm = Math.min(1, Math.max(0, curScrollY / maxScroll))
      smoothScrollProgress += (rawNorm - smoothScrollProgress) * 0.08

      const maxIdx = Math.max(1, textures.length - 1)
      const exactIdx = smoothScrollProgress * maxIdx
      const idxA = Math.min(maxIdx, Math.floor(exactIdx))
      const idxB = Math.min(maxIdx, idxA + 1)
      const mixAmt = exactIdx - idxA

      const viewA = CAMERA_VIEWS[idxA] ?? CAMERA_VIEWS[0]
      const viewB = CAMERA_VIEWS[idxB] ?? CAMERA_VIEWS[0]

      const targetZoom = THREE.MathUtils.lerp(viewA.zoom, viewB.zoom, mixAmt)
      const targetPanX = THREE.MathUtils.lerp(viewA.panX, viewB.panX, mixAmt)

      bgUniforms.uTexA.value = textures[idxA]
      bgUniforms.uTexB.value = textures[idxB]
      bgUniforms.uTexResA.value.copy(getTexRes(textures[idxA]))
      bgUniforms.uTexResB.value.copy(getTexRes(textures[idxB]))
      bgUniforms.uMix.value = mixAmt
      bgUniforms.uCalm.value = idxA === 3 || idxB === 3 ? 1.0 : 0.0
      bgUniforms.uTime.value = elapsed
      bgUniforms.uZoom.value += (targetZoom - bgUniforms.uZoom.value) * 0.08
      bgUniforms.uPanX.value += (targetPanX - bgUniforms.uPanX.value) * 0.08
      bgUniforms.uVelocity.value = prefersReducedMotion ? 0 : smoothVelocity
      bgUniforms.uMouse.value.copy(mouse)
      bgUniforms.uRippleAge.value += dt
      bgUniforms.uRippleStrength.value *= 0.978

      particleMat.uniforms.uTime.value = elapsed
      particleMat.uniforms.uScroll.value = curScrollY
      particleMat.uniforms.uMouse.value.copy(mouse)

      const camX = THREE.MathUtils.lerp(viewA.x, viewB.x, mixAmt) + mouse.x * 1.15
      const camY = THREE.MathUtils.lerp(viewA.y, viewB.y, mixAmt) + mouse.y * 0.75
      const camZ = THREE.MathUtils.lerp(viewA.z, viewB.z, mixAmt)
      const targetFov = THREE.MathUtils.lerp(viewA.fov, viewB.fov, mixAmt)

      pCamera.position.x += (camX - pCamera.position.x) * 0.05
      pCamera.position.y += (camY - pCamera.position.y) * 0.05
      pCamera.position.z += (camZ - pCamera.position.z) * 0.05
      if (Math.abs(pCamera.fov - targetFov) > 0.02) {
        pCamera.fov += (targetFov - pCamera.fov) * 0.05
        pCamera.updateProjectionMatrix()
      }

      const lookX = THREE.MathUtils.lerp(viewA.lookX, viewB.lookX, mixAmt)
      const lookY = THREE.MathUtils.lerp(viewA.lookY, viewB.lookY, mixAmt)
      camLookTarget.x += (lookX - camLookTarget.x) * 0.05
      camLookTarget.y += (lookY - camLookTarget.y) * 0.05
      pCamera.lookAt(camLookTarget)

      composer.render()
      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onResize)
      textures.forEach((t) => t.dispose())
      bgQuad.geometry.dispose()
      ;(bgQuad.material as THREE.Material).dispose()
      particleGeo.dispose()
      particleMat.dispose()
      composer.dispose()
      renderer.dispose()
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [images])

  return <div ref={containerRef} className="three-surreal-layer" aria-hidden="true" />
}
