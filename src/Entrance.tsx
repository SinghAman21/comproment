import { useLayoutEffect, useRef, useState } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));

export default function Entrance() {
  const [playing, setPlaying] = useState(
    () =>
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !sessionStorage.getItem("introduced") &&
      !location.hash &&
      !scrollY,
  );
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!playing) return;
    const scene = stage.current!;
    const logo = document.querySelector<HTMLElement>(".logo")!;
    const mark = logo.querySelector("img")!;
    const word = logo.querySelector("span")!;
    const target = mark.getBoundingClientRect();
    const midX = innerWidth / 2,
      midY = innerHeight / 2;
    let zoom = 1,
      centerLeft = 0;
    const cube = scene.querySelector("svg")!;
    const front = cube.querySelector("rect")!;
    const sides = cube.querySelectorAll("path");
    const board = scene.querySelector<HTMLElement>(".board")!;
    const shadow = scene.querySelector<HTMLElement>(".shadow")!;
    const size = Math.min(innerWidth / 10, innerHeight / 7, 96);
    const edge = innerWidth / 2 + size * 0.18;
    const floor = innerHeight * 0.39;
    board.style.left = edge + "px";
    board.style.top = floor + "px";
    const start = performance.now();
    function finish() {
      sessionStorage.setItem("introduced", "1");
      setPlaying(false);
    }
    let frame = 0;
    function draw(now: number) {
      const time = (now - start) / 1000;
      if (time >= 3) return finish();
      const fall = clamp((time - 1.25) / 0.55);
      const glide = smooth((time - 2.32) / 0.68);
      const roll = clamp(time / 1.25) * 5;
      // Measure after the roll so the webfont has had time to load.
      if (time >= 1.25 && !centerLeft) {
        zoom = Math.min(2.7, (innerWidth * 0.82) / logo.offsetWidth);
        centerLeft = midX - (logo.offsetWidth * zoom) / 2;
      }
      const caught = fall === 1;
      if (fall > 0) {
        const settle = clamp((time - 1.8) / 0.24);
        const kick = Math.sin(settle * 2 * Math.PI) * (1 - settle) ** 2 * 16;
        const dx = (centerLeft - target.left) * (1 - glide);
        const dy = (midY - target.top - target.height / 2) * (1 - glide) + kick;
        logo.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${zoom + (1 - zoom) * glide})`;
        logo.style.visibility = "visible";
        const enter = smooth((time - 1.59) / 0.28);
        word.style.opacity = String(enter);
        word.style.transform = `translateX(${((1 - enter) * midX) / zoom}px)`;
        mark.style.visibility = caught ? "visible" : "hidden";
      }
      if (caught) {
        cube.style.visibility = "hidden";
        scene.style.opacity = String(1 - glide);
        frame = requestAnimationFrame(draw);
        return;
      }
      const step = Math.min(4, Math.floor(roll));
      const phase = roll - step;
      // Pivot around the lower leading corner until the block clears the edge.
      const a = (phase * Math.PI) / 2;
      const x = edge + (4 - step + (Math.cos(a) - Math.sin(a)) / 2) * size;
      const y = floor - ((Math.cos(a) + Math.sin(a)) * size) / 2;
      const angle = ((roll + 3 * fall) * -Math.PI) / 2;
      const depth = 0.44 + 0.56 * fall;
      const skew = 0.5 * fall;
      const lift = 0.24 + 0.26 * fall;
      const turn = smooth(fall);
      const scale = size + ((target.width * zoom) / 2 - size) * turn;
      const cx = x + size * 0.22;
      const cy = y - size * 0.12;
      const left = cx + (centerLeft + (target.width * zoom) / 2 - cx) * turn;
      const top = cy + (midY - cy) * fall ** 2;
      cube.style.transform = `translate3d(${left}px,${top}px,0) scale(${scale / 100})`;
      const cos = Math.cos(angle),
        sin = Math.sin(angle);
      const matrix = [
        cos,
        sin + skew * cos,
        -sin,
        cos - skew * sin,
        -depth * 50,
        lift * 50,
      ];
      front.setAttribute("transform", "matrix(" + matrix.join(" ") + ")");
      const points = [
        [-50, -50],
        [50, -50],
        [50, 50],
        [-50, 50],
      ].map(([u, v]) => [
        matrix[0] * u + matrix[2] * v + matrix[4],
        matrix[1] * u + matrix[3] * v + matrix[5],
      ]);
      sides.forEach((side, i) => {
        const [x1, y1] = points[i === 4 ? 1 : i],
          [x2, y2] = points[i === 4 ? 2 : (i + 1) % 4];
        const dx = x2 - x1,
          dy = y2 - y1;
        const visible = dx * lift + dy * depth > 0;
        const from = i === 4 ? 5 / 12 : 0,
          to = i === 4 ? 7 / 12 : 1;
        side.setAttribute(
          "d",
          visible
            ? `M${x1 + dx * from} ${y1 + dy * from}l${depth * 100} ${-lift * 100}l${dx * (to - from)} ${dy * (to - from)}l${-depth * 100} ${lift * 100}Z`
            : "",
        );
      });
      shadow.style.transform = `translateX(${x - edge}px) scaleX(${1 - 0.3 * Math.sin(2 * a)})`;
      board.style.transform = `translateY(${-(fall ** 2) * innerHeight * 0.7}px)`;
      board.style.opacity = String(1 - smooth(fall * 1.4));
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    const events = new AbortController();
    for (const event of ["resize", "keydown", "pointerdown", "wheel", "scroll"])
      window.addEventListener(event, finish, { signal: events.signal });
    return () => {
      for (const el of [logo, mark, word]) el.removeAttribute("style");
      events.abort();
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  return (
    playing && (
      <div ref={stage} className="entrance" aria-hidden="true">
        <div className="board">
          <div className="shadow-clip">
            <div className="shadow" />
          </div>
        </div>
        <svg viewBox="-150 -150 300 300">
          <path fill="#ff591e" />
          <path fill="#51524e" />
          <path fill="#ff591e" />
          <path fill="#51524e" />
          <path fill="#fdfdfa" />
          <rect x="-50" y="-50" width="100" height="100" fill="#191a18" />
        </svg>
      </div>
    )
  );
}
