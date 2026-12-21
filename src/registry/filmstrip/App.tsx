import "./index.css";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselItem,
  CarouselContent,
  type CarouselApi,
} from "./carousel";
import { projects } from "./projects";
import { mountGallery } from "./gallery";
import "./App.css";

const options = {
  align: "center",
  containScroll: false,
  dragFree: true,
  watchFocus: false,
  dragThreshold: 5,
  watchDrag: () => !document.querySelector("main[data-detail]"),
} as const;

export default function App({
  sliceHeight = 31,
  wave = 1,
}: {
  sliceHeight?: number;
  wave?: number;
}) {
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
      data-height={sliceHeight}
      data-wave={wave}
      className="relative h-dvh overflow-hidden uppercase select-none"
    >
      <Carousel opts={options} setApi={setApi} aria-label="Photo filmstrip">
        <CarouselContent className="ml-0 h-dvh">
          {projects.map((p) => (
            <CarouselItem
              key={p.index}
              className="pl-0 relative basis-(--pitch)"
            >
              <button
                aria-label={p.alt}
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
            className="action"
            href={project.url}
            target="_blank"
            rel="noreferrer"
          >
            Explore
          </a>
        </div>
      </section>
    </main>
  );
}
