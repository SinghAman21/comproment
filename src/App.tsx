import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Box,
  Check,
  Copy,
  Download,
  Pause,
  Play,
  FileText,
  GalleryHorizontal,
  Grip,
  IdCard,
  Keyboard,
  RotateCcw,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { controls, type Control } from "./registry/controls";
import catalog from "./registry/catalog.json";
import Site from "./Site";
import { Assembly } from "./Drawings";

const prompts = import.meta.glob<string>("./registry/*/prompt.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
type Item = (typeof catalog)[number];
const promptFor = (item: Item) => prompts[`./registry/${item.id}/prompt.md`];
const preview = (item: Item) => "?preview=" + item.id;
const categories = [
  "All components",
  ...new Set(catalog.map((item) => item.category)),
];
const icons = [Box, IdCard, Grip, GalleryHorizontal, Keyboard];

function CopyPrompt({
  item,
  onFallback,
}: {
  item: Item;
  onFallback: () => void;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(promptFor(item));
      setCopied(true);
    } catch {
      onFallback();
    }
  }
  return (
    <button
      title="Copy prompt"
      onClick={copy}
      aria-live="polite"
      className="copy"
    >
      {copied ? <Check /> : <Copy />}
      <span>{copied ? "Copied!" : "Copy prompt"}</span>
    </button>
  );
}

function DownloadSource({ item }: { item: Item }) {
  return (
    <a
      className="download"
      href={`/downloads/${item.id}.zip`}
      download
      title="Download runnable source ZIP"
    >
      <Download />
      <span>Download</span>
    </a>
  );
}

function PromptReader({ item }: { item: Item }) {
  const [raw, showRaw] = useState(false);
  const source = promptFor(item);
  return (
    <>
      <div className="prompt-bar">
        <div className="views">
          <button aria-pressed={!raw} onClick={() => showRaw(false)}>
            Read
          </button>
          <button aria-pressed={raw} onClick={() => showRaw(true)}>
            Markdown
          </button>
        </div>
        <div className="actions">
          <CopyPrompt
            item={item}
            onFallback={() => {
              showRaw(true);
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLTextAreaElement>("dialog textarea")
                  ?.select(),
              );
            }}
          />
        </div>
      </div>
      {raw ? (
        <textarea readOnly aria-label="Component prompt" value={source} />
      ) : (
        <div className="prose" tabIndex={0}>
          <Markdown remarkPlugins={[remarkGfm]}>
            {source.replace(/^# .+\n/, "")}
          </Markdown>
        </div>
      )}
    </>
  );
}

function Modal({
  children,
  onClose,
  title,
}: {
  children: ReactNode;
  onClose: () => void;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="window">
        <div className="dialog-heading">
          <h2>
            <FileText />
            {title}
          </h2>
          <button className="square" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function LivePreview({ item, close }: { item: Item; close: () => void }) {
  const [ready, setReady] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [values, setValues] = useState<Record<string, Control["value"]>>({});
  useEffect(() => {
    if (!ready) return;
    frameRef.current?.contentWindow?.dispatchEvent(
      new CustomEvent("preview-props", { detail: values }),
    );
  }, [ready, values]);
  return (
    <>
      <iframe
        className={ready ? "ready" : ""}
        ref={frameRef}
        title={item.name + " preview"}
        src={preview(item) + (item.id === "dot-field" ? "#dark" : "")}
        onLoad={(e) => {
          const frame = e.currentTarget;
          const root = frame.contentDocument?.getElementById("root");
          if (!root || root.childElementCount) setReady(true);
          else {
            const observer = new MutationObserver(() => {
              setReady(true);
              observer.disconnect();
            });
            observer.observe(root, { childList: true });
          }
          frame.contentWindow?.addEventListener("keydown", (event) => {
            if (
              event.key === "Escape" &&
              !frame.contentDocument?.querySelector("[data-detail]")
            ) {
              frame
                .closest("article")
                ?.querySelector<HTMLButtonElement>("h2 button")
                ?.focus({ preventScroll: true });
              close();
            }
          });
        }}
      />

      <section className="props" aria-label="Live props">
        <div>
          <SlidersHorizontal /> Props
          {controls[item.id]?.length > 0 && (
            <button onClick={() => setValues({})}>
              <RotateCcw /> Reset
            </button>
          )}
        </div>
        {controls[item.id]?.map(
          ({ name, description, value, min, max, step, unit }) => {
            const current = values[name] ?? value;
            function update(next: Control["value"]) {
              setValues({ ...values, [name]: next });
            }
            return (
              <label key={name}>
                <code>{name}</code>
                {typeof current === "boolean" ? (
                  <input
                    aria-label={name}
                    type="checkbox"
                    checked={current}
                    onChange={(e) => update(e.target.checked)}
                  />
                ) : typeof current === "number" ? (
                  <>
                    <span>
                      {current}
                      {unit}
                    </span>
                    <input
                      aria-label={name}
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={current}
                      onChange={(e) => update(e.target.valueAsNumber)}
                    />
                  </>
                ) : (
                  <input
                    aria-label={name}
                    type="text"
                    maxLength={max}
                    value={current}
                    onChange={(e) => update(e.target.value)}
                  />
                )}
                <small>{description}</small>
              </label>
            );
          },
        )}
      </section>
    </>
  );
}

export default function App() {
  const [saved, setSaved] = useState<string[]>(() =>
    catalog
      .filter((item) => localStorage.getItem("saved:" + item.id))
      .map((i) => i.id),
  );
  const [onlySaved, setOnlySaved] = useState(false);
  const [category, filter] = useState(categories[0]);
  const [query, search] = useState("");
  const [list, setList] = useState(false);
  const [prompt, setPrompt] = useState<Item | null>(null);
  const [guide, setGuide] = useState(false);
  const [active, expand] = useState<Item | null>(null);
  const [paused, pause] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const cards = useRef<HTMLElement>(null);
  const previous = useRef(new Map<HTMLElement, DOMRect>());
  function resize(item: Item | null, keyboard = false) {
    const before = previous.current;
    before.clear();
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const closing = cards.current?.querySelector<HTMLElement>(".expanded");
    if (
      !item &&
      closing &&
      motion &&
      document.startViewTransition &&
      CSS.supports("view-transition-name: match-element")
    ) {
      // Snapshot the iframe and the surrounding grid before unmounting the preview.
      const root = document.documentElement;
      if (root.classList.contains("closing-preview")) return;
      root.classList.add("closing-preview");
      closing.style.viewTransitionName = "preview";
      const transition = document.startViewTransition(() => {
        flushSync(() => expand(null));
        closing.scrollIntoView({ block: "nearest", behavior: "instant" });
      });
      void transition.finished.finally(() => {
        closing.style.viewTransitionName = "";
        root.classList.remove("closing-preview");
      });
      return;
    }
    if (motion && (!keyboard || !item)) {
      cards
        .current!.querySelectorAll<HTMLElement>(".art, .caption")
        .forEach((el) => {
          before.set(el, el.getBoundingClientRect());
        });
    }
    expand(item);
    setPrompt(null);
  }
  useLayoutEffect(() => {
    const before = previous.current;
    cards.current!.querySelectorAll(".art, .caption").forEach((el) => {
      el.getAnimations().forEach((a) => a.cancel());
    });
    const selected = cards.current!.querySelector(".expanded");
    if (
      selected &&
      (selected.getBoundingClientRect().bottom > innerHeight ||
        selected.getBoundingClientRect().top < 0)
    ) {
      selected.scrollIntoView({
        block: "nearest",
        behavior: before.size ? "smooth" : "instant",
      });
    }
    const changes = Array.from(before, ([el, old]) => {
      const rect = el.getBoundingClientRect();
      return { el, old, rect };
    });
    for (const { el, old, rect } of changes) {
      const growing = el.closest(".expanded");
      const scale = el.matches(".art")
        ? `scale(${old.width / rect.width}, ${old.height / rect.height})`
        : `scaleX(${old.width / rect.width})`;
      el.animate(
        [
          {
            transform: `translate(${old.x - rect.x}px,${old.y - rect.y}px) ${scale}`,
          },
          { transform: "none" },
        ],
        {
          duration: growing ? 285 : 220,
          delay: growing ? 55 : 0,
          fill: "backwards",
          easing: "cubic-bezier(.23,1,.32,1)",
        },
      );
    }
    before.clear();
  }, [active, list, category, onlySaved, query]);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => pause(motion.matches);
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const videos = cards.current!.querySelectorAll("video");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!(target instanceof HTMLVideoElement)) continue;
        if (
          paused ||
          target.closest(".expanded") ||
          !isIntersecting ||
          guide ||
          prompt
        )
          target.pause();
        else target.play().catch(() => {});
      }
    });
    videos.forEach((video) => observer.observe(video));
    return () => observer.disconnect();
  }, [active, paused, guide, prompt, category, onlySaved, saved, query]);

  const searchBox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        cards.current
          ?.querySelector<HTMLButtonElement>(".expanded h2 button")
          ?.click();
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        searchBox.current?.focus();
        searchBox.current?.select();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  function reset(savedOnly = false) {
    expand(null);
    setOnlySaved(savedOnly);
    filter(categories[0]);
    search("");
  }
  function toggle(id: string) {
    if (onlySaved) expand(null);
    const key = "saved:" + id;
    if (saved.includes(id)) {
      localStorage.removeItem(key);
      setSaved(saved.filter((s) => s !== id));
    } else {
      localStorage.setItem(key, "1");
      setSaved([...saved, id]);
    }
  }
  const items = catalog.filter(
    (item) =>
      (!onlySaved || saved.includes(item.id)) &&
      (category === categories[0] || item.category === category) &&
      [item.name, item.category, item.id, ...item.dependencies]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <Site
      controls={
        <>
          <nav aria-label="Library">
            <button aria-pressed={!onlySaved} onClick={() => reset()}>
              Components
            </button>
            <button aria-pressed={onlySaved} onClick={() => reset(true)}>
              <Bookmark />
              Saved{saved.length > 0 && " (" + saved.length + ")"}
            </button>
            <button onClick={() => setGuide(true)}>
              <BookOpen />
              Guide
            </button>
          </nav>
          <label className="search">
            <Search />
            <input
              type="search"
              aria-label="Search components"
              placeholder="Search components..."
              ref={searchBox}
              value={query}
              onChange={(e) => {
                expand(null);
                search(e.target.value);
              }}
            />
            <kbd>⌘ K</kbd>
          </label>
        </>
      }
    >
      <main className="wrap catalog" tabIndex={-1}>
        <section className="hero">
          <div className="intro">
            <div className="eyebrow">
              <i /> React + TypeScript
            </div>
            <h1>
              {onlySaved ? "Saved components" : "Component Library"}
              <span>.</span>
            </h1>
            <p>
              {onlySaved
                ? "Your bookmarked components, saved in this browser."
                : "Preview interactive components, copy their prompts, or download the source code."}
            </p>
          </div>
          <Assembly />
        </section>
        <aside id="components" aria-label="Library controls">
          <div className="tools">
            <span className="tool-label">Categories</span>
            <div
              className="filters"
              aria-label="Filter by category"
              role="group"
            >
              {categories.map((label, i) => {
                const Icon = icons[i] ?? Box;
                return (
                  <button
                    key={label}
                    aria-pressed={category === label}
                    onClick={() => {
                      expand(null);
                      filter(label);
                    }}
                  >
                    <Icon />
                    {label}
                  </button>
                );
              })}
            </div>
            <span className="tool-label">Previews</span>
            <button
              className="square playback"
              aria-label={paused ? "Play previews" : "Pause previews"}
              title={paused ? "Play previews" : "Pause previews"}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play /> : <Pause />}
              <span>{paused ? "Play" : "Pause"}</span>
            </button>
            <div className="views" role="group" aria-label="Layout">
              <button
                aria-pressed={!list}
                onClick={() => {
                  expand(null);
                  setList(false);
                }}
                aria-label="Grid view"
              >
                <LayoutGrid />
              </button>
              <button
                aria-pressed={list}
                onClick={() => {
                  expand(null);
                  setList(true);
                }}
                aria-label="List view"
              >
                <List />
              </button>
            </div>
          </div>
        </aside>
        <section
          ref={cards}
          className={"cards" + (list ? " list" : "")}
          aria-label="Components"
        >
          {items.map((item) => {
            const marked = saved.includes(item.id);
            const opened = active === item;
            function togglePreview(e: React.MouseEvent) {
              e.currentTarget
                .closest("article")
                ?.querySelector<HTMLButtonElement>("h2 button")
                ?.focus({ preventScroll: true });
              resize(opened ? null : item, e.detail === 0);
            }
            return (
              <article key={item.id} className={opened ? "expanded" : ""}>
                <div className="art">
                  <video
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    poster={`/previews/${item.id}.webp`}
                    src={`/previews/${item.id}.mp4`}
                  />
                  {opened ? (
                    <LivePreview item={item} close={() => resize(null)} />
                  ) : (
                    <button
                      className="cover"
                      aria-expanded={false}
                      aria-label={"Preview " + item.name}
                      onClick={togglePreview}
                    />
                  )}
                </div>
                <div className="caption">
                  <h2>
                    <button aria-expanded={opened} onClick={togglePreview}>
                      {item.name}
                    </button>
                  </h2>
                  {opened && (
                    <button
                      className="square"
                      onClick={togglePreview}
                      aria-label="Close preview"
                    >
                      <X />
                    </button>
                  )}
                  <div className="actions">
                    <CopyPrompt
                      item={item}
                      onFallback={() => setPrompt(item)}
                    />
                    <DownloadSource item={item} />
                    <button
                      aria-label={"Read prompt for " + item.name}
                      title="Read prompt"
                      onClick={() => setPrompt(item)}
                    >
                      <FileText />
                    </button>
                    <button
                      className="pin"
                      title={marked ? "Remove bookmark" : "Save"}
                      aria-label={"Save " + item.name}
                      aria-pressed={marked}
                      onClick={() => toggle(item.id)}
                    >
                      <Bookmark fill={marked ? "currentColor" : "none"} />
                    </button>
                    <a
                      title="Open full preview"
                      href={preview(item)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={"Open full preview of " + item.name}
                    >
                      <ArrowUpRight />
                    </a>
                  </div>
                  {opened && <p>{item.hint}</p>}
                </div>
              </article>
            );
          })}
        </section>
        {!items.length && (
          <div className="empty">
            <h2>
              {onlySaved && !saved.length
                ? "No saved components yet"
                : "No matching components"}
            </h2>
            <p>
              {onlySaved && !saved.length
                ? "Use the bookmark on a component to save it here."
                : "Try another search or clear the filters."}
            </p>
            <button onClick={() => reset()}>Show all components</button>
          </div>
        )}
      </main>
      <footer className="wrap">
        <span>Comproment</span>
        <button onClick={() => setGuide(true)}>
          Usage guide <ArrowUpRight />
        </button>
      </footer>
      {guide && (
        <Modal title="Usage guide" onClose={() => setGuide(false)}>
          <div className="guide">
            <h3>01&emsp;Preview a component</h3>
            <p>
              Select a card or title to try the component in place. Use the
              Props panel to adjust the live preview. Reset restores defaults.
              Downloads include the original defaults.
            </p>
            <h3>02&emsp;Recreate it from the prompt</h3>
            <p>
              Choose Copy prompt and paste it into your coding assistant. The
              document button lets you read or select the text manually. Some
              prompts describe reference recordings. These are not included.
            </p>
            <h3>03&emsp;Run the source</h3>
            <p>
              Download and extract the ZIP. With Node.js 22.12 or later, open
              the project folder in a terminal and run
            </p>
            <pre>npm install{"\n"}npm run dev</pre>
            <p>
              Start with <code>src/App.tsx</code>. The ZIP includes the prompt,
              component files and supporting styles. Replace sample content and
              check asset rights before publishing.
            </p>
          </div>
        </Modal>
      )}
      {prompt && (
        <Modal title={prompt.name + " prompt"} onClose={() => setPrompt(null)}>
          <PromptReader key={prompt.id} item={prompt} />
        </Modal>
      )}
    </Site>
  );
}
