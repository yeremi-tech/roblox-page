import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

export interface OfficialAvatar3DData {
  available: boolean;
  reason?: 'auth_required' | 'unavailable';
  objUrl?: string;
  mtlUrl?: string;
  textures?: string[];
  camera?: {
    position?: { x: number; y: number; z: number } | [number, number, number];
    direction?: { x: number; y: number; z: number } | [number, number, number];
    fov?: number;
  };
  aabb?: {
    min?: { x: number; y: number; z: number } | [number, number, number];
    max?: { x: number; y: number; z: number } | [number, number, number];
  };
}

interface RobloxOfficial3DViewerProps {
  avatar3d: OfficialAvatar3DData;
  theme?: 'sunset' | 'meadow';
}

function rbxHashToCdnUrl(hash: string): string | null {
  const cleaned = hash.trim();
  if (!/^(?:30DAY-)?[a-fA-F0-9]{16,64}$/.test(cleaned)) return null;
  let i = 31;
  for (let idx = 0; idx < cleaned.length; idx += 1) {
    i ^= cleaned.charCodeAt(idx);
  }
  return `https://t${i % 8}.rbxcdn.com/${cleaned}`;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function RobloxOfficial3DViewer({
  avatar3d,
  theme = 'sunset',
}: RobloxOfficial3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loadingMesh, setLoadingMesh] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !avatar3d.objUrl || !avatar3d.mtlUrl) return;

    setLoadingMesh(true);
    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();

    // Always centered & facing straight forward toward camera
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 80);
    camera.position.set(0, 1.38, 4.35);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Clean studio lighting matching Roblox thumbnails
    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);

    const hemiLight = new THREE.HemisphereLight(
      theme === 'sunset' ? 0xfff5e6 : 0xf5f0ff,
      0x4a4458,
      0.85,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.15);
    keyLight.position.set(2.8, 4.8, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe6eeff, 0.55);
    fillLight.position.set(-3.0, 2.2, 3.0);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.12, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 7.0;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.update();

    const disposables: Array<{ dispose: () => void }> = [];

    // Subtle soft contact shadow under centered avatar
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    });
    disposables.push(shadowTex, shadowGeo, shadowMat);
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    const avatarGroup = new THREE.Group();
    scene.add(avatarGroup);

    let waveArmPivot: THREE.Group | null = null;
    let waveArmSign = -1; // -1 = -X (avatar's right arm when facing +Z)
    let headPivot: THREE.Group | null = null;
    let canWaveArm = false;

    let disposed = false;
    let frameId = 0;
    let meshReady = false;

    (async () => {
      try {
        const [mtlRes, objRes] = await Promise.all([
          fetch(`/api/roblox/asset-proxy?url=${encodeURIComponent(avatar3d.mtlUrl!)}`),
          fetch(`/api/roblox/asset-proxy?url=${encodeURIComponent(avatar3d.objUrl!)}`),
        ]);
        if (!mtlRes.ok || !objRes.ok || disposed) {
          setLoadingMesh(false);
          return;
        }

        const rawMtl = await mtlRes.text();
        const rawObj = await objRes.text();
        if (disposed) return;

        // Strip map_d/map_Ka (Roblox PNGs store color+alpha in map_Kd, not grayscale alphaMap)
        const rewrittenMtl = rawMtl
          .split(/\r?\n/)
          .filter((line) => !/^\s*(?:map_d|map_Ka)\s+/i.test(line))
          .map((line) =>
            line.replace(
              /^(\s*(?:map_Kd|map_Ks|map_Bump|bump)\s+)((?:30DAY-)?[a-fA-F0-9]{16,64})\s*$/i,
              (_match, prefix: string, hash: string) => {
                const cdnUrl = rbxHashToCdnUrl(hash);
                if (!cdnUrl) return `${prefix}${hash}`;
                return `${prefix}/api/roblox/asset-proxy?url=${encodeURIComponent(cdnUrl)}`;
              },
            ),
          )
          .join('\n');

        const mtlLoader = new MTLLoader();
        const materials = mtlLoader.parse(rewrittenMtl, '');
        materials.preload();

        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        const obj = objLoader.parse(rawObj);
        if (disposed) return;

        // Normalize whole avatar upright, grounded at y=0, centered at x=0,z=0, facing +Z
        const box = new THREE.Box3().setFromObject(obj);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.y, 0.01);
        const scale = 2.15 / maxDim;
        obj.scale.setScalar(scale);
        obj.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

        const pivotWrap = new THREE.Group();
        pivotWrap.add(obj);

        // Rotate character so Roblox's front camera direction aligns straight toward +Z
        const dir = avatar3d.camera?.direction;
        if (dir) {
          const dx = Array.isArray(dir) ? dir[0] : dir.x;
          const dz = Array.isArray(dir) ? dir[2] : dir.z;
          pivotWrap.rotation.y = -Math.atan2(dx, dz);
        } else {
          pivotWrap.rotation.y = Math.PI;
        }
        pivotWrap.updateMatrixWorld(true);

        interface BakedPart {
          geo: THREE.BufferGeometry;
          mat: THREE.Material | THREE.Material[];
          box: THREE.Box3;
          center: THREE.Vector3;
          size: THREE.Vector3;
        }

        const parts: BakedPart[] = [];
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.geometry) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const m of mats) {
              if (m instanceof THREE.MeshPhongMaterial) {
                if (m.map) {
                  m.map.colorSpace = THREE.SRGBColorSpace;
                  m.map.needsUpdate = true;
                  m.color.setHex(0xffffff);
                }
                m.specular.setHex(0x141414);
                m.shininess = 8;
                m.transparent = false;
                m.alphaTest = 0.35;
                m.side = THREE.DoubleSide;
                m.needsUpdate = true;
                disposables.push(m);
              } else if (m) {
                disposables.push(m);
              }
            }

            const geo = child.geometry.clone();
            geo.applyMatrix4(child.matrixWorld);
            geo.computeBoundingBox();
            if (!geo.boundingBox) {
              geo.dispose();
              return;
            }
            const pCenter = new THREE.Vector3();
            const pSize = new THREE.Vector3();
            geo.boundingBox.getCenter(pCenter);
            geo.boundingBox.getSize(pSize);
            disposables.push(geo);

            parts.push({
              geo,
              mat: child.material,
              box: geo.boundingBox,
              center: pCenter,
              size: pSize,
            });
          }
        });

        // Identify cleanly separable avatar's right arm (at -X when facing +Z) & head
        const normHeight = 2.15;
        const rightArmParts = parts.filter(
          (p) =>
            p.center.x < -0.18 &&
            p.box.max.x < -0.05 &&
            p.box.min.y > normHeight * 0.30 &&
            p.box.max.y < normHeight * 0.78 &&
            p.size.x < 0.72,
        );

        const combinedArmBox = new THREE.Box3();
        for (const p of rightArmParts) {
          combinedArmBox.union(p.box);
        }
        const armSize = new THREE.Vector3();
        const armCenter = new THREE.Vector3();
        if (rightArmParts.length > 0) {
          combinedArmBox.getSize(armSize);
          combinedArmBox.getCenter(armCenter);
        }

        // Only wave the arm when it's a clean downward-hanging / neutral arm (never break crossed/fused rigs)
        canWaveArm =
          rightArmParts.length > 0 &&
          armSize.y >= 0.38 &&
          armSize.x <= 0.75 &&
          combinedArmBox.max.x < -0.05 &&
          combinedArmBox.max.y <= normHeight * 0.76;

        const headParts = parts.filter(
          (p) =>
            !rightArmParts.includes(p) &&
            p.box.min.y >= normHeight * 0.68 &&
            Math.abs(p.center.x) < 0.36 &&
            p.size.x < 1.15,
        );
        const combinedHeadBox = new THREE.Box3();
        for (const p of headParts) {
          combinedHeadBox.union(p.box);
        }
        const headCenter = new THREE.Vector3();
        if (headParts.length > 0) {
          combinedHeadBox.getCenter(headCenter);
        }

        if (canWaveArm) {
          // Exact inner-top shoulder socket of that avatar's real arm
          const shoulderX = combinedArmBox.max.x - 0.06;
          const shoulderY = combinedArmBox.max.y - 0.08;
          const shoulderZ = armCenter.z;
          waveArmSign = armCenter.x < 0 ? -1 : 1;

          waveArmPivot = new THREE.Group();
          waveArmPivot.position.set(shoulderX, shoulderY, shoulderZ);
          avatarGroup.add(waveArmPivot);

          for (const p of rightArmParts) {
            p.geo.translate(-shoulderX, -shoulderY, -shoulderZ);
            waveArmPivot.add(new THREE.Mesh(p.geo, p.mat));
          }
        }

        if (headParts.length > 0) {
          const neckX = headCenter.x;
          const neckY = combinedHeadBox.min.y + 0.05;
          const neckZ = headCenter.z;
          headPivot = new THREE.Group();
          headPivot.position.set(neckX, neckY, neckZ);
          avatarGroup.add(headPivot);

          for (const p of headParts) {
            p.geo.translate(-neckX, -neckY, -neckZ);
            headPivot.add(new THREE.Mesh(p.geo, p.mat));
          }
        }

        for (const p of parts) {
          if (canWaveArm && rightArmParts.includes(p)) continue;
          if (headPivot && headParts.includes(p)) continue;
          avatarGroup.add(new THREE.Mesh(p.geo, p.mat));
        }

        meshReady = true;
        setLoadingMesh(false);
      } catch {
        setLoadingMesh(false);
      }
    })();

    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      if (meshReady) {
        const wave = Math.sin(elapsed * 5.2);
        const breath = Math.sin(elapsed * 2.1);

        avatarGroup.position.y = THREE.MathUtils.damp(avatarGroup.position.y, breath * 0.015, 7, delta);
        avatarGroup.rotation.z = THREE.MathUtils.damp(avatarGroup.rotation.z, wave * 0.015, 7, delta);

        if (headPivot) {
          headPivot.rotation.z = THREE.MathUtils.damp(headPivot.rotation.z, -0.05 + breath * 0.025, 7, delta);
          headPivot.rotation.y = THREE.MathUtils.damp(headPivot.rotation.y, wave * 0.03, 7, delta);
        }

        if (canWaveArm && waveArmPivot) {
          // Raise arm outward (sign * 2.12 rad) & forward (-0.25) and wave smoothly!
          waveArmPivot.rotation.z = THREE.MathUtils.damp(
            waveArmPivot.rotation.z,
            waveArmSign * 2.12 + wave * 0.24,
            8,
            delta,
          );
          waveArmPivot.rotation.x = THREE.MathUtils.damp(waveArmPivot.rotation.x, -0.25, 8, delta);
        } else {
          // For fused/crossed rigs, friendly subtle greeting sway facing front
          avatarGroup.rotation.y = THREE.MathUtils.damp(
            avatarGroup.rotation.y,
            Math.sin(elapsed * 2.2) * 0.08,
            7,
            delta,
          );
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      envTarget.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [avatar3d.camera?.direction, avatar3d.mtlUrl, avatar3d.objUrl, theme]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Modelo 3D saludando del avatar de Roblox"
      />
      {loadingMesh && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-24 h-40 rounded-2xl bg-white/20 animate-pulse" />
        </div>
      )}
    </div>
  );
}
