import * as THREE from 'three'
import {
  WATER_BASIN_ORIGIN_X,
  WATER_BASIN_ORIGIN_Z,
  WATER_BASIN_SIZE,
} from './WaterSimulation'

const WATER_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const WATER_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vWorldPos;

  uniform sampler2D uHeightMap;
  uniform vec2 uHeightTexel;
  uniform sampler2D uReflectionTex;
  uniform mat4 uReflectionMatrix;
  uniform vec3 uCameraPos;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uTime;
  uniform float uReducedMotion;

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  // Dual-layer Voronoi distance edge for sunlit seabed caustics
  float voronoiCaustic(vec2 x, float t) {
    vec2 n = floor(x);
    vec2 f = fract(x);
    float d1 = 8.0;
    float d2 = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash22(n + g);
        o = 0.5 + 0.42 * sin(t + 6.2831 * o);
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < d1) {
          d2 = d1;
          d1 = d;
        } else if (d < d2) {
          d2 = d;
        }
      }
    }
    return exp(-abs(sqrt(d2) - sqrt(d1)) * 7.5);
  }

  void main() {
    vec3 V = normalize(uCameraPos - vWorldPos);
    float dist = length(uCameraPos - vWorldPos);

    // 1. Live heightfield wave normals from ping-pong FBO
    vec2 basinUv = (vWorldPos.xz - vec2(${WATER_BASIN_ORIGIN_X.toFixed(1)}, ${WATER_BASIN_ORIGIN_Z.toFixed(1)})) / ${WATER_BASIN_SIZE.toFixed(1)};
    float inBasin = smoothstep(0.01, 0.08, basinUv.x)
      * smoothstep(0.99, 0.92, basinUv.x)
      * smoothstep(0.01, 0.08, basinUv.y)
      * smoothstep(0.99, 0.92, basinUv.y);

    vec2 waveGrad = vec2(0.0);
    if (inBasin > 0.001) {
      float hL = texture2D(uHeightMap, basinUv - vec2(uHeightTexel.x, 0.0)).r;
      float hR = texture2D(uHeightMap, basinUv + vec2(uHeightTexel.x, 0.0)).r;
      float hD = texture2D(uHeightMap, basinUv - vec2(0.0, uHeightTexel.y)).r;
      float hU = texture2D(uHeightMap, basinUv + vec2(0.0, uHeightTexel.y)).r;
      waveGrad = vec2(hR - hL, hU - hD) * 7.5 * inBasin;
    }

    // 2. Slow multi-directional analytical wind micro-swell (keeps basin alive when idle)
    float t = uReducedMotion > 0.5 ? 0.0 : uTime;
    vec2 p = vWorldPos.xz;
    float s1 = cos(p.x * 1.85 + p.y * 1.15 - t * 1.1) * 0.032;
    float s2 = sin(p.x * 3.1 - p.y * 2.4 + t * 0.85) * 0.022;
    float s3 = cos(p.x * 5.2 + p.y * 4.7 - t * 1.45) * 0.014;
    vec2 windGrad = vec2(s1 * 1.85 + s2 * 3.1 + s3 * 5.2, s1 * 1.15 - s2 * 2.4 + s3 * 4.7) * 0.24;

    vec3 N = normalize(vec3(-(waveGrad.x + windGrad.x), 1.0, -(waveGrad.y + windGrad.y)));

    // 3. Projective planar reflection displaced by live water normals
    vec4 reflClip = uReflectionMatrix * vec4(vWorldPos, 1.0);
    vec2 reflUv = (reflClip.xy / max(reflClip.w, 0.0001)) * 0.5 + 0.5;
    vec2 displacedReflUv = clamp(reflUv + N.xz * vec2(0.11, 0.16), vec2(0.002), vec2(0.998));
    vec3 reflectionCol = texture2D(uReflectionTex, displacedReflUv).rgb;

    // 4. Shallow sand seabed + animated Voronoi sunlit caustics
    float depthMix = smoothstep(2.0, 14.0, dist);
    vec3 sandShallow = vec3(0.812, 0.784, 0.725); // #CFC8B9
    vec3 sandDeep = vec3(0.612, 0.655, 0.627);    // #9CA7A0
    vec3 bedCol = mix(sandShallow, sandDeep, depthMix);

    vec2 causticCoord = vWorldPos.xz * 0.62 + N.xz * 0.85;
    float cA = voronoiCaustic(causticCoord, t * 0.72);
    float cB = voronoiCaustic(causticCoord * 1.45 + vec2(3.2, -1.7), -t * 0.55);
    float causticFade = 1.0 - smoothstep(4.5, 13.5, dist);
    float caustics = (cA * 0.62 + cB * 0.48) * causticFade;
    bedCol += vec3(0.99, 0.96, 0.89) * caustics * 0.28;

    // 5. Physical Schlick Fresnel (F0 = 0.04) + upper-right dawn sun sparkle
    float NoV = max(dot(N, V), 0.0);
    float fresnel = 0.04 + 0.96 * pow(1.0 - NoV, 5.0);
    vec3 waterCol = mix(bedCol, reflectionCol, clamp(fresnel * 1.15 + 0.14, 0.0, 0.95));

    vec3 sunDir = normalize(vec3(0.62, 0.26, -0.74));
    vec3 H = normalize(sunDir + V);
    float spec = pow(max(dot(N, H), 0.0), 120.0);
    waterCol += vec3(1.0, 0.97, 0.91) * spec * 0.45;

    // 6. Exponential dawn horizon fog
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    waterCol = mix(waterCol, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(waterCol, 1.0);
  }
`

export class WaterSurface {
  private mesh: THREE.Mesh
  private material: THREE.ShaderMaterial

  constructor() {
    this.material = new THREE.ShaderMaterial({
      vertexShader: WATER_VERTEX,
      fragmentShader: WATER_FRAGMENT,
      uniforms: {
        uHeightMap: { value: null },
        uHeightTexel: { value: new THREE.Vector2(1 / 256, 1 / 256) },
        uReflectionTex: { value: null },
        uReflectionMatrix: { value: new THREE.Matrix4() },
        uCameraPos: { value: new THREE.Vector3() },
        uFogColor: { value: new THREE.Color('#EDE9E2') },
        uFogDensity: { value: 0.045 },
        uTime: { value: 0 },
        uReducedMotion: { value: 0 },
      },
    })

    const geo = new THREE.PlaneGeometry(76, 76, 1, 1)
    this.mesh = new THREE.Mesh(geo, this.material)
    this.mesh.rotation.x = -Math.PI / 2
    this.mesh.position.set(0, 0, -16)
  }

  public get meshObject(): THREE.Mesh {
    return this.mesh
  }

  public addTo(scene: THREE.Scene): void {
    scene.add(this.mesh)
  }

  public update(
    elapsed: number,
    reducedMotion: boolean,
    cameraPos: THREE.Vector3,
    heightTex: THREE.Texture,
    heightRes: number,
    reflectionTex: THREE.Texture,
    reflectionMatrix: THREE.Matrix4,
  ): void {
    const u = this.material.uniforms
    u.uTime.value = elapsed
    u.uReducedMotion.value = reducedMotion ? 1 : 0
    u.uCameraPos.value.copy(cameraPos)
    u.uHeightMap.value = heightTex
    u.uHeightTexel.value.set(1 / heightRes, 1 / heightRes)
    u.uReflectionTex.value = reflectionTex
    u.uReflectionMatrix.value.copy(reflectionMatrix)
  }

  public dispose(): void {
    this.mesh.geometry.dispose()
    this.material.dispose()
  }
}
