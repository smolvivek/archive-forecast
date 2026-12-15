"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.08, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);

    // Scroll velocity -> a small skewY on photo columns (capped at +/-1.5deg), eased back to 0 when scrolling stops.
    const photos = gsap.utils.toArray<HTMLElement>(".look-photo");
    const skewTo = gsap.quickTo(photos, "skewY", { duration: 0.45, ease: "power3.out" });
    let idle: ReturnType<typeof setTimeout>;
    lenis.on("scroll", ({ velocity }: { velocity: number }) => {
      skewTo(gsap.utils.clamp(-1.5, 1.5, velocity * 0.06));
      clearTimeout(idle);
      idle = setTimeout(() => skewTo(0), 120);
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      clearTimeout(idle);
      skewTo(0);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
