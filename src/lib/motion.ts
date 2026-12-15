import { gsap } from "gsap";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Paper-depth: the page behind a drawer recedes slightly, like a sheet pushed back on a desk. */
export function paperDepth(open: boolean) {
  const el = document.getElementById("top");
  if (!el || reduced()) return;
  if (open) {
    el.dataset.depth = "1";
    gsap.set(el, { transformOrigin: `50% ${window.scrollY + window.innerHeight / 2}px`, overflow: "clip" });
    gsap.to(el, { scale: 0.985, borderRadius: 12, duration: 0.5, ease: "power3.out", overwrite: "auto" });
  } else if (el.dataset.depth) {
    delete el.dataset.depth;
    gsap.to(el, { scale: 1, borderRadius: 0, duration: 0.4, ease: "power3.inOut", overwrite: "auto", clearProps: "transform,borderRadius,overflow,transformOrigin" });
  }
}

/** Staggered reveal of a drawer's direct children, after the slide-in has started. */
export function staggerIn(dialog: HTMLElement) {
  if (reduced()) return;
  gsap.fromTo(Array.from(dialog.children), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.05, delay: 0.15, clearProps: "opacity,visibility,transform" });
}
