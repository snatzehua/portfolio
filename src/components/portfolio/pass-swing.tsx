"use client";

import { useEffect, useRef, type ReactNode } from "react";

/*
 * The row of hooks, with physics (author request, 14 December 2026; it was one fixed swing whatever the push). Each
 * pass swings about its hook ([data-swing], transform-origin at the hook) as a damped pendulum, and the mouse pointer
 * striking it gives it a kick in proportion to how fast the pointer was moving across it, so a slow pass barely stirs
 * it, a quick flick sends it swinging, and hitting one already in motion adds to or checks its swing. Only the swing
 * moves; the wall and hook don't react. Mouse only: nothing happens on touch screens (hover: none) or with reduced
 * motion. Nothing in a pass is focusable, so there is no keyboard equivalent to match.
 *
 * The model, per pass (angle θ in degrees, clockwise positive as CSS rotate is; ω its angular velocity in °/s):
 *   θ'' = −ω₀² θ − 2ζω₀ θ'      a damped pendulum, natural period PERIOD, damping ratio DAMPING
 * stepped with semi-implicit Euler in fixed SUBSTEP slices, once a frame while anything moves, and then not at all: at
 * rest a pass has no transform, so its logo stays pixel-aligned.
 * A strike: when the pointer comes into a pass's sleeve ([data-pass]) its horizontal speed v (px/s, from the last
 * VELOCITY_WINDOW ms of pointer movement) is compared with the speed the card's middle is already moving at, and the
 * difference becomes an instant change of ω (Δω = −KICK × relative speed). Moving right carries the card's foot right,
 * which is an anticlockwise, negative, turn. Vertical movement doesn't turn a pendulum hanging straight down, so only
 * the horizontal speed counts. The angle is held within MAX_ANGLE.
 * A twist (author request, the same day: "minor rotation" of the card): a lanyard pass struck sideways also turns a
 * little on its strap. The sleeve ([data-pass]) carries a second, slower and more damped oscillator about its
 * vertical axis (rotateY, seen in a TWIST_PERSPECTIVE, pivoting at the clasp), kicked by the same strike at a fraction
 * of the swing's strength and held within MAX_TWIST. (At first it peaked near 3° seen from 700px, which changed the
 * edges by about a pixel and couldn't be seen; then about 30°, which was
 * too much; then 8–11° (at most 14°); then 5°; now, at
 * the author's request, about 7–8° from a flick, at most 8°, seen from 380px.)
 * Scrolling (author request, 15 December 2026): scrolling stirs every pass in the row, each its own way, and it
 * follows the scroll's acceleration, as a hanging thing follows its wall's: a flick swings them as it starts and again
 * as it stops, an abrupt stop harder than an eased one, and a long steady scroll adds nothing once it is under way.
 * While the page scrolls (and for a few frames after), the scroll position is sampled once a frame, its velocity
 * smoothed (VELOCITY_SMOOTHING) and held within MAX_SCROLL_SPEED (so a jump to an anchor or Home/End doesn't fling
 * them), and each frame's change in that velocity kicks every pass by SCROLL_KICK (swing) and SCROLL_TWIST (twist)
 * times its own random factor. Each gesture (scrolling after a pause longer than GESTURE_GAP) draws fresh factors, a
 * direction and a strength between SCROLL_MIN and 1, so neighbours swing out of step and no two gestures look alike.
 * (A real pendulum doesn't swing sideways when its wall moves up and down: the sideways swing is a chosen effect.)
 * Same gating as the pointer strikes.
 * Settling: a pass is snapped to rest only once its motion is too small to see, and the swing and sleeve keep their
 * compositing layer at rest (will-change in home-passes.css), so the card's text doesn't jump as it stops.
 */
const PERIOD = .95; // s: a short pass on a short strap
const DAMPING = .28; // fraction of critical damping: a hard push settles in about one visible swing (raised three times, the last by the author, 20 December 2026)
const OMEGA0 = (2 * Math.PI) / PERIOD;
const STIFFNESS = OMEGA0 * OMEGA0; // per s², on degrees
const FRICTION = 2 * DAMPING * OMEGA0; // per s
const ARM = 110; // px from the hook to the middle of the card, where the pointer strikes it
const KICK = .042; // °/s of swing per px/s of relative pointer speed: 1000px/s peaks at about 6° (raised with the damping, author, 20 December 2026)
const MAX_ANGLE = 18; // °
const MIN_KICK = 1.5; // °/s: slower strikes (a pointer drifting in) are ignored
const VELOCITY_WINDOW = 80; // ms
const SUBSTEP = 1 / 240; // s
const MAX_FRAME = 1 / 20; // s: after a stalled frame, don't leap
const REST_ANGLE = .03; // °: below this the last of a swing can't be seen (under .1px at the card's foot), so it stops there
const REST_SPEED = .5; // °/s
const TWIST_PERIOD = 1.35; // s: a strap twists more slowly than the pass swings
const TWIST_DAMPING = .35; // raised with the swing's
const TWIST_STIFFNESS = ((2 * Math.PI) / TWIST_PERIOD) ** 2;
const TWIST_FRICTION = 2 * TWIST_DAMPING * ((2 * Math.PI) / TWIST_PERIOD);
const TWIST_KICK = .0145; // °/s of twist per px/s: a flick turns it about 7–8°
const MAX_TWIST = 8; // °
const TWIST_PERSPECTIVE = 380; // px: close enough that the near edge visibly grows and the far edge shrinks
const SCROLL_KICK = .019; // °/s of swing per px/s change in scroll speed, times the pass's factor: a quick flick swings it about 1.5° (halved, author, 15 December 2026; raised with the damping, 20 December 2026)
const SCROLL_TWIST = .006; // °/s of twist per px/s change in scroll speed, times the pass's own twist factor
const SCROLL_MIN = .35; // the weakest a pass's random factor can be
const MAX_SCROLL_SPEED = 3000; // px/s
const VELOCITY_SMOOTHING = .4; // of the gap to each frame's measured speed closed per frame
const SETTLE_FRAMES = 6; // frames without movement before sampling stops (the last of them carry the stop's kick)
const GESTURE_GAP = 220; // ms without scrolling that ends a gesture

type Motion = { sleeve: HTMLElement; angle: number; speed: number; twist: number; twistSpeed: number };

export default function PassSwing({ className, children }: { className: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const row = list.current;
    if (!row) return;
    const allowed = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
    const moving = new Map<HTMLElement, Motion>();
    const samples: { x: number; t: number }[] = [];
    let frame = 0, last = 0;
    const factors = new Map<HTMLElement, { swing: number; twist: number }>();
    let scrollY = window.scrollY, lastScroll = -Infinity, sampler = 0, sampledAt = 0, velocity = 0, still = 0;
    const randomFactor = () => (Math.random() < .5 ? -1 : 1) * (SCROLL_MIN + (1 - SCROLL_MIN) * Math.random());
    const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };

    // The pointer's horizontal speed over the last few movements, in px/s.
    const pointerSpeed = (now: number) => {
      while (samples.length > 1 && now - samples[0].t > VELOCITY_WINDOW) samples.shift();
      if (samples.length < 2) return 0;
      const first = samples[0], newest = samples[samples.length - 1];
      const span = newest.t - first.t;
      return span > 0 ? ((newest.x - first.x) / span) * 1000 : 0;
    };

    const step = (time: number) => {
      let dt = Math.min(MAX_FRAME, (time - last) / 1000);
      last = time;
      while (dt > 1e-6) {
        const h = Math.min(SUBSTEP, dt);
        dt -= h;
        for (const motion of moving.values()) {
          motion.speed += (-STIFFNESS * motion.angle - FRICTION * motion.speed) * h;
          motion.angle += motion.speed * h;
          if (Math.abs(motion.angle) > MAX_ANGLE) { motion.angle = Math.sign(motion.angle) * MAX_ANGLE; motion.speed *= -.4; }
          motion.twistSpeed += (-TWIST_STIFFNESS * motion.twist - TWIST_FRICTION * motion.twistSpeed) * h;
          motion.twist += motion.twistSpeed * h;
          if (Math.abs(motion.twist) > MAX_TWIST) { motion.twist = Math.sign(motion.twist) * MAX_TWIST; motion.twistSpeed *= -.4; }
        }
      }
      for (const [swing, motion] of moving) {
        if (Math.abs(motion.angle) < REST_ANGLE && Math.abs(motion.speed) < REST_SPEED && Math.abs(motion.twist) < REST_ANGLE && Math.abs(motion.twistSpeed) < REST_SPEED) {
          swing.style.transform = "";
          motion.sleeve.style.transform = "";
          moving.delete(swing);
        } else {
          swing.style.transform = `rotate(${motion.angle.toFixed(3)}deg)`;
          motion.sleeve.style.transform = `perspective(${TWIST_PERSPECTIVE}px) rotateY(${motion.twist.toFixed(3)}deg)`;
        }
      }
      frame = moving.size ? requestAnimationFrame(step) : 0;
    };

    const track = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      samples.push({ x: event.clientX, t: event.timeStamp });
      if (samples.length > 32) samples.shift();
    };

    const strike = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !allowed.matches || !(event.target instanceof Element)) return;
      const pass = event.target.closest<HTMLElement>("[data-pass]");
      // Only coming into the sleeve from outside it, not moving between its parts.
      if (!pass || (event.relatedTarget instanceof Node && pass.contains(event.relatedTarget))) return;
      const swing = pass.closest<HTMLElement>("[data-swing]");
      if (!swing || !row.contains(swing)) return;
      track(event);
      const motion = moving.get(swing) ?? { sleeve: pass, angle: 0, speed: 0, twist: 0, twistSpeed: 0 };
      // The card's middle moves sideways at −ω·arm (a clockwise turn carries it left); the pointer's speed relative
      // to it is what transfers.
      const cardSpeed = -(motion.speed * Math.PI / 180) * ARM;
      const relative = pointerSpeed(event.timeStamp) - cardSpeed;
      const kick = -KICK * relative;
      if (Math.abs(kick) < MIN_KICK) return;
      motion.speed += kick;
      // Struck moving right, the near (left) edge is pushed back: a turn to the right, positive rotateY.
      motion.twistSpeed += TWIST_KICK * relative;
      moving.set(swing, motion);
      run();
    };

    // Kicks every pass by the change in scroll velocity, each times its own factor for this gesture.
    const shove = (change: number) => {
      for (const swing of row.querySelectorAll<HTMLElement>("[data-swing]")) {
        const sleeve = swing.querySelector<HTMLElement>("[data-pass]");
        if (!sleeve) continue;
        let factor = factors.get(swing);
        if (!factor) { factor = { swing: randomFactor(), twist: randomFactor() }; factors.set(swing, factor); }
        const motion = moving.get(swing) ?? { sleeve, angle: 0, speed: 0, twist: 0, twistSpeed: 0 };
        motion.speed += SCROLL_KICK * change * factor.swing;
        motion.twistSpeed += SCROLL_TWIST * change * factor.twist;
        moving.set(swing, motion);
      }
      run();
    };

    // Once a frame while the page scrolls: the scroll's velocity, smoothed, and its change since the last frame.
    const sample = (time: number) => {
      const dt = Math.min(MAX_FRAME, (time - sampledAt) / 1000);
      sampledAt = time;
      const y = window.scrollY, delta = y - scrollY;
      scrollY = y;
      still = delta ? 0 : still + 1;
      const measured = dt > 0 ? Math.max(-MAX_SCROLL_SPEED, Math.min(MAX_SCROLL_SPEED, delta / dt)) : velocity;
      const next = velocity + (measured - velocity) * VELOCITY_SMOOTHING;
      const change = next - velocity;
      velocity = next;
      if (allowed.matches && Math.abs(change) > 1) shove(change);
      if (still >= SETTLE_FRAMES && Math.abs(velocity) < 1) { velocity = 0; sampler = 0; return; }
      sampler = requestAnimationFrame(sample);
    };

    const stir = (event: Event) => {
      if (!allowed.matches) { scrollY = window.scrollY; return; }
      if (event.timeStamp - lastScroll > GESTURE_GAP) factors.clear();
      lastScroll = event.timeStamp;
      if (!sampler) { sampledAt = performance.now(); still = 0; sampler = requestAnimationFrame(sample); }
    };

    // Pointer speed is sampled across the whole window while the row is on screen, so a pointer that comes onto a pass
    // straight from outside the row still has a speed.
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        addEventListener("pointermove", track, { passive: true });
        scrollY = window.scrollY;
        addEventListener("scroll", stir, { passive: true });
      } else {
        removeEventListener("pointermove", track); removeEventListener("scroll", stir); samples.length = 0;
        cancelAnimationFrame(sampler); sampler = 0; velocity = 0;
      }
    });
    watch.observe(row);
    row.addEventListener("pointerover", strike);
    return () => {
      watch.disconnect();
      removeEventListener("pointermove", track);
      removeEventListener("scroll", stir);
      row.removeEventListener("pointerover", strike);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(sampler);
      for (const [swing, motion] of moving) { swing.style.transform = ""; motion.sleeve.style.transform = ""; }
    };
  }, []);

  return <ul ref={list} className={className}>{children}</ul>;
}
