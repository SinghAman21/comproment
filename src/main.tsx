import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import catalog from "./registry/catalog.json";

const preview = new URLSearchParams(location.search).get("preview");
const entry = catalog.find((item) => item.id === preview);
if (entry) document.title = entry.name;
const page = entry ? import(`./registry/${entry.id}/App.tsx`) : import("./App");
const root = createRoot(document.getElementById("root")!);
page
  .then(({ default: App }) =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
  .catch(() => {
    root.render(
      <p>
        Could not load this page. <a href="">Try again</a>
      </p>,
    );
  });
