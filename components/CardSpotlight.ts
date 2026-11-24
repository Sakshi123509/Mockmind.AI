"use client";
import { useEffect } from "react";

export default function CardSpotlight() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".feature, .step");
    const move = (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.style.setProperty("--ry", `${(x / r.width - 0.5) * 10}deg`);
      el.style.setProperty("--rx", `${(y / r.height - 0.5) * -10}deg`);
    };
    const leave = (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    els.forEach((el) => {
      el.addEventListener("mousemove", move);
      el.addEventListener("mouseleave", leave);
    });
    return () => {
      els.forEach((el) => {
        el.removeEventListener("mousemove", move);
        el.removeEventListener("mouseleave", leave);
      });
    };
  }, []);
  return null;
}