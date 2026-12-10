import * as THREE from 'three'

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = position;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const SKY_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vWorldDir;

  uniform float uTime;
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunColor;
  uniform float uScrollDim;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // Cool silver-blue zenith warming gently into pearl-cream mist at the horizon
    vec3 col = mix(uHorizonColor, uZenithColor, pow(smoothstep(0.0, 0.65, h), 0.78));

    // Soft directional dawn sun glow from upper-right
    vec3 sunDir = normalize(vec3(0.62, 0.22, -0.75));
    float sunDot = max(dot(dir, sunDir), 0.0);
    col += uSunColor * pow(sunDot, 4.5) * 0.22;
    col += uSunColor * pow(sunDot, 24.0) * 0.16;

    // Gentle horizon mist band
    float mistBand = exp(-abs(dir.y) * 9.0);
    col = mix(col, uHorizonColor, mistBand * 0.42);

    // Subtle lift during scroll into Studies so floating plates read calmly
    col = mix(col, vec3(0.925, 0.914, 0.894), uScrollDim * 0.25);

    // Ultra-subtle natural film grain
    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 11.7) * 64.0) - 0.5) * 0.011;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`

export class SkyAtmosphere {
  private mesh: THREE.Mesh
  private material: THREE.ShaderMaterial

  constructor() {
    this.material = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uZenithColor: { value: new THREE.Color('#E3E8EE') },
        uHorizonColor: { value: new THREE.Color('#F4ECE0') },
        uSunColor: { value: new THREE.Color('#FFF7EA') },
        uScrollDim: { value: 0 },
      },
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
    })

    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(95, 32, 20), this.material)
    this.mesh.frustumCulled = false
  }

  public addTo(scene: THREE.Scene): void {
    scene.add(this.mesh)
  }

  public update(elapsed: number, cameraPos: THREE.Vector3, scrollDim: number): void {
    this.mesh.position.copy(cameraPos)
    this.material.uniforms.uTime.value = elapsed
    this.material.uniforms.uScrollDim.value = scrollDim
  }

  public dispose(): void {
    this.mesh.geometry.dispose()
    this.material.dispose()
  }
}
