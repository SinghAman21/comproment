"use client";

import { ChevronDown } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "./motion.css";
import { track } from "./track";


// Folder routes can remount the sidebar. Carry only the outgoing tip position.
let outgoing: { key: string; height: number; time: number } | undefined;

function Guide({ children, continuityKey }: { children: ReactNode; continuityKey?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const line = ref.current!;
    return () => {
      if (continuityKey) {
        outgoing = { key: continuityKey, height: line.getBoundingClientRect().height, time: performance.now() };
      }
    };
  }, [continuityKey]);

  useLayoutEffect(() => {
    const line = ref.current!;
    const list = line.parentElement!;
    const current = list.querySelector('[aria-current="page"]');
    let handoff: number | undefined;
    if (continuityKey && outgoing?.key === continuityKey) {
      if (performance.now() - outgoing.time < 1000) handoff = outgoing.height;
      outgoing = undefined;
    }

    function measure() {
      const row = current?.getBoundingClientRect();
      const end = row ? row.top - list.getBoundingClientRect().top + row.height / 2 : 0;
      if (handoff === undefined && Math.abs(parseFloat(line.style.height) - end) < .01) return;
      const visible = Math.max(0, line.getBoundingClientRect().bottom - list.getBoundingClientRect().top);
      const from = handoff ?? (line.style.height ? visible : end);
      handoff = undefined;
      line.getAnimations().forEach(animation => animation.cancel());
      line.style.height = end + "px";
      const distance = end - from;
      if (Math.abs(distance) < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Slide the intact curve past the list’s clipped top edge.
      if (!current) {
        line.animate([
          { height: from + "px", transform: "translateY(0)" },
          { height: from + "px", transform: "translateY(calc(-100% - 2px))" },
        ], { duration: 200, easing: "cubic-bezier(.4, 0, .7, 1)" });
        return;
      }

      const kick = Math.sign(distance) * Math.min(4, Math.abs(distance) * .09);
      line.animate([
        { height: from + "px", easing: "ease-out" },
        { height: Math.max(0, from - kick) + "px", offset: .16, easing: "cubic-bezier(.32,0,.18,1)" },
        { height: Math.max(0, end + kick * .75) + "px", offset: .72, easing: "ease-in-out" },
        { height: end + "px" },
      ], 410);
    }

    measure();
    const observer = new ResizeObserver(measure);
    for (const child of list.children) {
      if (child !== line) observer.observe(child);
    }
    return () => observer.disconnect();
  });

  return <div>{children}<span className="ms-guide" aria-hidden ref={ref} /></div>;
}

export function MotionGroup({ label, children, continuityKey, defaultOpen = true }: {
  label: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  continuityKey?: string;
}) {
  const target = useId();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <button type="button" className="ms-row" aria-expanded={open} aria-controls={target}
        onPointerMove={track} onClick={() => setOpen(value => !value)}>
        {label}
        <span className="ms-arrow"><ChevronDown size={20} aria-hidden /></span>
      </button>
      <div id={target} className="ms-children" inert={!open} aria-hidden={!open}>
        <Guide continuityKey={continuityKey}>{children}</Guide>
      </div>
    </>
  );
}
