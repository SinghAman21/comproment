import { StrictMode, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import catalog from "./registry/catalog.json";

const root = createRoot(document.getElementById("root")!);
const preview = new URLSearchParams(location.search).get("preview");
const entry = catalog.find((item) => item.id === preview);
const isLibrary = () => /^\/comproments\/?$/.test(location.pathname);
let revision = 0;
let destination = location.pathname;

function render(Page: ComponentType, props = {}) {
  root.render(
    <StrictMode>
      <Page {...props} />
    </StrictMode>,
  );
}

function failed() {
  root.render(
    <p>
      Could not load this page. <a href="">Try again</a>
    </p>,
  );
}

async function navigate(transition: boolean) {
  destination = location.pathname;
  const id = ++revision;
  const library = isLibrary();
  try {
    const { default: Page } = await (library
      ? import("./App")
      : import("./Landing"));
    if (id !== revision) return;
    const update = () => {
      if (id !== revision) return;
      document.title = library
        ? "Comproment — Component Library"
        : "Comproment — React components in motion";
      if (!transition) return render(Page);
      flushSync(() => render(Page));
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus({ preventScroll: true });
    };
    if (
      transition &&
      document.startViewTransition &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.startViewTransition(update);
    } else update();
  } catch {
    if (id === revision) failed();
  }
}

if (entry) {
  document.title = entry.name;
  import(`./registry/${entry.id}/App.tsx`)
    .then(({ default: App }) => {
      if (window.parent !== window) {
        window.addEventListener("preview-props", (event) => {
          render(App, (event as CustomEvent).detail);
        });
      }
      render(App);
    })
    .catch(failed);
} else {
  void navigate(false);
  document.addEventListener("click", (e) => {
    if (
      e.defaultPrevented ||
      e.button ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      !(e.target instanceof Element)
    )
      return;
    const link = e.target.closest<HTMLAnchorElement>(
      'a[href="/"],a[href="/comproments"]',
    );
    if (!link || link.pathname === location.pathname) return;
    e.preventDefault();
    history.pushState(null, "", link.href);
    void navigate(true);
  });
  window.addEventListener("popstate", () => {
    if (location.pathname !== destination) void navigate(true);
  });
}
