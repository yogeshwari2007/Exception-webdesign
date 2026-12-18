"use client";

import React, { useEffect, useRef, useState } from "react";

type CursorState = "default" | "button" | "link" | "card" | "hidden";

function detectCursorState(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) return "default";

  // Preserve 100% native cursor & text selection inside Signal Terminal and form controls
  if (
    target.closest(
      '#signal-terminal-panel, input, textarea, select, [contenteditable="true"]'
    )
  ) {
    return "hidden";
  }

  // Interactive speaker flip cards (detected via existing .flip-perspective class)
  if (target.closest(".flip-perspective")) {
    return "card";
  }

  // Action buttons & interactive tab/radio controls
  if (target.closest('button, [role="button"], [role="tab"], [role="radio"]')) {
    return "button";
  }

  // Navigable links
  if (target.closest("a[href]")) {
    return "link";
  }

  return "default";
}

/**
 * Precision custom cursor tailored to TS//27.
 * - Active ONLY on fine-pointer desktop devices (`hover: hover` + `pointer: fine`)
 *   and respects `prefers-reduced-motion: reduce`.
 * - Zero React re-renders during pointer movement: uses direct transform writes in RAF.
 * - Central sharp signal-orange dot tracks instantaneously; thin outer ring follows
 *   with restrained, fluid smoothing.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncEnabled = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };

    syncEnabled();
    pointerQuery.addEventListener("change", syncEnabled);
    motionQuery.addEventListener("change", syncEnabled);
    return () => {
      pointerQuery.removeEventListener("change", syncEnabled);
      motionQuery.removeEventListener("change", syncEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("has-custom-cursor");
      return;
    }

    document.documentElement.classList.add("has-custom-cursor");

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) {
      return () => {
        document.documentElement.classList.remove("has-custom-cursor");
      };
    }

    let pointerX = -100;
    let pointerY = -100;
    let ringX = -100;
    let ringY = -100;
    let hasMoved = false;
    let isInside = true;
    let currentState: CursorState = "default";
    let rafId = 0;

    const applyVisibility = (visible: boolean) => {
      dot.dataset.visible = visible ? "true" : "false";
      ring.dataset.visible = visible ? "true" : "false";
    };

    const applyState = (next: CursorState) => {
      if (next === currentState) return;
      currentState = next;
      dot.dataset.state = next;
      ring.dataset.state = next;
    };

    const startLoop = () => {
      if (rafId) return;
      const tick = () => {
        const dx = pointerX - ringX;
        const dy = pointerY - ringY;

        ringX += dx * 0.2;
        ringY += dy * 0.2;

        dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

        if (Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          ringX = pointerX;
          ringY = pointerY;
          ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
          rafId = 0;
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      pointerX = e.clientX;
      pointerY = e.clientY;
      isInside = true;

      if (!hasMoved) {
        hasMoved = true;
        ringX = pointerX;
        ringY = pointerY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      const nextState = detectCursorState(e.target);
      applyState(nextState);
      applyVisibility(nextState !== "hidden");
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      ring.dataset.pressed = "true";
      dot.dataset.pressed = "true";
    };

    const onPointerUp = () => {
      ring.dataset.pressed = "false";
      dot.dataset.pressed = "false";
    };

    const onMouseLeave = () => {
      isInside = false;
      applyVisibility(false);
    };

    const onMouseEnter = () => {
      if (!hasMoved) return;
      isInside = true;
      applyVisibility(currentState !== "hidden");
    };

    // Re-evaluate hovered element smoothly when scrolling under a stationary pointer
    const onScrollOrResize = () => {
      if (!hasMoved || !isInside) return;
      const el = document.elementFromPoint(pointerX, pointerY);
      const nextState = detectCursorState(el);
      applyState(nextState);
      applyVisibility(nextState !== "hidden");
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="ts-cursor-layer">
      <div
        ref={ringRef}
        className="ts-cursor-ring"
        data-state="default"
        data-visible="false"
        data-pressed="false"
      />
      <div
        ref={dotRef}
        className="ts-cursor-dot"
        data-state="default"
        data-visible="false"
        data-pressed="false"
      />
    </div>
  );
}
