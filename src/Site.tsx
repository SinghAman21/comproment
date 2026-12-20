import { useState, type ReactNode } from "react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import Wire from "./Wire";
import Entrance from "./Entrance";
import "./library.css";

export default function Site({
  children,
  controls,
}: {
  children: ReactNode;
  controls?: ReactNode;
}) {
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );
  const home = !controls;
  return (
    <div className={"site" + (home ? " home" : "") + (dark ? " night" : "")}>
      {home && <Entrance />}
      <div className="page">
        <a className="skip" href={home ? "#main" : "#components"}>
          Skip to {home ? "content" : "components"}
        </a>
        <header className="mast">
          <div className="wrap bar">
            <a className="logo" href="/">
              <img src="/mark.svg" alt="" />
              <span>Comproment</span>
            </a>
            {controls ?? (
              <a className="library-link" href="/comproments">
                Library
              </a>
            )}
            <a
              className="github"
              href="https://github.com/SinghAman21/comproment"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight />
            </a>
            <button
              className="square theme"
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              onClick={() => {
                localStorage.setItem("theme", dark ? "light" : "dark");
                setDark(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        {children}
        <Wire home={home} />
      </div>
    </div>
  );
}
