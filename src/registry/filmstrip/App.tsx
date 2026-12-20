import "./index.css";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselItem,
  CarouselContent,
  type CarouselApi,
} from "./carousel";
import { buttonVariants } from "./button";
import { projects } from "./projects";
import { mountGallery } from "./gallery";
import "./App.css";

const link = buttonVariants({ variant: "link", className: "action" });
const options = {
  align: "center",
  containScroll: false,
  dragFree: true,
  watchFocus: false,
  dragThreshold: 5,
  watchDrag: () => !document.querySelector("main[data-detail]"),
} as const;

export default function App() {
  const root = useRef<HTMLElement>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [index, select] = useState(0);
  const project = projects[index];
  useLayoutEffect(() => {
    if (api) return mountGallery(root.current!, api, select);
  }, [api]);
  let k = 0;
  return (
    <main
      ref={root}
      className="relative h-dvh overflow-hidden uppercase select-none"
    >
      <header className="absolute inset-x-0 top-[4%] z-10 flex items-center justify-between">
        <svg
          viewBox="0 0 100 40"
          className="w-[max(68px,4.2vw)] h-[4dvh]"
          preserveAspectRatio="none"
          aria-label="Aristide"
          role="img"
        >
          <text
            x="0"
            y="38"
            fontSize="43"
            textLength="100"
            lengthAdjust="spacingAndGlyphs"
          >
            ARISTIDE
          </text>
        </svg>
        <div className="ruler" aria-hidden="true">
          {projects.map((p, i) => (
            <span key={i}>
              {index === i && (
                <b>
                  {p.index} <i /> {projects.length}
                </b>
              )}
            </span>
          ))}
        </div>
        <a className={link} href="https://aristidebenoist.com/">
          About
        </a>
      </header>
      <Carousel opts={options} setApi={setApi} aria-label="Selected projects">
        <CarouselContent className="ml-0 h-dvh">
          {projects.map((p) => (
            <CarouselItem
              key={p.index}
              className="pl-0 relative basis-(--pitch)"
            >
              <button
                aria-label={p.client}
                className="absolute top-1/2 -translate-y-1/2 focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                <img
                  draggable="false"
                  src={p.image}
                  alt={p.alt}
                  style={{ objectPosition: p.focus * 100 + "% center" }}
                />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <canvas aria-hidden className="absolute inset-0 pointer-events-none" />
      <section
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none invisible"
      >
        <h1 aria-label={project.client}>
          {project.title.split("/").map((line, row) =>
            line
              .replaceAll(" ", "")
              .split("")
              .map((letter, i) => (
                <svg
                  key={row + "-" + i}
                  aria-hidden
                  style={{
                    left: project.positions[k++] + "%",
                    top: 17 + 28 * row + "%",
                    width: letter.toUpperCase() === "I" ? "1.45%" : "3.05%",
                  }}
                  viewBox="0 0 40 100"
                  preserveAspectRatio="none"
                >
                  <text
                    x="0"
                    y="99"
                    fontSize="114"
                    textLength="40"
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {letter.toUpperCase()}
                  </text>
                </svg>
              )),
          )}
        </h1>
        <div className="details">
          <dl>
            {(["completed", "type", "role", "client"] as const).map(
              (field, i) => (
                <div key={field}>
                  <dt>
                    0{i + 1}&emsp;{field}
                  </dt>
                  <dd>{project[field]}</dd>
                </div>
              ),
            )}
          </dl>
          <p>{project.summary}</p>
          <a
            className={link}
            href={project.url}
            target="_blank"
            rel="noreferrer"
          >
            Explore
          </a>
        </div>
      </section>
      <footer className="absolute inset-x-0 bottom-[4%] flex justify-between items-end pointer-events-none">
        <p>
          Independent developer
          <br />
          Available Dec. 2020
        </p>
        <nav className="text-right pointer-events-auto">
          <a href="mailto:hello@aristidebenoist.com">Email</a>
          <a href="https://www.instagram.com/aristidebenoist/">Instagram</a>
          <a href="https://x.com/AristideBenoist">Twitter</a>
        </nav>
      </footer>
    </main>
  );
}
