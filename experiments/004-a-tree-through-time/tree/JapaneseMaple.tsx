import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  DoubleSide,
  InstancedBufferGeometry,
  InstancedMesh,
  MeshDepthMaterial,
  MeshStandardMaterial,
  RGBADepthPacking,
} from 'three'
import { createBarkTextures } from './barkTextures.ts'
import {
  attachFoliageAttributes,
  createFoliageDataset,
  initializeIdentityInstances,
} from './foliageData.ts'
import { createMapleLeafGeometry, createMapleLeafTexture } from './leafGeometry.ts'
import { createMapleSkeleton } from './treeSkeleton.ts'
import { buildWoodGeometry, createWoodMaterials } from './woodGeometry.ts'

export interface JapaneseMapleProps {
  progressRef: { current: number }
  isLowPower: boolean
  reducedMotion: boolean
}

const LEAF_VERTEX_HEADER = /* glsl */ `
uniform float uProgress;
uniform float uReducedMotion;

attribute vec3 aAttachPos;
attribute vec3 aAttachRot;
attribute vec3 aLandPos;
attribute vec3 aLandRot;
attribute vec4 aTiming;
attribute vec4 aVisual;

varying float vAutumnMix;
varying float vColorSeed;
varying float vIsSettled;

float leafEaseOutCubic(float t) {
  float inv = 1.0 - clamp(t, 0.0, 1.0);
  return 1.0 - inv * inv * inv;
}

float leafEaseInOutCubic(float t) {
  float x = clamp(t, 0.0, 1.0);
  return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) * 0.5;
}

mat3 leafEulerToMat3(vec3 r) {
  float cx = cos(r.x); float sx = sin(r.x);
  float cy = cos(r.y); float sy = sin(r.y);
  float cz = cos(r.z); float sz = sin(r.z);
  return mat3(
    cy * cz, cy * sz, -sy,
    sx * sy * cz - cx * sz, sx * sy * sz + cx * cz, sx * cy,
    cx * sy * cz + sx * sz, cx * sy * sz - sx * cz, cx * cy
  );
}

struct LeafTransform {
  vec3 worldPos;
  mat3 rotMat;
  float scale;
};

LeafTransform computeLeafTransform(float progress, float reducedMotion) {
  float growStart = aTiming.x;
  float autumnStart = aTiming.y;
  float detachTime = aTiming.z;
  float fallDuration = max(0.0001, aTiming.w);

  float leafScale = aVisual.x;
  float driftPhase = aVisual.z;
  float isSapling = aVisual.w;

  // Trunk macro stature scaling (matches wood shader)
  float heightT = smoothstep(0.0, 0.38, progress);
  float heightScale = mix(0.24, 1.0, leafEaseOutCubic(heightT));
  float trunkAnchorY = -0.04;
  vec3 scaledAttach = vec3(
    aAttachPos.x * heightScale,
    trunkAnchorY + (aAttachPos.y - trunkAnchorY) * heightScale,
    aAttachPos.z * heightScale
  );

  // Growth / unfurling
  float grow = smoothstep(growStart, growStart + 0.085, progress);
  if (isSapling > 0.5) {
    float appear = smoothstep(-0.02, 0.02, progress);
    float fadeOut = 1.0 - smoothstep(0.14, 0.24, progress);
    grow = appear * fadeOut;
  }

  float scale = leafScale * leafEaseOutCubic(grow);
  if (scale <= 0.0005) {
    LeafTransform hidden;
    hidden.worldPos = scaledAttach;
    hidden.rotMat = mat3(1.0);
    hidden.scale = 0.0;
    return hidden;
  }

  float fallT = clamp((progress - detachTime) / fallDuration, 0.0, 1.0);
  if (fallT <= 0.0) {
    LeafTransform attached;
    attached.worldPos = scaledAttach;
    attached.rotMat = leafEulerToMat3(aAttachRot);
    attached.scale = scale;
    return attached;
  }

  // Deterministic curved fall & lateral drift
  float dropT = leafEaseInOutCubic(fallT);
  float driftEnv = sin(fallT * 3.14159265);
  float driftAmp = reducedMotion > 0.5 ? 0.22 : 0.65;
  float driftX = sin(fallT * 6.9115 + driftPhase) * driftAmp * driftEnv;
  float driftZ = cos(fallT * 5.3407 + driftPhase * 1.37) * driftAmp * 0.75 * driftEnv;

  vec3 pos = vec3(
    mix(scaledAttach.x, aLandPos.x, fallT) + driftX,
    mix(scaledAttach.y, aLandPos.y, dropT),
    mix(scaledAttach.z, aLandPos.z, fallT) + driftZ
  );

  float spinMult = reducedMotion > 0.5 ? 0.35 : 1.0;
  vec3 rot = mix(aAttachRot, aLandRot, fallT) + vec3(
    sin(fallT * 6.0 + driftPhase) * 0.85 * driftEnv * spinMult,
    fallT * 4.5 * driftEnv * spinMult,
    cos(fallT * 5.2 + driftPhase) * 0.75 * driftEnv * spinMult
  );

  float settledBoost = mix(1.0, 1.08, smoothstep(0.7, 1.0, fallT));

  LeafTransform res;
  res.worldPos = pos;
  res.rotMat = leafEulerToMat3(rot);
  res.scale = scale * settledBoost;
  return res;
}
`

const LEAF_FRAGMENT_HEADER = /* glsl */ `
varying float vAutumnMix;
varying float vColorSeed;
varying float vIsSettled;

vec3 computeMapleLeafColor(float autumnMix, float seed) {
  // Varied summer greens
  vec3 greenDeep = vec3(0.16, 0.28, 0.11);
  vec3 greenMid = vec3(0.24, 0.38, 0.16);
  vec3 greenBright = vec3(0.34, 0.48, 0.20);
  vec3 summer = mix(greenDeep, greenMid, smoothstep(0.0, 0.55, seed));
  summer = mix(summer, greenBright, smoothstep(0.55, 1.0, seed));

  // Transitional warm amber-ochre
  vec3 amber = mix(vec3(0.66, 0.34, 0.09), vec3(0.76, 0.44, 0.12), seed);

  // Rich Ghost-of-Tsushima-inspired Japanese maple autumn palette
  vec3 burgundy = vec3(0.32, 0.04, 0.06);
  vec3 crimson = vec3(0.54, 0.06, 0.08);
  vec3 scarlet = vec3(0.74, 0.11, 0.09);
  vec3 vermilion = vec3(0.82, 0.22, 0.09);
  vec3 burntOrange = vec3(0.78, 0.33, 0.10);

  vec3 autumn;
  if (seed < 0.18) {
    autumn = mix(burgundy, crimson, seed / 0.18);
  } else if (seed < 0.55) {
    autumn = mix(crimson, scarlet, (seed - 0.18) / 0.37);
  } else if (seed < 0.84) {
    autumn = mix(scarlet, vermilion, (seed - 0.55) / 0.29);
  } else {
    autumn = mix(vermilion, burntOrange, (seed - 0.84) / 0.16);
  }

  // Smooth progression: summer -> brief warm amber -> rich autumn red
  float midT = smoothstep(0.0, 0.48, autumnMix);
  float lateT = smoothstep(0.28, 1.0, autumnMix);
  return mix(mix(summer, amber, midT * 0.65), autumn, lateT);
}
`

function patchLeafVertex(
  shader: { vertexShader: string; uniforms: Record<string, { value: unknown }> },
  uniforms: { uProgress: { value: number }; uReducedMotion: { value: number } },
  includeVaryings: boolean,
) {
  shader.uniforms.uProgress = uniforms.uProgress
  shader.uniforms.uReducedMotion = uniforms.uReducedMotion

  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${LEAF_VERTEX_HEADER}`)
    .replace(
      '#include <beginnormal_vertex>',
      `#include <beginnormal_vertex>
LeafTransform _leafN = computeLeafTransform(uProgress, uReducedMotion);
objectNormal = _leafN.rotMat * objectNormal;`,
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
LeafTransform _leaf = computeLeafTransform(uProgress, uReducedMotion);
transformed = _leaf.worldPos + (_leaf.rotMat * (transformed * _leaf.scale));
${
  includeVaryings
    ? `vAutumnMix = smoothstep(aTiming.y, aTiming.y + 0.11, uProgress);
vColorSeed = aVisual.y;
vIsSettled = smoothstep(0.95, 1.0, clamp((uProgress - aTiming.z) / max(0.0001, aTiming.w), 0.0, 1.0));`
    : ''
}`,
    )
}

export function JapaneseMaple({ progressRef, isLowPower, reducedMotion }: JapaneseMapleProps) {
  const leafMeshRef = useRef<InstancedMesh>(null)
  const leafCount = isLowPower ? 3800 : 7200

  const uniforms = useMemo(
    () => ({
      uProgress: { value: progressRef.current },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    }),
    [],
  )

  useEffect(() => {
    uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0
  }, [reducedMotion, uniforms])

  const assets = useMemo(() => {
    const skeleton = createMapleSkeleton()
    const woodGeo = buildWoodGeometry(skeleton)
    const barkTex = createBarkTextures()
    const woodMats = createWoodMaterials(barkTex, uniforms)

    const baseLeafGeo = createMapleLeafGeometry()
    const leafGeo = new InstancedBufferGeometry()
    leafGeo.index = baseLeafGeo.index
    leafGeo.attributes = { ...baseLeafGeo.attributes }
    const dataset = createFoliageDataset(skeleton, leafCount)
    attachFoliageAttributes(leafGeo, dataset)
    leafGeo.instanceCount = leafCount
    // Generous bounding sphere so frustum culling never clips growing/fallen leaves
    leafGeo.computeBoundingSphere()
    if (leafGeo.boundingSphere) {
      leafGeo.boundingSphere.radius = 22
    }

    const leafTex = createMapleLeafTexture()

    const leafMat = new MeshStandardMaterial({
      map: leafTex,
      roughness: 0.68,
      metalness: 0.0,
      side: DoubleSide,
    })
    leafMat.customProgramCacheKey = () => 'maple-leaf-v1'
    leafMat.onBeforeCompile = (shader) => {
      patchLeafVertex(shader, uniforms, true)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${LEAF_FRAGMENT_HEADER}`)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
vec3 mapleTint = computeMapleLeafColor(vAutumnMix, vColorSeed);
diffuseColor.rgb *= mapleTint;`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
// Subtle sunlit translucency through suspended leaves (non-emissive in shade)
float canopyLight = (1.0 - vIsSettled * 0.75);
totalEmissiveRadiance += diffuseColor.rgb * (0.065 * canopyLight);`,
        )
    }

    const leafDepthMat = new MeshDepthMaterial({
      depthPacking: RGBADepthPacking,
      side: DoubleSide,
    })
    leafDepthMat.customProgramCacheKey = () => 'maple-leaf-depth-v1'
    leafDepthMat.onBeforeCompile = (shader) => {
      patchLeafVertex(shader, uniforms, false)
    }

    return {
      woodGeo,
      barkTex,
      woodMats,
      baseLeafGeo,
      leafGeo,
      leafTex,
      leafMat,
      leafDepthMat,
    }
  }, [leafCount, uniforms])

  useEffect(() => {
    if (leafMeshRef.current) {
      initializeIdentityInstances(leafMeshRef.current)
    }
  }, [assets])

  useEffect(() => {
    return () => {
      assets.woodGeo.dispose()
      assets.barkTex.dispose()
      assets.woodMats.dispose()
      assets.baseLeafGeo.dispose()
      assets.leafGeo.dispose()
      assets.leafTex.dispose()
      assets.leafMat.dispose()
      assets.leafDepthMat.dispose()
    }
  }, [assets])

  useFrame(() => {
    uniforms.uProgress.value = progressRef.current
  })

  return (
    <group name="japanese-maple">
      <mesh
        geometry={assets.woodGeo}
        material={assets.woodMats.material}
        customDepthMaterial={assets.woodMats.depthMaterial}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={leafMeshRef}
        args={[assets.leafGeo, assets.leafMat, leafCount]}
        customDepthMaterial={assets.leafDepthMat}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
    </group>
  )
}
