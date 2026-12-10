import * as THREE from 'three';
import {
  APERTURE_U_MAX,
  APERTURE_U_MIN,
  APERTURE_V_MAX,
  APERTURE_V_MIN,
  PROJECT_COUNT,
} from './filmMath';
import { PROJECTS } from '../data/projectData';
import { FilmAtlasTextures } from './filmTextures';

export interface FilmStripUniforms {
  uHiddenSlot: { value: number };
  uTime: { value: number };
  uNumberAtlas: { value: THREE.Texture };
  uFrameColors: { value: THREE.Color[] };
  uInkColor: { value: THREE.Color };
}

export interface DetachedFrameUniforms {
  uFlatMix: { value: number };
  uFrameColor: { value: THREE.Color };
  uInkColor: { value: THREE.Color };
  uProjectIndex: { value: number };
  uNumberAtlas: { value: THREE.Texture };
}

const GLSL_FRAME_COLOR_LOOKUP = `
vec3 getFrameColorByIndex(int idx) {
  if (idx == 0) return uFrameColors[0];
  if (idx == 1) return uFrameColors[1];
  if (idx == 2) return uFrameColors[2];
  if (idx == 3) return uFrameColors[3];
  if (idx == 4) return uFrameColors[4];
  if (idx == 5) return uFrameColors[5];
  if (idx == 6) return uFrameColors[6];
  if (idx == 7) return uFrameColors[7];
  if (idx == 8) return uFrameColors[8];
  if (idx == 9) return uFrameColors[9];
  if (idx == 10) return uFrameColors[10];
  if (idx == 11) return uFrameColors[11];
  return uFrameColors[12];
}
`;

const GLSL_SAMPLE_NUMBER_GLYPH = `
float sampleNumberGlyph(sampler2D atlas, int projIdx, vec2 aperUv) {
  float fIdx = float(projIdx);
  float col = mod(fIdx, 4.0);
  float row = floor(fIdx / 4.0);
  float cellInv = 0.25;
  float pad = 0.002;
  vec2 uv = vec2(
    (col + mix(pad, 1.0 - pad, clamp(aperUv.x, 0.0, 1.0))) * cellInv,
    1.0 - (row + mix(1.0 - pad, pad, clamp(aperUv.y, 0.0, 1.0))) * cellInv
  );
  return texture2D(atlas, uv).r;
}
`;

/**
 * Physically-based 35mm photographic film celluloid material with:
 * - Real alpha-tested sprocket cutouts and untouched 35mm edge markings
 * - Satin celluloid acetate borders paired with true matte pigment numbered frames (01..13)
 * - Real-time GPU uniform color transitions per frame without rebuilding geometry
 */
export function createFilmStripMaterial(textures: FilmAtlasTextures): {
  material: THREE.MeshPhysicalMaterial;
  uniforms: FilmStripUniforms;
} {
  const initialColors = Array.from({ length: PROJECT_COUNT }, (_, i) =>
    new THREE.Color(PROJECTS[i].colors.default),
  );

  const uniforms: FilmStripUniforms = {
    uHiddenSlot: { value: -99999.0 },
    uTime: { value: 0 },
    uNumberAtlas: { value: textures.numberAtlasMap },
    uFrameColors: { value: initialColors },
    uInkColor: { value: new THREE.Color('#1E1E1E') },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.colorMap,
    alphaMap: textures.alphaMap,
    alphaTest: 0.45,
    roughnessMap: textures.roughnessMap,
    roughness: 1.0, // Driven by roughnessMap (~0.88 matte celluloid rebate, ~0.96 velvety matte pigment surface)
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    specularIntensity: 0.0, // Zero white specular glare or satin sheen
    reflectivity: 0.0,
    envMapIntensity: 0.04,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0.0,
    bumpMap: textures.bumpMap,
    bumpScale: 0.0014,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHiddenSlot = uniforms.uHiddenSlot;
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uNumberAtlas = uniforms.uNumberAtlas;
    shader.uniforms.uFrameColors = uniforms.uFrameColors;
    shader.uniforms.uInkColor = uniforms.uInkColor;

    shader.vertexShader =
      `attribute vec3 aSlotMeta;\nvarying vec3 vSlotMeta;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvSlotMeta = aSlotMeta;`,
      );

    shader.fragmentShader =
      `uniform float uHiddenSlot;
       uniform float uTime;
       uniform sampler2D uNumberAtlas;
       uniform vec3 uFrameColors[13];
       uniform vec3 uInkColor;
       varying vec3 vSlotMeta;
       ${GLSL_FRAME_COLOR_LOOKUP}
       ${GLSL_SAMPLE_NUMBER_GLYPH}
      ` +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float hcGrain = fract(sin(dot(gl_FragCoord.xy + vec2(uTime * 0.5, 0.0), vec2(12.9898, 78.233))) * 43758.5453);
        bool inAperture =
          vSlotMeta.y >= ${APERTURE_U_MIN.toFixed(5)} &&
          vSlotMeta.y <= ${APERTURE_U_MAX.toFixed(5)} &&
          vSlotMeta.z >= ${APERTURE_V_MIN.toFixed(5)} &&
          vSlotMeta.z <= ${APERTURE_V_MAX.toFixed(5)};
        bool inApertureWithGate =
          vSlotMeta.y >= ${(APERTURE_U_MIN - 0.005).toFixed(5)} &&
          vSlotMeta.y <= ${(APERTURE_U_MAX + 0.005).toFixed(5)} &&
          vSlotMeta.z >= ${(APERTURE_V_MIN - 0.006).toFixed(5)} &&
          vSlotMeta.z <= ${(APERTURE_V_MAX + 0.006).toFixed(5)};

        if (!inAperture) {
          diffuseColor.rgb += (hcGrain - 0.5) * 0.011;
        }

        if (inApertureWithGate && abs(vSlotMeta.x - uHiddenSlot) < 0.25) {
          // Empty dark film gate revealed while this frame is detached
          diffuseColor.rgb = vec3(0.025, 0.025, 0.028);
          diffuseColor.a *= 0.92;
        } else if (inAperture) {
          float slotFloor = floor(vSlotMeta.x + 0.5);
          float wrapped = mod(mod(slotFloor, 13.0) + 13.0, 13.0);
          int projIdx = int(floor(wrapped + 0.5));
          vec2 aperUv = vec2(
            (vSlotMeta.y - ${APERTURE_U_MIN.toFixed(5)}) / ${(APERTURE_U_MAX - APERTURE_U_MIN).toFixed(5)},
            (vSlotMeta.z - ${APERTURE_V_MIN.toFixed(5)}) / ${(APERTURE_V_MAX - APERTURE_V_MIN).toFixed(5)}
          );
          float glyphMask = sampleNumberGlyph(uNumberAtlas, projIdx, aperUv);
          // True velvety matte pigment albedo calibrated for soft diffused gallery lighting
          vec3 matteBg = getFrameColorByIndex(projIdx) * 0.92;
          vec3 matteInk = uInkColor * 0.92;
          diffuseColor.rgb = mix(matteBg, matteInk, glyphMask);
        }
        `,
      );
  };

  material.customProgramCacheKey = () => 'holmchrome-film-strip-pure-matte-v4';

  return { material, uniforms };
}

/**
 * Material for the detached shared-element numbered 3:2 frame.
 * Matches the curved film's 100% matte pigment surface + centered bold number identically at t=0,
 * then blends seamlessly (uFlatMix -> 1) into exact flat sRGB pigment + ink for zero-jump
 * handoff to the dark Chapter View DOM surface.
 */
export function createDetachedFrameMaterial(textures: FilmAtlasTextures): {
  material: THREE.MeshPhysicalMaterial;
  uniforms: DetachedFrameUniforms;
} {
  const uniforms: DetachedFrameUniforms = {
    uFlatMix: { value: 0.0 },
    uFrameColor: { value: new THREE.Color(PROJECTS[0].colors.interactive) },
    uInkColor: { value: new THREE.Color('#1E1E1E') },
    uProjectIndex: { value: 0 },
    uNumberAtlas: { value: textures.numberAtlasMap },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.96,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    specularIntensity: 0.0,
    reflectivity: 0.0,
    envMapIntensity: 0.04,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0.0,
    side: THREE.DoubleSide,
    transparent: false,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFlatMix = uniforms.uFlatMix;
    shader.uniforms.uFrameColor = uniforms.uFrameColor;
    shader.uniforms.uInkColor = uniforms.uInkColor;
    shader.uniforms.uProjectIndex = uniforms.uProjectIndex;
    shader.uniforms.uNumberAtlas = uniforms.uNumberAtlas;

    shader.vertexShader =
      `varying vec2 vDetachedUv;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvDetachedUv = uv;`,
      );

    shader.fragmentShader =
      `uniform float uFlatMix;
       uniform vec3 uFrameColor;
       uniform vec3 uInkColor;
       uniform float uProjectIndex;
       uniform sampler2D uNumberAtlas;
       varying vec2 vDetachedUv;
       ${GLSL_SAMPLE_NUMBER_GLYPH}
      ` +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          int dProjIdx = int(floor(uProjectIndex + 0.5));
          float dGlyphMask = sampleNumberGlyph(uNumberAtlas, dProjIdx, vDetachedUv);
          diffuseColor.rgb = mix(uFrameColor * 0.92, uInkColor * 0.92, dGlyphMask);
          `,
        )
        .replace(
          '#include <tonemapping_fragment>',
          `#include <tonemapping_fragment>
          int fProjIdx = int(floor(uProjectIndex + 0.5));
          float fGlyphMask = sampleNumberGlyph(uNumberAtlas, fProjIdx, vDetachedUv);
          // Blend cleanly into exact linear pigment + ink so DOM chapter plate handoff has zero tonal pop
          vec3 exactLinear = mix(uFrameColor, uInkColor, fGlyphMask);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, exactLinear, clamp(uFlatMix, 0.0, 1.0));
          `,
        );
  };

  material.customProgramCacheKey = () => 'holmchrome-detached-plate-pure-matte-v4';

  return { material, uniforms };
}

