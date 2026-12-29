import { useEffect, type RefObject } from "react";

/** A finger that moves less than this is a tap on a link, not a swipe. */
const TAP_SLOP = 8;
/** How quickly a flick slows down (ms). */
const GLIDE = 325;

/**
 * Lets a finger drag a row that moves by a looping CSS animation from translateX(0) to -50%.
 * The finger seeks that same animation, so the row never reaches an end and carries on by
 * itself, at its usual speed, from wherever it was left. Without the animation (reduced
 * motion) it does nothing and the row scrolls natively.
 */
export function useSwipeMarquee(track: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const row = track.current;
    const area = row?.parentElement;
    if (!row || !area) return;
    let finger: number | null = null;
    let startX = 0, lastX = 0, lastTime = 0, speed = 0, swiped = false, frame = 0;

    const move = (dx: number) => {
      const animation = row.getAnimations?.()[0];
      const duration = Number(animation?.effect?.getComputedTiming().duration);
      const loop = row.offsetWidth / 2;
      if (!animation || !duration || !loop) return;
      const time = Number(animation.currentTime ?? 0) - (dx / loop) * duration;
      animation.currentTime = ((time % duration) + duration) % duration;
    };
    const release = () => row.classList.remove("is-held");
    const glide = (previous: number) => {
      frame = requestAnimationFrame(now => {
        const elapsed = Math.max(0, now - previous);
        move(speed * elapsed);
        speed *= Math.exp(-elapsed / GLIDE);
        if (Math.abs(speed) > 0.02) glide(now); else release();
      });
    };

    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || finger !== null) return;
      cancelAnimationFrame(frame);
      finger = event.pointerId;
      startX = lastX = event.clientX;
      lastTime = event.timeStamp;
      speed = 0;
      swiped = false;
      row.classList.add("is-held");
    };
    const drag = (event: PointerEvent) => {
      if (event.pointerId !== finger) return;
      if (!swiped && Math.abs(event.clientX - startX) < TAP_SLOP) return;
      swiped = true;
      const dx = event.clientX - lastX;
      const elapsed = event.timeStamp - lastTime;
      if (elapsed > 0) speed = 0.7 * (dx / elapsed) + 0.3 * speed;
      lastX = event.clientX;
      lastTime = event.timeStamp;
      move(dx);
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== finger) return;
      finger = null;
      // A finger that rested before lifting does not throw the row.
      if (event.type === "pointerup" && swiped && event.timeStamp - lastTime < 80) glide(performance.now());
      else release();
    };
    const click = (event: MouseEvent) => {
      if (!swiped) return;
      swiped = false;
      event.preventDefault();
      event.stopPropagation();
    };

    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", drag);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", up);
    area.addEventListener("click", click, true);
    return () => {
      cancelAnimationFrame(frame);
      release();
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointermove", drag);
      area.removeEventListener("pointerup", up);
      area.removeEventListener("pointercancel", up);
      area.removeEventListener("click", click, true);
    };
  }, [track]);
}
