import { useLayoutEffect, useRef } from "react";

// Both pages meet at the same viewport height, even on a scrolled landing page.
function cablePath(svg: SVGSVGElement, home: boolean) {
  const width = svg.clientWidth;
  const mobile = innerWidth <= 730;
  const seam =
    (mobile
      ? Math.min(410, innerHeight * 0.48)
      : innerWidth <= 915
        ? 145
        : 97) + (home ? scrollY : 0);
  const target = document.querySelector<SVGGraphicsElement>(
    home ? ".machine" : mobile ? ".inlet-left" : ".inlet-top",
  )!;
  const matrix = target.getScreenCTM()!;
  const jack = new DOMPoint(home ? 948 : 0, home ? 210 : 0).matrixTransform(
    matrix,
  );
  const x = jack.x;
  const y = jack.y + scrollY;

  if (home) {
    // Leave the jack and cross the page boundary horizontally, with a loose S in between.
    const slack = Math.min(
      (width - x) * 0.55,
      Math.max(width * 0.065, (width - 1300) * 0.6),
    );
    return `M${x} ${y} C${width - slack * 0.1} ${y} ${width - slack * 1.35} ${seam} ${width + 2} ${seam}`;
  }

  if (mobile) {
    return `M-2 ${seam} C${width * 0.04} ${seam} 0 ${y} ${x} ${y}`;
  }
  const radius = (y - seam) * 2;
  return `M-2 ${seam} H${x - radius} C${x - radius * 0.42} ${seam} ${x} ${seam} ${x} ${y}`;
}

export default function Wire({ home }: { home: boolean }) {
  const wire = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = wire.current!;
    const path = svg.querySelector("path")!;
    const draw = () => path.setAttribute("d", cablePath(svg, home));
    const observer = new ResizeObserver(draw);
    observer.observe(svg);
    observer.observe(document.querySelector(".hero")!);
    observer.observe(document.querySelector(home ? ".machine" : ".assembly")!);
    draw();
    const send = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const bit = svg
        .querySelector("defs .signal")!
        .cloneNode(true) as SVGGElement;
      const motion = bit.querySelector("animateMotion")!;
      motion.addEventListener("endEvent", () => bit.remove(), { once: true });
      svg.append(bit);
      motion.beginElement();
    };
    svg.addEventListener("signal", send);
    const start =
      !home || document.querySelector(".entrance")
        ? window.setTimeout(send, home ? 3300 : 280)
        : undefined;
    if (home) window.addEventListener("scroll", draw);
    return () => {
      clearTimeout(start);
      svg.removeEventListener("signal", send);
      window.removeEventListener("scroll", draw);
      observer.disconnect();
    };
  }, [home]);

  return (
    <svg ref={wire} className="wire" aria-hidden="true">
      <defs>
        <path id="cable" />
        <g className="signal">
          <animateMotion begin="indefinite" dur={home ? "0.82s" : "0.92s"}>
            <mpath href="#cable" />
          </animateMotion>
          <path
            d="M0 -21Q2 -3 19 0Q2 3 0 21Q-2 3 -19 0Q-2 -3 0 -21Z"
            fill="white"
            stroke="#ff591e"
            strokeWidth="2.5"
          />
        </g>
      </defs>
      <use href="#cable" stroke="var(--ink)" strokeWidth="1em" />
      <use href="#cable" stroke="var(--sheet)" strokeWidth=".76em" />
      <use
        href="#cable"
        stroke="var(--ink)"
        strokeWidth=".56em"
        strokeDasharray=".065em .205em"
      />
      <use href="#cable" stroke="var(--sheet)" strokeWidth=".21em" />
    </svg>
  );
}
