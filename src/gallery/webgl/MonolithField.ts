import * as THREE from 'three'

export type MonolithSpec = {
  x: number
  z: number
  w: number
  h: number
  d: number
}

const MONOLITH_SPECS: MonolithSpec[] = [
  // Left flank — open center corridor preserved
  { x: -3.55, z: -2.2, w: 0.94, h: 2.38, d: 0.94 },
  { x: -4.95, z: -4.9, w: 0.72, h: 2.05, d: 0.72 },
  { x: -3.15, z: -7.1, w: 1.06, h: 3.75, d: 1.04 },
  { x: -6.45, z: -9.4, w: 1.24, h: 4.15, d: 1.18 },
  { x: -2.85, z: -13.0, w: 0.95, h: 3.35, d: 0.95 },
  { x: -5.65, z: -17.2, w: 1.38, h: 4.55, d: 1.28 },

  // Right flank
  { x: 3.65, z: -2.4, w: 0.88, h: 1.98, d: 0.88 },
  { x: 2.95, z: -6.4, w: 1.04, h: 3.92, d: 1.02 },
  { x: 5.15, z: -8.8, w: 0.84, h: 2.75, d: 0.84 },
  { x: 2.40, z: -12.2, w: 0.94, h: 3.48, d: 0.94 },
  { x: 6.45, z: -14.6, w: 1.26, h: 4.35, d: 1.22 },
  { x: 4.15, z: -19.5, w: 1.18, h: 3.85, d: 1.16 },
]

const MONOLITH_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const MONOLITH_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  uniform vec3 uCameraPos;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uClipBelowZero;
  uniform float uScrollSoften;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);
    return mix(nxy0, nxy1, f.z);
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.08 + vec3(7.1, 13.4, 3.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uClipBelowZero > 0.5 && vWorldPos.y < -0.01) discard;

    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(uCameraPos - vWorldPos);

    // Procedural travertine / pale limestone veining & fine grain
    float strata = fbm3(vec3(vWorldPos.x * 1.4, vWorldPos.y * 2.8, vWorldPos.z * 1.4));
    float vein = smoothstep(0.42, 0.68, fbm3(vWorldPos * 3.1 + vec3(strata * 1.4)));
    float grain = noise3(vWorldPos * 26.0);

    vec3 stoneA = vec3(0.867, 0.839, 0.792); // #DDD6CA
    vec3 stoneB = vec3(0.910, 0.886, 0.843); // #E8E2D7
    vec3 stoneCol = mix(stoneA, stoneB, strata * 0.75 + grain * 0.25);
    stoneCol = mix(stoneCol, vec3(0.76, 0.725, 0.675), vein * 0.24);

    // Warm sunlight from upper-right + cool sky fill from upper-left
    vec3 sunDir = normalize(vec3(0.65, 0.52, 0.45));
    vec3 fillDir = normalize(vec3(-0.68, 0.65, 0.32));

    float sunDiff = max(dot(N, sunDir), 0.0);
    float fillDiff = max(dot(N, fillDir), 0.0);
    float hemi = 0.5 + 0.5 * N.y;

    vec3 lighting = vec3(0.54, 0.53, 0.52) * (0.72 + 0.28 * hemi);
    lighting += vec3(1.0, 0.965, 0.91) * sunDiff * 0.48;
    lighting += vec3(0.839, 0.878, 0.925) * fillDiff * 0.26;

    vec3 col = stoneCol * lighting;

    // Wet-stone waterline band (y = 0.0 to y = 0.35) + base ambient occlusion
    float wetBand = 1.0 - smoothstep(0.0, 0.36, vWorldPos.y);
    float baseAo = smoothstep(-0.02, 0.28, vWorldPos.y);
    col *= mix(1.0, 0.67, wetBand * 0.82);
    col *= mix(0.76, 1.0, baseAo);

    // Subtle specular sheen on wet stone base
    vec3 H = normalize(sunDir + V);
    float wetSpec = pow(max(dot(N, H), 0.0), 36.0) * wetBand;
    col += vec3(0.98, 0.96, 0.92) * wetSpec * 0.22;

    // Exponential dawn mist fog
    float dist = length(uCameraPos - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    // Gently soften foreground monolith contrast when scrolling into Studies
    col = mix(col, uFogColor, uScrollSoften * 0.34);

    gl_FragColor = vec4(col, 1.0);
  }
`

export class MonolithField {
  private group: THREE.Group
  private material: THREE.ShaderMaterial
  private meshes: THREE.Mesh[] = []

  constructor() {
    this.group = new THREE.Group()
    this.material = new THREE.ShaderMaterial({
      vertexShader: MONOLITH_VERTEX,
      fragmentShader: MONOLITH_FRAGMENT,
      uniforms: {
        uCameraPos: { value: new THREE.Vector3() },
        uFogColor: { value: new THREE.Color('#EDE9E2') },
        uFogDensity: { value: 0.045 },
        uClipBelowZero: { value: 0 },
        uScrollSoften: { value: 0 },
      },
    })

    for (const spec of MONOLITH_SPECS) {
      // Extend slightly below y = 0 so water ripples never expose a bottom gap
      const totalH = spec.h + 0.35
      const geo = new THREE.BoxGeometry(spec.w, totalH, spec.d)
      const mesh = new THREE.Mesh(geo, this.material)
      mesh.position.set(spec.x, totalH * 0.5 - 0.35, spec.z)
      this.group.add(mesh)
      this.meshes.push(mesh)
    }
  }

  public get specs(): readonly MonolithSpec[] {
    return MONOLITH_SPECS
  }

  public addTo(scene: THREE.Scene): void {
    scene.add(this.group)
  }

  public setPassState(
    cameraPos: THREE.Vector3,
    clipBelowZero: boolean,
    scrollSoften: number,
  ): void {
    this.material.uniforms.uCameraPos.value.copy(cameraPos)
    this.material.uniforms.uClipBelowZero.value = clipBelowZero ? 1 : 0
    this.material.uniforms.uScrollSoften.value = scrollSoften
  }

  public dispose(): void {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose()
    }
    this.meshes.length = 0
    this.material.dispose()
  }
}
