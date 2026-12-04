import { useEffect, useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { HALL, SLOTS, roomIndexAt } from './layout';
import { angleDiff, collide, planRoute, type Point } from './navigation';
import { useVisitStore } from './useVisitStore';

const FORWARD = new Set(['KeyW', 'ArrowUp']);
const BACK = new Set(['KeyS', 'ArrowDown']);
const MOVE_CODES = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight',
]);

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * Le visiteur : déplacement à la première personne (clavier, glisser, molette, clic au sol),
 * collisions, léger balancement de la marche et trajets de la visite guidée.
 */
export function Rig({ reduce }: { reduce: boolean }) {
  const { camera, gl } = useThree();
  const pos = useRef(new THREE.Vector2());
  const look = useRef({ yaw: 0, pitch: 0 });
  const vel = useRef(new THREE.Vector2());
  const wheel = useRef(0);
  const keys = useRef(new Set<string>());
  const route = useRef<Point[]>([]);
  const bob = useRef(0);
  const tick = useRef(0);

  useLayoutEffect(() => {
    const { pose } = useVisitStore.getState();
    pos.current.set(pose.x, pose.z);
    look.current.yaw = pose.yaw;
    look.current.pitch = 'pitch' in pose && typeof pose.pitch === 'number' ? pose.pitch : 0;
    camera.rotation.order = 'YXZ';
  }, [camera]);

  // Visite guidée : à chaque nouvelle destination, on calcule l'itinéraire.
  useEffect(
    () =>
      useVisitStore.subscribe((s, prev) => {
        if (s.target === prev.target) return;
        if (!s.target) {
          route.current = [];
          return;
        }
        const from = { x: pos.current.x, z: pos.current.y };
        route.current = planRoute(from, s.target);
        vel.current.set(0, 0);
        if (reduce) {
          // Mouvement réduit : on se rend directement devant l'œuvre, sans travelling.
          pos.current.set(s.target.x, s.target.z);
          if (s.target.yaw !== undefined) look.current.yaw = s.target.yaw;
          look.current.pitch = s.target.pitch ?? 0;
          route.current = [];
          const id = s.target.id;
          queueMicrotask(() => {
            useVisitStore.getState().goTo(null);
            if (id) useVisitStore.getState().setNear(id);
          });
        }
      }),
    [reduce],
  );

  // Clavier (ZQSD / WASD selon la position physique des touches, et flèches).
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector('dialog[open]')) return;
      if (!MOVE_CODES.has(e.code)) return;
      keys.current.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
      if (!e.code.startsWith('Shift') && useVisitStore.getState().target) useVisitStore.getState().goTo(null);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const clear = () => keys.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, []);

  // Glisser pour regarder autour de soi, molette pour avancer.
  useEffect(() => {
    const el = gl.domElement;
    let active = false;
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      active = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!active) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 4) return;
      const k = e.pointerType === 'touch' ? 0.005 : 0.0034;
      look.current.yaw += dx * k;
      look.current.pitch = THREE.MathUtils.clamp(look.current.pitch + dy * k, -0.6, 0.6);
      el.style.cursor = 'grabbing';
      if (useVisitStore.getState().target) useVisitStore.getState().goTo(null);
    };
    const onUp = () => {
      active = false;
      el.style.cursor = '';
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheel.current = THREE.MathUtils.clamp(wheel.current - e.deltaY * 0.006, -7, 7);
      if (useVisitStore.getState().target) useVisitStore.getState().goTo(null);
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
      el.style.cursor = '';
    };
  }, [gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const store = useVisitStore.getState();
    const k = keys.current;
    const v = store.virtual;
    const has = (set: Set<string>) => [...set].some((c) => k.has(c));
    const fwd = (has(FORWARD) || v.has('forward') ? 1 : 0) - (has(BACK) || v.has('back') ? 1 : 0);
    const strafe = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0);
    const turn =
      (k.has('ArrowLeft') || k.has('KeyQ') || v.has('left') ? 1 : 0) -
      (k.has('ArrowRight') || k.has('KeyE') || v.has('right') ? 1 : 0);
    const run = k.has('ShiftLeft') || k.has('ShiftRight');

    const L = look.current;
    L.yaw += turn * 1.8 * dt;
    const fx = -Math.sin(L.yaw);
    const fz = -Math.cos(L.yaw);
    const rx = Math.cos(L.yaw);
    const rz = -Math.sin(L.yaw);

    let dx = 0;
    let dz = 0;
    const manual = fwd !== 0 || strafe !== 0;
    if (manual && store.target) store.goTo(null);
    const speed = run ? 6.5 : 3.3;
    const len = Math.hypot(fwd, strafe) || 1;
    const wantX = ((fx * fwd + rx * strafe) / len) * (manual ? speed : 0);
    const wantZ = ((fz * fwd + rz * strafe) / len) * (manual ? speed : 0);
    const blend = 1 - Math.exp(-dt * 9);
    vel.current.x += (wantX - vel.current.x) * blend;
    vel.current.y += (wantZ - vel.current.y) * blend;
    wheel.current *= Math.exp(-dt * 4);
    if (Math.abs(wheel.current) < 0.01) wheel.current = 0;
    dx = (vel.current.x + fx * wheel.current) * dt;
    dz = (vel.current.y + fz * wheel.current) * dt;

    const p = pos.current;
    let moving = Math.hypot(dx, dz) / Math.max(dt, 1e-4);

    if (store.target && !manual) {
      // Travelling de la visite guidée.
      const t = store.target;
      if (route.current.length === 0) route.current = [{ x: t.x, z: t.z }];
      const wp = route.current[0];
      const wx = wp.x - p.x;
      const wz = wp.z - p.y;
      const dist = Math.hypot(wx, wz);
      let remaining = dist;
      for (let i = 1; i < route.current.length; i++) {
        const a = route.current[i - 1];
        const b = route.current[i];
        remaining += Math.hypot(b.x - a.x, b.z - a.z);
      }
      const travel = THREE.MathUtils.clamp(remaining * 2.1, 0.7, 11);
      const step = Math.min(dist, travel * dt);
      if (dist > 1e-4) {
        p.x += (wx / dist) * step;
        p.y += (wz / dist) * step;
      }
      if (dist - step < 0.01) route.current.shift();
      moving = step / Math.max(dt, 1e-4);
      const heading = dist > 1e-3 ? Math.atan2(-wx, -wz) : L.yaw;
      const desired = remaining > 2.4 || t.yaw === undefined ? heading : t.yaw;
      L.yaw += angleDiff(L.yaw, desired) * (1 - Math.exp(-dt * 3.2));
      const wantPitch = remaining > 2.4 ? 0 : (t.pitch ?? 0);
      L.pitch += (wantPitch - L.pitch) * (1 - Math.exp(-dt * 3));
      const settled = t.yaw === undefined || Math.abs(angleDiff(L.yaw, t.yaw)) < 0.015;
      if (route.current.length === 0 && settled) {
        if (t.yaw !== undefined) L.yaw = t.yaw;
        if (t.pitch !== undefined) L.pitch = t.pitch;
        store.goTo(null);
        if (t.id) store.setNear(t.id);
      }
    } else if (dx !== 0 || dz !== 0) {
      const [nx, nz] = collide(p.x, p.y, p.x + dx, p.y + dz);
      p.set(nx, nz);
    }

    // Balancement de la marche (désactivé si l'on réduit les animations).
    if (!reduce && moving > 0.3) bob.current += dt * Math.min(moving, 6) * 2.4;
    const bobY = reduce ? 0 : Math.sin(bob.current) * 0.035 * Math.min(1, moving / 3);
    camera.position.set(p.x, HALL.eye + bobY, p.y);
    camera.rotation.set(L.pitch, L.yaw, 0, 'YXZ');

    // Œuvre la plus proche, salle courante, position pour le plan (≈ 8 fois par seconde).
    tick.current += dt;
    if (tick.current > 0.12) {
      tick.current = 0;
      if (!store.target) {
        let best: string | null = null;
        let bestScore = Infinity;
        for (const slot of SLOTS) {
          const ox = slot.x - p.x;
          const oz = slot.z - p.y;
          const d = Math.hypot(ox, oz);
          if (d > 7.2) continue;
          const facing = (ox * fx + oz * fz) / (d || 1);
          if (facing < 0.6) continue;
          const score = d - facing * 3;
          if (score < bestScore) {
            bestScore = score;
            best = slot.exhibit.id;
          }
        }
        store.setNear(best);
      }
      store.setRoom(roomIndexAt(p.y));
      const prev = store.pose;
      if (Math.abs(prev.x - p.x) > 0.02 || Math.abs(prev.z - p.y) > 0.02 || Math.abs(prev.yaw - L.yaw) > 0.01) {
        store.setPose({ x: p.x, z: p.y, yaw: L.yaw });
      }
    }
  });

  return null;
}
