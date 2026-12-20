import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Box,
  Check,
  Copy,
  Download,
  ExternalLink,
  Fullscreen,
  GalleryHorizontal,
  Grip,
  IdCard,
  LayoutGrid,
  List,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import catalog from "./registry/catalog.json";
import { Assembly, Diagram } from "./Drawings";
import "./library.css";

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
const icons = [Box, IdCard, Grip, GalleryHorizontal];

function Actions({ item, onFallback }: { item: Item; onFallback: () => void }) {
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
    <div className="actions">
      <button onClick={copy} aria-live="polite" className="copy">
        {copied ? <Check /> : <Copy />}
        {copied ? "Copied!" : "Copy prompt"}
      </button>
      <a
        className="download"
        href={`/downloads/${item.id}.zip`}
        download
        title="Download runnable source ZIP"
      >
        <Download />
        Download
      </a>
    </div>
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
          <h2>{title}</h2>
          <button className="square" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export default function App() {
  const [saved, setSaved] = useState<string[]>(() =>
    catalog
      .filter((item) => localStorage.getItem("saved:" + item.id))
      .map((i) => i.id),
  );
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );
  const [onlySaved, setOnlySaved] = useState(false);
  const [category, filter] = useState(categories[0]);
  const [query, search] = useState("");
  const [list, setList] = useState(false);
  const [current, show] = useState<Item | null>(null);
  const [guide, setGuide] = useState(false);
  const [prompt, setPrompt] = useState(false);
  const searchBox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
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
    setOnlySaved(savedOnly);
    filter(categories[0]);
    search("");
  }
  function toggle(id: string) {
    const key = "saved:" + id;
    if (saved.includes(id)) {
      localStorage.removeItem(key);
      setSaved(saved.filter((s) => s !== id));
    } else {
      localStorage.setItem(key, "1");
      setSaved([...saved, id]);
    }
  }
  function open(item: Item, read = false) {
    show(item);
    setPrompt(read);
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
    <div className={"site" + (dark ? " night" : "")}>
      <a className="skip" href="#components">
        Skip to components
      </a>
      <header className="mast">
        <div className="wrap bar">
          <a className="logo" href="./">
            <img src="/mark.svg" alt="" />
            Comproment
          </a>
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
              onChange={(e) => search(e.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>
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
      <main className="wrap">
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
        <div className="tools" id="components">
          <div className="filters" aria-label="Filter by category" role="group">
            {categories.map((label, i) => {
              const Icon = icons[i] ?? Box;
              return (
                <button
                  key={label}
                  aria-pressed={category === label}
                  onClick={() => filter(label)}
                >
                  <Icon />
                  {label}
                </button>
              );
            })}
          </div>
          <div className="views" role="group" aria-label="Layout">
            <button
              aria-pressed={!list}
              onClick={() => setList(false)}
              aria-label="Grid view"
            >
              <LayoutGrid />
            </button>
            <button
              aria-pressed={list}
              onClick={() => setList(true)}
              aria-label="List view"
            >
              <List />
            </button>
          </div>
        </div>
        <section
          className={"cards" + (list ? " list" : "")}
          aria-label="Components"
        >
          {items.map((item) => {
            const marked = saved.includes(item.id);
            return (
              <article key={item.id}>
                <button
                  className="art"
                  aria-label={"Preview " + item.name}
                  onClick={() => open(item)}
                >
                  <span className="fig">FIG. 0{catalog.indexOf(item) + 1}</span>
                  <Diagram id={item.id} />
                  <span className="previewLabel">
                    <Fullscreen />
                    Live preview
                  </span>
                </button>
                <button
                  className="pin"
                  aria-label={"Save " + item.name}
                  aria-pressed={marked}
                  onClick={() => toggle(item.id)}
                >
                  <Bookmark fill={marked ? "currentColor" : "none"} />
                </button>
                <h2>
                  <button onClick={() => open(item)}>
                    {item.name}
                    <ArrowUpRight />
                  </button>
                </h2>
                <Actions item={item} onFallback={() => open(item, true)} />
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
              Open a drawing or title to try the live React component. Use the
              arrow in the preview to open it in a separate tab.
            </p>
            <h3>02&emsp;Recreate it from the prompt</h3>
            <p>
              Choose Copy prompt and paste it into your coding assistant. The
              Prompt tab lets you read or select the text manually. Some prompts
              describe reference recordings. These are not included.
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
      {current && (
        <Modal title={current.name} onClose={() => show(null)}>
          <div className="tabs">
            <button aria-pressed={!prompt} onClick={() => setPrompt(false)}>
              Preview
            </button>
            <button aria-pressed={prompt} onClick={() => setPrompt(true)}>
              Prompt
            </button>
            <a
              href={preview(current)}
              target="_blank"
              rel="noreferrer"
              aria-label="Open full preview"
            >
              <ExternalLink />
            </a>
          </div>
          {prompt ? (
            <textarea
              readOnly
              aria-label="Component prompt"
              onFocus={(e) => e.target.select()}
              value={promptFor(current)}
            />
          ) : (
            <iframe src={preview(current)} title={current.name + " preview"} />
          )}
          <div className="bottom">
            <p>{current.hint}</p>
            <Actions item={current} onFallback={() => setPrompt(true)} />
          </div>
        </Modal>
      )}
    </div>
  );
}
