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
    vec2 origin = mix(vec2(0.04, 1.08), vec2(-0.08, 1.10), uStageMode);
    vec2 delta = uv - origin;
    float dist = length(delta);
    float angle = atan(delta.y, delta.x);

    // Broadened volumetric diagonal cone aiming down-right with living drift
    float coneCenter = -0.76 + sin(time * 0.26) * 0.035;
    float cone = exp(-pow((angle - coneCenter) / 0.46, 2.0));

    // Crisp multi-frequency volumetric light rays
    float rayA = 0.5 + 0.5 * sin(angle * 20.0 + time * 0.34);
    float rayB = 0.5 + 0.5 * cos(angle * 35.0 - time * 0.24);
    float rayC = 0.5 + 0.5 * sin(angle * 11.0 + time * 0.18);
    float shimmerWave = 0.88 + 0.12 * sin(dist * 7.5 - time * 0.75);
    float rays = pow(rayA * 0.52 + rayB * 0.30 + rayC * 0.18, 1.55) * shimmerWave;

    float falloff = exp(-dist * 1.18) * smoothstep(0.02, 0.32, dist);
    float coreGlow = exp(-dist * 1.95) * 0.52;

    return (cone * (0.58 + 0.85 * rays) * falloff + coreGlow) * uBeamOpacity;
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
    vec2 refractedUv = uv + normal.xy * (0.028 * uFluidIntensity);

    // Gentle warm/alabaster dispersion along fluid normals (no harsh green channel)
    vec2 dispOffset = normal.xy * (0.006 * uFluidIntensity);
    float beamR = computeVolumetricBeams(refractedUv + dispOffset, uTime);
    float beamG = computeVolumetricBeams(refractedUv, uTime);
    float beamB = computeVolumetricBeams(refractedUv - dispOffset, uTime);
    vec3 refractedBeams = vec3(beamR, beamG, beamB) * uLightTint;

    // Base sanctuary obsidian + quiet vignette
    float vig = 1.0 - smoothstep(0.38, 1.32, length((uv - 0.5) * vec2(aspect * 0.68, 1.0)));
    vec3 col = uBgColor * (0.86 + 0.18 * vig);
    col += refractedBeams * 0.58;

    // Ethereal refractive glass smoke strictly in alabaster / champagne gold / silver
    float density = clamp(dyeC.r, 0.0, 1.4);
    float phase = clamp(dyeC.g, 0.0, 1.2);
    float gradMag = length(grad);
    float fresnel = pow(clamp(1.0 - max(normal.z, 0.0) + gradMag * 0.42, 0.0, 1.0), 2.5);
    float foldContours = pow(0.5 + 0.5 * sin(density * 8.5 + grad.x * 10.0 - grad.y * 8.0), 2.0);

    vec3 fluidTint = mix(uFluidColorB, uFluidColorA, clamp(phase * 0.72 + fresnel * 0.58, 0.0, 1.0));
    vec3 silverSheen = vec3(0.796, 0.835, 0.882); // #CBD5E1 pearlescent silver

    // Specular highlight from upper-left volumetric source
    vec3 lightDir = normalize(vec3(-0.62, 0.72, 0.35));
    float spec = pow(max(dot(normal, lightDir), 0.0), 20.0) * smoothstep(0.02, 0.28, density);

    float ribbonAlpha = smoothstep(0.025, 0.65, density) * (0.12 + 0.14 * foldContours) * uFluidIntensity;
    col += fluidTint * ribbonAlpha;
    col += mix(uFluidColorA, silverSheen, 0.38) * fresnel * smoothstep(0.02, 0.24, density) * (0.36 + 0.34 * foldContours) * uFluidIntensity;
    col += vec3(0.95, 0.94, 0.91) * spec * 0.62 * uFluidIntensity;

    // Hero sweeping refractive glass ribbon (strictly alabaster, champagne gold & silver — zero green)
    float heroRibbonMask = (1.0 - uStageMode) * clamp(uReflectionOpacity * 1.15, 0.0, 1.0);
    if (heroRibbonMask > 0.01) {
      vec2 rUv = uv + velC * 0.065 + normal.xy * 0.035;
      float curveA = 0.44 + 0.13 * sin(rUv.x * 4.8 - uTime * 0.34) + 0.045 * cos(rUv.x * 10.2 + uTime * 0.22);
      float curveB = 0.42 + 0.10 * sin(rUv.x * 4.1 - uTime * 0.25 + 1.05) - 0.035 * sin(rUv.x * 8.4 - uTime * 0.36);
      float xFade = smoothstep(0.22, 0.56, rUv.x) * (1.0 - smoothstep(0.96, 1.06, rUv.x));

      float distA = abs(rUv.y - curveA);
      float distB = abs(rUv.y - curveB);
      float bandA = exp(-distA * 18.0);
      float bandB = exp(-distB * 24.0);
      float edgeCrest = exp(-abs(distA - 0.034) * 64.0) + exp(-abs(distB - 0.026) * 70.0) * 0.78;

      vec3 glassBody = mix(uFluidColorB, uFluidColorA, 0.62) * (bandA * 0.13 + bandB * 0.10);
      vec3 glassEdge = mix(silverSheen, vec3(0.95, 0.94, 0.91), clamp(edgeCrest, 0.0, 1.0)) * edgeCrest * 0.38;

      col += (glassBody + glassEdge) * xFade * heroRibbonMask;
    }

    // Sharpened dark-mirror obsidian water floor along bottom ~22% of hero
    if (uReflectionOpacity > 0.001 && uv.y < 0.24) {
      float mirrorMask = smoothstep(0.24, 0.0, uv.y) * uReflectionOpacity;
      float depthFactor = 1.0 - (uv.y / 0.24);

      // Crisp horizontal ripple normals catching specular light
      float w1 = sin(uv.x * 38.0 + uv.y * 160.0 - uTime * 1.35);
      float w2 = cos(uv.x * 64.0 - uv.y * 230.0 + uTime * 0.95);
      float w3 = sin(uv.x * 18.0 + uv.y * 90.0 + uTime * 0.6);
      float rippleSlope = (w1 * 0.45 + w2 * 0.35 + w3 * 0.20);
      vec3 waterNormal = normalize(vec3(rippleSlope * 0.08 * (0.4 + depthFactor), 1.0, rippleSlope * 0.26));

      vec2 mirrorUv = vec2(uv.x + waterNormal.x * 0.14, 0.44 - uv.y * 1.1 + waterNormal.z * 0.02);
      float reflectedBeam = computeVolumetricBeams(mirrorUv, uTime);
      float reflectedDye = texture2D(uDyeTex, clamp(mirrorUv, 0.0, 1.0)).r;

      vec3 specDir = normalize(vec3(-0.32, 0.78, 0.52));
      float waterSpec = pow(max(dot(waterNormal, specDir), 0.0), 28.0);
      float glintMask = smoothstep(0.08, 0.55, reflectedBeam + reflectedDye * 0.45);

      vec3 mirrorCol = uLightTint * reflectedBeam * 0.52;
      mirrorCol += mix(uFluidColorB, uFluidColorA, 0.7) * reflectedDye * 0.18;
      mirrorCol += vec3(0.95, 0.94, 0.91) * waterSpec * glintMask * 0.48;

      float horizon = smoothstep(0.24, 0.16, uv.y);
      col = mix(col, col * 0.38 + mirrorCol, mirrorMask * (0.62 + 0.38 * horizon));
    }

    // Fine analog film grain to eliminate dark-mode banding
    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * 0.023;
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
        uFluidColorA: { value: new THREE.Color('#F2EFE9') },
        uFluidColorB: { value: new THREE.Color('#D9B68C') },
        uBeamOpacity: { value: 0.95 },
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
