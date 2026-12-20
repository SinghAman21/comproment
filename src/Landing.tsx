import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import Site from "./Site";
import "./landing.css";

const keys = [
  {
    name: "Preview",
    icon: "M-17 -24L20 9L3 10L-5 25Z",
    detail: "Expand a card to try the interaction without leaving the library.",
  },
  {
    name: "Prompt",
    icon: "M-22 -18L-5 0L-22 18 M0 18H22",
    detail:
      "Copy the component’s prompt and adapt it in your coding assistant.",
  },
  {
    name: "Source",
    icon: "M-15 -14L-30 0L-15 14M15 -14L30 0L15 14M6 -23L-6 23",
    detail:
      "Download a standalone React project with the TypeScript source and styles.",
  },
];
const repeat = (n: number) => Array.from({ length: n }, (_, i) => i);

function Chassis() {
  return (
    <g aria-hidden="true">
      <defs>
        <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M-1 1L1 -1 M0 4L4 0 M3 5L5 3" strokeWidth=".75" />
        </pattern>
        <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".68" fill="var(--ink)" stroke="none" />
        </pattern>
        <path id="coil" d="M-20 8C-44 -3 39 -8 20 1" />
        <path
          id="base"
          d="M261 293v51q0 10 12 10h579q14 0 21-10l63-114q3-5 3-12v-52Z"
        />
      </defs>
      <g strokeWidth=".7" opacity=".25">
        {repeat(11).map((i) => (
          <path key={i} d={`M-160 ${87 + i * 30}h1520`} />
        ))}
        {repeat(28).map((i) => (
          <path key={i} d={`M${i * 52 - 200} 407l220-390`} />
        ))}
      </g>
      <g strokeWidth="1" strokeDasharray="5 5" opacity=".65">
        <path d="M261 54V403M939 118v285M61 300H1160M600 10v408M85 159H1090" />
      </g>
      <path
        fill="url(#lines)"
        stroke="none"
        d="M260 332L193 380H877L940 268V208Z"
      />
      <rect x="899" y="192" width="57" height="36" rx="6" fill="var(--ink)" />
      {repeat(6).map((i) => (
        <path key={i} d={`M${927 + i * 5} 198v23`} stroke="var(--sheet)" />
      ))}
      <use href="#base" fill="var(--sheet)" />
      <path d="M867 298v52l7-8 63-113 2-63Z" fill="url(#lines)" />
      <path d="M261 330h601q6 0 12-9l65-116" />
      <path d="M261 337h601q6 0 12-9l65-116" />
      <path
        d="M261 333h601q6 0 12-9l65-116"
        strokeWidth="4"
        stroke="var(--orange)"
      />
      <path
        d="M264 286l66-118q5-9 16-9h583q15 0 8 14l-66 118q-5 9-17 9H272q-15 0-8-14Z"
        fill="var(--sheet)"
      />
      <path d="M283 289l67-119h567l-67 119Z" fill="url(#dots)" />
      {repeat(3).map((i) => (
        <g key={i} transform={`translate(${393 + 207 * i} 0)`}>
          <path fill="var(--sheet)" d="M-110 282l57-103H110L53 282Z" />
          <path fill="url(#lines)" d="M-110 282l57-103H110L53 282Z" />
          <path fill="var(--ink)" d="M-93 273l48-85H93L45 273Z" />
          <path fill="var(--sheet)" d="M-82 267l40-72H82L42 267Z" />
          <path d="M-57 258l30-54H57L27 258Z" fill="url(#dots)" />
          <ellipse cy="233" rx="35" ry="16" fill="var(--ink)" />
          <ellipse cy="231" rx="27" ry="12" fill="var(--sheet)" />
          <path d="M-105 354h117l-5 10q-2 4-7 4h-100Z" fill="var(--ink)" />
        </g>
      ))}
      {[
        [278, 288],
        [854, 288],
        [346, 170],
        [923, 170],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx="6" ry="4" fill="var(--sheet)" />
          <path d="M-4 2l8-4" />
        </g>
      ))}
      <g fill="var(--ink)" stroke="none">
        {repeat(18).map((i) => (
          <rect key={i} x={298 + i * 7} y="309" width="3" height="13" rx="1" />
        ))}
        <text x="560" y="320" textAnchor="middle" className="engraved">
          COMPROMENT
        </text>
      </g>
      <path
        d="M261 370v23m0-9h606m0-14v23M257 390l8-12m598 12l8-12M233 159v195m-9-195h22m-22 195h22"
        strokeWidth="1"
      />
      <path d="M229 165l8-12m-8 207l8-12M64 52h18m-9-9v18M1100 349h18m-9-9v18M114 344h14m-7-7v14" />
    </g>
  );
}

function Keyboard() {
  const [selected, select] = useState(1);
  const sound = useRef<HTMLAudioElement>(null);
  const [down, setDown] = useState<number>();
  const releaseTimer = useRef(0);
  const pressedAt = useRef(0);

  useEffect(() => () => clearTimeout(releaseTimer.current), []);

  function press(i: number, time: number) {
    clearTimeout(releaseTimer.current);
    pressedAt.current = time;
    setDown(i);
  }

  function playClick(i: number) {
    const click = sound.current!;
    click.currentTime = 0;
    click.playbackRate = 0.96 + i * 0.04;
    void click.play().catch(() => {});
  }

  function release({ timeStamp }: { timeStamp: number }) {
    // Even a fast tap needs time to bottom out before the spring returns.
    clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(
      () => setDown(undefined),
      100 - (timeStamp - pressedAt.current),
    );
  }

  function activate(i: number) {
    select(i);
    document.querySelector(".wire")?.dispatchEvent(new Event("signal"));
  }
  return (
    <>
      <audio ref={sound} src="/keypress.wav" preload="auto" />
      <div className="hero__stage">
        <svg
          className="machine"
          viewBox="0 0 1200 410"
          role="group"
          aria-label="How the library works"
        >
          <Chassis />
          {keys.map(({ name, icon }, i) => {
            const current = i === selected;
            return (
              <g key={name} transform={`translate(${393 + 207 * i} 0)`}>
                <circle
                  cx={300 - i * 191}
                  cy="315"
                  r="5.5"
                  fill={current ? "var(--orange)" : "var(--sheet)"}
                />
                <g
                  className="switch"
                  role="button"
                  tabIndex={0}
                  aria-label={name}
                  aria-pressed={current}
                  data-down={down === i || undefined}
                  onPointerDown={(e) => {
                    if (!e.isPrimary || e.button) return;
                    press(i, e.timeStamp);
                    if (e.pointerType === "mouse") playClick(i);
                  }}
                  onPointerUp={(e) => {
                    if (e.isPrimary && !e.button && e.pointerType !== "mouse")
                      playClick(i);
                    release(e);
                  }}
                  onPointerCancel={release}
                  onPointerLeave={release}
                  onBlur={release}
                  onClick={() => activate(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (!e.repeat) {
                        press(i, e.timeStamp);
                        playClick(i);
                        activate(i);
                      }
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === "Enter" || e.key === " ") release(e);
                  }}
                >
                  <path
                    d="M-98 268L-98 22H98V268Z"
                    stroke="none"
                    fill="transparent"
                  />
                  <g className="stem">
                    <path
                      d={repeat(8)
                        .map((n) => `M-20 ${120 + n * 14}c-15-9 55-3 40 7`)
                        .join(" ")}
                      strokeWidth="5"
                    />
                    {repeat(9).map((n) => (
                      <g key={n}>
                        <use href="#coil" y={112 + n * 14} strokeWidth="9" />
                        <use
                          href="#coil"
                          y={112 + n * 14}
                          stroke="var(--sheet)"
                          strokeWidth="5"
                        />
                      </g>
                    ))}
                  </g>
                  <g className="cap">
                    <path
                      d="M-106 33l38-71q5-9 14-9H91q7 0 8 8l10 52q1 7-3 14l-39 71q-5 9-15 9H-100q-10 0-9-12Z"
                      fill="var(--key)"
                    />
                    <path
                      d="M-109 95l3-62H54l12 63q-4 11-14 11H-100q-10 0-9-12Z"
                      fill="url(#dots)"
                    />
                    <path
                      d="M52 33l47-74 10 55q1 7-3 13L67 98q-3 6-8 7Z"
                      fill="url(#lines)"
                    />
                    <path
                      d="M-106 33l38-71q5-9 14-9H91q13 0 6 12L58 36q-4 7-14 7H-99q-12 0-7-10Z"
                      fill="var(--key)"
                    />
                    <path
                      className="key-rim"
                      d="M-94 30l34-62q3-6 11-6H85L49 28q-3 6-10 6H-90q-6 0-4-4"
                      strokeWidth="1"
                    />
                    <path
                      d={icon}
                      transform="matrix(1 0 -.55 .76 -4 -2)"
                      strokeWidth="5.5"
                      fill={i === 0 ? "var(--ink)" : "none"}
                    />
                    <text
                      x="-25"
                      y="82"
                      textAnchor="middle"
                      fill="var(--ink)"
                      stroke="none"
                    >
                      {name}
                    </text>
                    <path d="M-106 97h155q8 0 12-8l46-81" strokeWidth="1" />
                  </g>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="readout" aria-live="polite">
        <strong>
          <i />0{selected + 1} / {keys[selected].name}
        </strong>
        <span>{keys[selected].detail}</span>
        <span className="hint">Scroll to explore →</span>
      </div>
    </>
  );
}

export default function Landing() {
  useEffect(() => {
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    const atBottom = () =>
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const browse = () =>
      document.querySelector<HTMLAnchorElement>(".browse")?.click();
    let distance = 0;
    let last = 0;
    window.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || document.querySelector(".entrance")) return;
        const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (!horizontal && !atBottom()) return;
        const delta = horizontal ? e.deltaX : e.deltaY;
        if (e.timeStamp - last > 180 || delta < 0) distance = 0;
        last = e.timeStamp;
        distance += delta * (e.deltaMode ? 30 : 1);
        if (distance >= 36) {
          e.preventDefault();
          browse();
        }
      },
      { signal: events.signal, passive: false },
    );

    let start: Touch | undefined;
    let bottom = false;
    window.addEventListener(
      "touchstart",
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : undefined;
        bottom = atBottom();
      },
      options,
    );
    window.addEventListener(
      "touchend",
      (e) => {
        if (!start) return;
        const dx = start.clientX - e.changedTouches[0].clientX;
        const dy = start.clientY - e.changedTouches[0].clientY;
        if (Math.abs(dx) > Math.abs(dy) ? dx > 48 : bottom && dy > 48) browse();
        start = undefined;
      },
      options,
    );
    return () => events.abort();
  }, []);
  return (
    <Site>
      <main id="main" tabIndex={-1}>
        <section
          className="hero hero--product"
          data-enter=""
          aria-labelledby="hero-h"
        >
          <div className="wrap">
            <div className="hero-text">
              <div className="hero__head">
                <div>
                  <div className="eyebrow">
                    <i /> Open source
                  </div>
                  <h1 id="hero-h">
                    React components
                    <br /> <em>in motion.</em>
                  </h1>
                </div>
                <div className="invitation">
                  <p>
                    Try interactive components in your browser. Copy a prompt to
                    make your own version, or download the TypeScript source.
                  </p>
                  <a className="browse" href="/comproments">
                    Browse components <ArrowRight />
                  </a>
                </div>
              </div>
              <Keyboard />
            </div>
          </div>
        </section>
      </main>
    </Site>
  );
}
