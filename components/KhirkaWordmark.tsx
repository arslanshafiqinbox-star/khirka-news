"use client";

import { useEffect, useRef, useState } from "react";

const ORANGE = "#a33b32";
const WHITE = "#f0ece2";

const wordClass =
  "font-[family-name:var(--font-anton)] relative mx-auto mt-8 w-max max-w-[92vw] text-center text-[clamp(3.25rem,16vw,5.5rem)] leading-none font-normal tracking-[0.06em] uppercase md:absolute md:top-[22%] md:left-1/2 md:mt-0 md:-translate-x-1/2 md:text-[min(22vw,38vh)] md:tracking-[0.2em]";

export default function KhirkaWordmark() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduceMotion = useRef(false);
  const [seen, setSeen] = useState(false);
  const [base, setBase] = useState("transparent");
  const [overlay, setOverlay] = useState(WHITE);
  const [size, setSize] = useState("0% 100%");
  const [animate, setAnimate] = useState(false);
  const [stroke, setStroke] = useState(WHITE);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reduceMotion.current = true;
      setBase(WHITE);
      setSize("100% 100%");
      setSeen(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || reduceMotion.current) return;
    const timeout = window.setTimeout(() => {
      setBase("transparent");
      setOverlay(WHITE);
      wipe();
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [seen]);

  function wipe() {
    setAnimate(false);
    setSize("0% 100%");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAnimate(true);
        setSize("100% 100%");
      });
    });
  }

  function paint(color: string) {
    setAnimate(false);
    setBase(color);
    setOverlay(color);
    setSize("100% 100%");
    setStroke(color);
  }

  function onEnter() {
    paint(ORANGE);
  }

  function onLeave() {
    paint(WHITE);
  }

  return (
    <p
      ref={ref}
      className={wordClass}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        WebkitTextStroke: `2px ${stroke}`,
        backgroundColor: base,
        backgroundImage: `linear-gradient(${overlay}, ${overlay})`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "left center",
        backgroundSize: size,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent",
        transition: animate ? "background-size 1400ms ease-in-out" : "none",
      }}
    >
      Khirka
    </p>
  );
}
