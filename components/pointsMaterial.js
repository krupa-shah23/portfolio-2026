import * as THREE from 'three';

// PointsMaterial has no per-point size, which both the stars and the soft
// dust clouds need. aColor is written as-is, so it must already be sRGB.
export function pointsMaterial({ soft = false } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 1 },
      uScale: { value: 1 },
      uDpr: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      uniform float uScale, uDpr;
      varying vec3 vColor;
      void main() {
        vColor = aColor;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uScale * uDpr * clamp(10.0 / -mv.z, 0.6, 2.5);
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = ${soft ? 'pow(max(0.0, 1.0 - d), 2.0)' : '1.0 - smoothstep(0.4, 1.0, d)'};
        gl_FragColor = vec4(vColor * a * uOpacity, 1.0);
      }`,
  });
}
