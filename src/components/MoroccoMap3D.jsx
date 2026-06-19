import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MOROCCO_RING } from "../assets/morocco-outline";
import Logo from "./Logo";

/* Equirectangular projection centered on the country's bounding box,
   scaled so the map is ~10 world units tall. */
const CENTER_LON = -9.0;
const CENTER_LAT = 28.7;
const KX = Math.cos((CENTER_LAT * Math.PI) / 180);
const SCALE = 0.7;
const DEPTH = 0.34;

export function project(lon, lat) {
  return [(lon - CENTER_LON) * KX * SCALE, (lat - CENTER_LAT) * SCALE];
}

const COLORS = {
  side: 0x7a3621,
  outline: 0xffe2b8,
  pin: 0xffffff,
  pinHover: 0x4a6cf7,
  route: 0x2fd6c3,
};

/* South-to-north terrain ramp: Sahara orange → Atlas gold → green Rif. */
const TERRAIN_STOPS = [
  { t: 0.0, color: new THREE.Color(0xe35c25) },
  { t: 0.55, color: new THREE.Color(0xf5ad4e) },
  { t: 1.0, color: new THREE.Color(0x46b06a) },
];

function terrainColor(t, out) {
  for (let i = 1; i < TERRAIN_STOPS.length; i += 1) {
    const a = TERRAIN_STOPS[i - 1];
    const b = TERRAIN_STOPS[i];
    if (t <= b.t) {
      return out.copy(a.color).lerp(b.color, (t - a.t) / (b.t - a.t));
    }
  }
  return out.copy(TERRAIN_STOPS[TERRAIN_STOPS.length - 1].color);
}

function buildLand() {
  const shape = new THREE.Shape();
  MOROCCO_RING.forEach(([lon, lat], i) => {
    const [x, y] = project(lon, lat);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });

  // Paint the top faces with a latitude gradient (local Y = projected latitude).
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const shade = new THREE.Color();
  for (let i = 0; i < position.count; i += 1) {
    terrainColor((position.getY(i) - min.y) / (max.y - min.y), shade);
    colors[i * 3] = shade.r;
    colors[i * 3 + 1] = shade.g;
    colors[i * 3 + 2] = shade.b;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mesh = new THREE.Mesh(geometry, [
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: COLORS.side, roughness: 0.7 }),
  ]);

  const outlinePoints = MOROCCO_RING.map(([lon, lat]) => {
    const [x, y] = project(lon, lat);
    return new THREE.Vector3(x, y, DEPTH + 0.1);
  });
  const outline = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(outlinePoints),
    new THREE.LineBasicMaterial({ color: COLORS.outline, transparent: true, opacity: 0.8 })
  );

  return { mesh, outline };
}

function buildPin(city) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: COLORS.pin,
    emissive: 0x9db4ff,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 16), material);
  cone.rotation.x = Math.PI; // tip down
  cone.position.y = 0.18;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), material);
  head.position.y = 0.42;
  group.add(cone, head);

  const pulse = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.23, 32),
    new THREE.MeshBasicMaterial({
      color: COLORS.pin,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    })
  );
  pulse.rotation.x = -Math.PI / 2;
  pulse.position.y = 0.02;
  group.add(pulse);

  // Pin is modeled y-up; the map plane is local XY extruded along Z.
  group.rotation.x = Math.PI / 2;
  const [x, y] = project(city.longitude, city.latitude);
  group.position.set(x, y, DEPTH + 0.04);
  group.userData = { city, material, pulse, phase: Math.random() * Math.PI * 2 };
  return group;
}

function buildRoute(points) {
  const curves = new THREE.CurvePath();
  for (let i = 0; i < points.length - 1; i += 1) {
    const [ax, ay] = project(points[i].longitude, points[i].latitude);
    const [bx, by] = project(points[i + 1].longitude, points[i + 1].latitude);
    const a = new THREE.Vector3(ax, ay, DEPTH + 0.05);
    const b = new THREE.Vector3(bx, by, DEPTH + 0.05);
    const mid = a.clone().lerp(b, 0.5);
    mid.z += Math.max(0.35, a.distanceTo(b) * 0.4);
    curves.add(new THREE.QuadraticBezierCurve3(a, mid, b));
  }
  const group = new THREE.Group();
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curves, 96, 0.035, 8),
    new THREE.MeshBasicMaterial({ color: COLORS.route, transparent: true, opacity: 0.95 })
  );
  const comet = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xeafffa })
  );
  group.add(tube, comet);
  group.userData = { curves, comet };
  return group;
}

function disposeObject(root) {
  root.traverse((node) => {
    node.geometry?.dispose();
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    materials.forEach((m) => m?.dispose());
  });
}

/**
 * Interactive extruded 3D map of Morocco.
 * - `cities`: [{name, tagLine?, latitude, longitude, ...}] rendered as pulsing pins
 * - `route`: ordered subset of city-like points; drawn as a glowing arc path
 * - `onCityClick(city)`: pin click handler
 */
export default function MoroccoMap3D({ cities = [], route = null, onCityClick }) {
  const wrapRef = useRef(null);
  const tooltipRef = useRef(null);
  const sceneRef = useRef(null);
  const clickRef = useRef(onCityClick);
  clickRef.current = onCityClick;
  const [failed, setFailed] = useState(false);

  // Scene setup (once)
  useEffect(() => {
    const wrap = wrapRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true, // keeps the frame readable for screenshots
      });
    } catch {
      setFailed(true);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    wrap.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, wrap.clientWidth / wrap.clientHeight, 0.1, 100);

    scene.add(new THREE.AmbientLight(0xffe9d0, 1.2));
    const sun = new THREE.DirectionalLight(0xfff3e0, 1.9);
    sun.position.set(6, 12, 5);
    scene.add(sun);
    const glow = new THREE.PointLight(0xff7a3c, 16, 30); // sunset rim from below
    glow.position.set(0, -4, 0);
    scene.add(glow);
    const sky = new THREE.PointLight(0x4a6cf7, 7, 26); // cool counter-light
    sky.position.set(-7, 6, -6);
    scene.add(sky);

    const pivot = new THREE.Group(); // user/auto rotation
    const mapInner = new THREE.Group(); // lays the extruded shape flat
    mapInner.rotation.x = -Math.PI / 2;
    pivot.add(mapInner);
    scene.add(pivot);

    const { mesh, outline } = buildLand();
    mapInner.add(mesh, outline);

    // Frame the whole country regardless of canvas aspect ratio.
    mesh.geometry.computeBoundingSphere();
    const radius = mesh.geometry.boundingSphere.radius;
    function frameCamera() {
      const fitFov = (camera.fov * Math.PI) / 360;
      const fit = Math.min(1, camera.aspect);
      const distance = (radius * 1.04) / (Math.tan(fitFov) * fit);
      camera.position.set(0, distance * Math.sin(0.82), distance * Math.cos(0.82));
      camera.lookAt(0, 0, 0);
    }
    frameCamera();

    const markers = new THREE.Group();
    mapInner.add(markers);

    const state = {
      renderer,
      scene,
      camera,
      pivot,
      mapInner,
      markers,
      routeGroup: null,
      renderNow: () => renderer.render(scene, camera),
      hovered: null,
      targetYaw: 0,
      targetTilt: 0,
      visible: true,
      raf: 0,
    };
    sceneRef.current = state;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(2, 2); // off-canvas until first move
    const worldPos = new THREE.Vector3();
    const clock = new THREE.Clock();

    let dragging = false;
    let moved = 0;
    let last = null;

    function onPointerDown(e) {
      dragging = true;
      moved = 0;
      last = { x: e.clientX, y: e.clientY };
    }
    function onPointerMove(e) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      if (dragging && last) {
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        moved += Math.abs(dx) + Math.abs(dy);
        state.targetYaw = THREE.MathUtils.clamp(state.targetYaw + dx * 0.004, -0.65, 0.65);
        state.targetTilt = THREE.MathUtils.clamp(state.targetTilt + dy * 0.003, -0.18, 0.3);
        last = { x: e.clientX, y: e.clientY };
      }
    }
    function onPointerUp() {
      if (moved < 6 && state.hovered) clickRef.current?.(state.hovered.userData.city);
      dragging = false;
      last = null;
    }
    function onPointerLeave() {
      dragging = false;
      pointer.set(2, 2);
    }
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    function setHover(pin) {
      if (state.hovered === pin) return;
      if (state.hovered) {
        state.hovered.userData.material.color.set(COLORS.pin);
        state.hovered.scale.setScalar(1);
      }
      state.hovered = pin;
      const tooltip = tooltipRef.current;
      if (pin) {
        pin.userData.material.color.set(COLORS.pinHover);
        pin.scale.setScalar(1.25);
        renderer.domElement.style.cursor = "pointer";
        if (tooltip) {
          const { city } = pin.userData;
          tooltip.innerHTML = "";
          tooltip.append(city.name);
          if (city.tagLine) {
            const sub = document.createElement("span");
            sub.textContent = city.tagLine;
            tooltip.append(sub);
          }
          tooltip.style.display = "block";
        }
      } else {
        renderer.domElement.style.cursor = "grab";
        if (tooltip) tooltip.style.display = "none";
      }
    }

    function animate() {
      state.raf = requestAnimationFrame(animate);
      if (!state.visible) return;
      const t = clock.getElapsedTime();

      const sway = reduceMotion ? 0 : Math.sin(t * 0.3) * 0.07;
      pivot.rotation.y += (state.targetYaw + sway - pivot.rotation.y) * 0.08;
      pivot.rotation.x += (state.targetTilt - pivot.rotation.x) * 0.08;
      if (!reduceMotion) pivot.position.y = Math.sin(t * 0.8) * 0.05;

      markers.children.forEach((pin) => {
        const { pulse, phase } = pin.userData;
        const k = ((t * 0.8 + phase) % 1.6) / 1.6;
        pulse.scale.setScalar(1 + k * 1.6);
        pulse.material.opacity = 0.6 * (1 - k);
      });

      if (state.routeGroup) {
        const { curves, comet } = state.routeGroup.userData;
        comet.position.copy(curves.getPointAt((t * 0.12) % 1));
      }

      if (pointer.x <= 1) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(markers.children, true);
        let pin = hits[0]?.object || null;
        while (pin && !pin.userData.city) pin = pin.parent;
        setHover(pin);
        if (pin && tooltipRef.current) {
          pin.getWorldPosition(worldPos).project(camera);
          const rect = renderer.domElement;
          tooltipRef.current.style.left = `${((worldPos.x + 1) / 2) * rect.clientWidth}px`;
          tooltipRef.current.style.top = `${((1 - worldPos.y) / 2) * rect.clientHeight}px`;
        }
      }

      renderer.render(scene, camera);
    }
    renderer.domElement.style.cursor = "grab";
    animate();

    let lastW = wrap.clientWidth;
    let lastH = wrap.clientHeight;
    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = wrap;
      // setSize resets the drawing buffer, so skip no-op calls and repaint
      // right away instead of waiting for the next animation frame.
      if (!w || !h || (w === lastW && h === lastH)) return;
      lastW = w;
      lastH = h;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      frameCamera();
      renderer.render(scene, camera);
    });
    resize.observe(wrap);

    const visibility = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
    });
    visibility.observe(wrap);

    return () => {
      cancelAnimationFrame(state.raf);
      resize.disconnect();
      visibility.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      disposeObject(scene);
      renderer.dispose();
      renderer.domElement.remove();
      sceneRef.current = null;
    };
  }, []);

  // Pins follow the `cities` prop
  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;
    state.hovered = null;
    state.markers.children.slice().forEach((pin) => {
      state.markers.remove(pin);
      disposeObject(pin);
    });
    cities
      .filter((c) => c.latitude != null && c.longitude != null)
      .forEach((city) => state.markers.add(buildPin(city)));
    state.renderNow(); // keep the canvas current even when rAF is throttled
  }, [cities, failed]);

  // Route arc follows the `route` prop
  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;
    if (state.routeGroup) {
      state.mapInner.remove(state.routeGroup);
      disposeObject(state.routeGroup);
      state.routeGroup = null;
    }
    if (route && route.length >= 2) {
      state.routeGroup = buildRoute(route);
      state.mapInner.add(state.routeGroup);
    }
    state.renderNow();
  }, [route, failed]);

  if (failed) {
    return (
      <div className="map3d-canvas-wrap map3d-fallback">
        <Logo variant="icon" height={90} color="white" />
        <p>3D view isn't supported on this device — explore the destinations below instead.</p>
      </div>
    );
  }

  return (
    <div className="map3d-canvas-wrap" ref={wrapRef}>
      <div className="map3d-tooltip" ref={tooltipRef} />
      <div className="map3d-hint">Drag to look around · tap a pin to explore</div>
    </div>
  );
}
