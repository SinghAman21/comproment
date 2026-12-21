import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import Site from "./Site";
import "./landing.css";

import { keys } from "./registry/keyboard/keys";
import Keyboard from "./registry/keyboard/Keyboard";

export default function Landing() {
  const [selected, select] = useState(1);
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
              <div className="hero__stage">
                <Keyboard
                  onSelect={(index) => {
                    select(index);
                    document
                      .querySelector(".wire")
                      ?.dispatchEvent(new Event("signal"));
                  }}
                />
              </div>
              <div className="readout" aria-live="polite">
                <strong>
                  <i />0{selected + 1} / {keys[selected].name}
                </strong>
                <span>{keys[selected].detail}</span>
                <span className="hint">Scroll to explore →</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Site>
  );
}
