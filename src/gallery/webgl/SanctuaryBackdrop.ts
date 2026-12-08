import * as THREE from 'three'

const BACKDROP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const BACKDROP_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec3 uBgColor;
  uniform vec3 uLightTint;
  uniform vec3 uFluidColorA;
  uniform vec3 uFluidColorB;
  uniform float uBeamOpacity;
  uniform float uReflectionOpacity;
  uniform float uFluidIntensity;
  uniform float uStageMode;
  uniform sampler2D uDyeTex;
  uniform sampler2D uVelocityTex;
  uniform vec2 uFluidTexelSize;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float computeVolumetricBeams(vec2 uv, float time) {
    // Upper-left diagonal light source
    vec2 origin = mix(vec2(0.06, 1.06), vec2(-0.08, 1.08), uStageMode);
    vec2 delta = uv - origin;
    float dist = length(delta);
    float angle = atan(delta.y, delta.x);

    // Primary diagonal cone aiming down-right toward center-right
    float coneCenter = -0.78 + sin(time * 0.14) * 0.025;
    float cone = exp(-pow((angle - coneCenter) / 0.36, 2.0));

    // Layered soft rays inside the cone
    float rayA = 0.5 + 0.5 * sin(angle * 22.0 + time * 0.22);
    float rayB = 0.5 + 0.5 * cos(angle * 37.0 - time * 0.16);
    float rayC = 0.5 + 0.5 * sin(angle * 13.0 + time * 0.11);
    float rays = pow(rayA * 0.55 + rayB * 0.3 + rayC * 0.15, 1.85);

    float falloff = exp(-dist * 1.38) * smoothstep(0.02, 0.35, dist);
    float coreGlow = exp(-dist * 2.15) * 0.42;

    return (cone * (0.48 + 0.72 * rays) * falloff + coreGlow) * uBeamOpacity;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Sample fluid dye gradient for refractive glass normal
    vec2 stepUv = uFluidTexelSize * 2.2;
    vec3 dyeC = texture2D(uDyeTex, uv).rgb;
    vec2 velC = texture2D(uVelocityTex, uv).xy;
    float dL = texture2D(uDyeTex, uv - vec2(stepUv.x, 0.0)).r;
    float dR = texture2D(uDyeTex, uv + vec2(stepUv.x, 0.0)).r;
    float dB = texture2D(uDyeTex, uv - vec2(0.0, stepUv.y)).r;
    float dT = texture2D(uDyeTex, uv + vec2(0.0, stepUv.y)).r;

    vec2 grad = vec2(dR - dL, dT - dB);
    vec3 normal = normalize(vec3(-grad.x * 2.8, -grad.y * 2.8, 1.0));
    vec2 refractedUv = uv + normal.xy * (0.032 * uFluidIntensity);

    // Subtle RGB dispersion along the fluid ribbon
    vec2 dispOffset = normal.xy * (0.011 * uFluidIntensity);
    float beamR = computeVolumetricBeams(refractedUv + dispOffset, uTime);
    float beamG = computeVolumetricBeams(refractedUv, uTime);
    float beamB = computeVolumetricBeams(refractedUv - dispOffset, uTime);
    vec3 refractedBeams = vec3(beamR, beamG, beamB) * uLightTint;

    // Base sanctuary obsidian + quiet vignette
    float vig = 1.0 - smoothstep(0.38, 1.32, length((uv - 0.5) * vec2(aspect * 0.68, 1.0)));
    vec3 col = uBgColor * (0.86 + 0.18 * vig);
    col += refractedBeams * 0.42;

    // Ethereal refractive glass ribbon & translucent smoke
    float density = clamp(dyeC.r, 0.0, 1.6);
    float phase = clamp(dyeC.g, 0.0, 1.2);
    float gradMag = length(grad);
    float fresnel = pow(clamp(1.0 - max(normal.z, 0.0) + gradMag * 0.45, 0.0, 1.0), 2.4);
    float foldContours = pow(0.5 + 0.5 * sin(density * 9.5 + grad.x * 12.0 - grad.y * 9.0), 2.0);
    vec3 fluidTint = mix(uFluidColorB, uFluidColorA, clamp(phase * 0.75 + fresnel * 0.6, 0.0, 1.0));

    // Specular highlight from upper-left volumetric source
    vec3 lightDir = normalize(vec3(-0.62, 0.72, 0.35));
    float spec = pow(max(dot(normal, lightDir), 0.0), 18.0) * smoothstep(0.02, 0.28, density);
    // Chromatic prism edge on refractive glass folds
    vec3 prism = vec3(
      smoothstep(0.06, 0.55, fresnel + grad.x * 0.8),
      smoothstep(0.06, 0.55, fresnel),
      smoothstep(0.06, 0.55, fresnel - grad.y * 0.8)
    ) * 0.28;

    float ribbonAlpha = smoothstep(0.02, 0.62, density) * (0.14 + 0.16 * foldContours) * uFluidIntensity;
    col += fluidTint * ribbonAlpha;
    col += (uFluidColorA * 0.65 + prism) * fresnel * smoothstep(0.015, 0.22, density) * (0.42 + 0.38 * foldContours) * uFluidIntensity;
    col += vec3(1.0, 0.96, 0.9) * spec * 0.72 * uFluidIntensity;

    // Sweeping hero caustic glass ribbon reactive to live fluid velocity & dye
    float heroRibbonMask = (1.0 - uStageMode) * clamp(uReflectionOpacity * 1.15, 0.0, 1.0);
    if (heroRibbonMask > 0.01) {
      vec2 rUv = uv + velC * 0.08 + normal.xy * 0.045;
      float curveA = 0.45 + 0.14 * sin(rUv.x * 5.2 - uTime * 0.38) + 0.05 * cos(rUv.x * 11.0 + uTime * 0.24);
      float curveB = 0.43 + 0.11 * sin(rUv.x * 4.4 - uTime * 0.28 + 1.1) - 0.04 * sin(rUv.x * 9.0 - uTime * 0.4);
      float xFade = smoothstep(0.18, 0.55, rUv.x) * (1.0 - smoothstep(0.96, 1.05, rUv.x));

      float distA = abs(rUv.y - curveA);
      float distB = abs(rUv.y - curveB);
      float bandA = exp(-distA * 18.0);
      float bandB = exp(-distB * 24.0);
      float edgeCrest = exp(-abs(distA - 0.038) * 62.0) + exp(-abs(distB - 0.028) * 68.0) * 0.85;

      vec3 glassBody = mix(uFluidColorB, uFluidColorA, 0.65) * (bandA * 0.14 + bandB * 0.11);
      vec3 glassPrism = vec3(
        exp(-abs(distA - 0.041) * 58.0),
        edgeCrest * 0.85,
        exp(-abs(distA - 0.035) * 58.0)
      ) * 0.34;

      col += (glassBody + glassPrism + vec3(1.0, 0.97, 0.92) * edgeCrest * 0.26) * xFade * heroRibbonMask;
    }

    // Dark-mirror water reflection strip along bottom ~22% of hero
    if (uReflectionOpacity > 0.001 && uv.y < 0.26) {
      float mirrorMask = smoothstep(0.25, 0.0, uv.y) * uReflectionOpacity;
      float waveA = sin(uv.x * 16.0 + uv.y * 55.0 - uTime * 1.15);
      float waveB = cos(uv.x * 29.0 - uv.y * 92.0 + uTime * 0.85);
      float waveC = sin(uv.x * 7.5 + uv.y * 34.0 + uTime * 0.55);
      float ripple = (waveA * 0.45 + waveB * 0.35 + waveC * 0.2) * 0.015 * (1.0 - uv.y * 3.2);
      vec2 mirrorUv = vec2(uv.x + ripple, 0.48 - uv.y * 1.15 + ripple * 0.4);
      float reflectedBeam = computeVolumetricBeams(mirrorUv, uTime);
      float reflectedDye = texture2D(uDyeTex, clamp(mirrorUv, 0.0, 1.0)).r;

      float shimmer = smoothstep(-0.2, 0.85, waveA * 0.55 + waveB * 0.45);
      vec3 mirrorCol = uLightTint * reflectedBeam * (0.28 + 0.95 * shimmer);
      mirrorCol += uFluidColorA * reflectedDye * (0.12 + 0.24 * shimmer);

      float horizon = smoothstep(0.26, 0.16, uv.y);
      col = mix(col, col * 0.48 + mirrorCol, mirrorMask * (0.58 + 0.42 * horizon));
    }

    // Fine analog film grain to eliminate dark-mode banding
    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * 0.021;
    col += grain;

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`

export class SanctuaryBackdrop {
  private scene: THREE.Scene
  private camera: THREE.OrthographicCamera
  private material: THREE.ShaderMaterial
  private mesh: THREE.Mesh

  constructor(width: number, height: number) {
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    this.material = new THREE.ShaderMaterial({
      vertexShader: BACKDROP_VERTEX,
      fragmentShader: BACKDROP_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uBgColor: { value: new THREE.Color('#0A0A0C') },
        uLightTint: { value: new THREE.Color('#E8DFD1') },
        uFluidColorA: { value: new THREE.Color('#E8DFD1') },
        uFluidColorB: { value: new THREE.Color('#D9B68C') },
        uBeamOpacity: { value: 0.85 },
        uReflectionOpacity: { value: 1.0 },
        uFluidIntensity: { value: 0.95 },
        uStageMode: { value: 0.0 },
        uDyeTex: { value: null },
        uVelocityTex: { value: null },
        uFluidTexelSize: { value: new THREE.Vector2(1 / 256, 1 / 256) },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material)
    this.mesh.frustumCulled = false
    this.scene.add(this.mesh)
  }

  public get uniforms() {
    return this.material.uniforms
  }

  public resize(width: number, height: number, fluidRes: number): void {
    this.material.uniforms.uResolution.value.set(width, height)
    this.material.uniforms.uFluidTexelSize.value.set(1 / fluidRes, 1 / fluidRes)
  }

  public render(renderer: THREE.WebGLRenderer): void {
    renderer.render(this.scene, this.camera)
  }

  public dispose(): void {
    this.mesh.geometry.dispose()
    this.material.dispose()
  }
}
