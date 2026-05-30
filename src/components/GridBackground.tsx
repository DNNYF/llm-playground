import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = `
uniform float u_time;
uniform vec2 u_mouse;
uniform vec2 u_resolution;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float gridLine(float coord, float width, float feather) {
  float fw = fwidth(coord);
  float p = abs(fract(coord - 0.5) - 0.5);
  return 1.0 - smoothstep(width * fw, (width + feather) * fw, p);
}

void main() {
  float aspect = u_resolution.x / u_resolution.y;
  vec2 pixel = vUv * u_resolution;
  vec2 uv = vUv - 0.5;
  uv.x *= aspect;

  float dist = length(uv);
  float mouseDist = 0.0;
  vec3 mouseGlow = vec3(0.0);

  if (u_mouse.x > 0.0) {
    vec2 mouseNorm = (u_mouse / u_resolution - 0.5) * vec2(aspect, 1.0);
    mouseDist = length(uv - mouseNorm);
  }

  float t = u_time * 0.3;
  float zoom = 15.0;
  zoom += sin(t * 1.3) * 1.5;

  float distort = noise(uv * 2.0 + t) * 0.08;
  vec2 gridUV = uv * zoom + distort;

  float falloff = smoothstep(0.9, 0.15, dist) * 0.5 + 0.5;

  float lineH = gridLine(gridUV.y, 0.6, 0.8) * falloff;
  float lineV = gridLine(gridUV.x, 0.6, 0.8) * falloff;
  float gridVal = max(lineH, lineV);

  float dotField = noise(floor(gridUV) * 0.1 + t * 0.05);
  float dots = smoothstep(0.78, 0.8, dotField) * falloff * 0.6;

  vec3 baseColor = vec3(0.02, 0.02, 0.02);
  vec3 lineColor = vec3(0.15, 0.15, 0.15);
  vec3 gridColor = mix(baseColor, lineColor, gridVal + dots);

  if (mouseDist >= 0.0) {
    float glowStrength = exp(-mouseDist * mouseDist * 8.0) * 0.4;
    vec3 glowColor = vec3(0.4, 0.5, 0.7);
    mouseGlow += glowColor * glowStrength;
  }

  float highlight = max(gridVal * noise(gridUV * 0.5 + t) * 0.15, 0.0);
  vec3 finalColor = gridColor + mouseGlow + vec3(highlight * 0.1);

  finalColor *= 1.0 - smoothstep(0.3, 1.1, dist) * 0.5;

  gl_FragColor = vec4(finalColor, 1.0);
}
`;

export default function GridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const smoothMouseRef = useRef({ x: 0, y: 0 });
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const scene = new THREE.Scene();

    const geometry = new THREE.PlaneGeometry(2, 2);
    const uniforms = {
      u_time: { value: 0.0 },
      u_mouse: { value: new THREE.Vector2(0.0, 0.0) },
      u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    xToRef.current = gsap.quickTo(smoothMouseRef.current, 'x', { duration: 0.6, ease: 'power2' });
    yToRef.current = gsap.quickTo(smoothMouseRef.current, 'y', { duration: 0.6, ease: 'power2' });

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = window.innerHeight - e.clientY;
      xToRef.current?.(mouseRef.current.x);
      yToRef.current?.(mouseRef.current.y);
    };

    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      uniforms.u_time.value = performance.now() * 0.001;
      uniforms.u_mouse.value.set(smoothMouseRef.current.x, smoothMouseRef.current.y);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
      }}
    />
  );
}
