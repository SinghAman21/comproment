import { useState } from "react";
import { Check, Folder, Inbox } from "lucide-react";
import { MotionGroup } from "./MotionGroup";
import { track } from "./track";
import VideoSidebar from "./VideoSidebar";
import "./folders.css";

export default function App({ videoNavigation = false }: { videoNavigation?: boolean }) {
  const [folders, setFolders] = useState([
    { name: "Design", count: 12 },
    { name: "Reading", count: 8 },
    { name: "Inspiration", count: 24 },
  ]);
  const [active, select] = useState("Reading");
  const [name, setName] = useState("");
  const [message, announce] = useState("");
  if (videoNavigation) return <VideoSidebar />;

  const draft = name.trim();
  function row(label: string, count: number) {
    const Icon = label === "General" ? Inbox : Folder;
    return (
      <button className="ms-row" type="button" onPointerMove={track}
        aria-current={active === label ? "page" : undefined} onClick={() => select(label)}>
        <Icon size={17} aria-hidden />
        <span>{label}</span>
        <small>{count}</small>
      </button>
    );
  }

  return (
    <nav className="folder-rail" aria-label="Library">
      <h2>Library</h2>
      {row("General", 44)}
      <MotionGroup label={<><Folder size={17} aria-hidden /> Folders</>}>
        {folders.map(({name, count}, index) => (
          <div key={name} className={index >= 3 ? "folder-added" : undefined}>
            <div>{row(name, count)}</div>
          </div>
        ))}
        <div>
          <form className="folder-create" onSubmit={event => {
            event.preventDefault();
            if (!draft) return;
            event.currentTarget.querySelector("input")?.focus();
            const key = draft.toLowerCase();
            if (key === "general" || folders.some(folder => folder.name.toLowerCase() === key)) {
              announce("That folder already exists.");
              return;
            }
            setFolders([...folders, { name: draft, count: 0 }]);
            setName("");
            announce("");
          }}>
            <Folder size={17} aria-hidden />
            <input aria-label="Folder name" placeholder="New folder" value={name}
              onChange={event => { setName(event.target.value); announce(""); }} maxLength={64} required />
            <button className="btn" type="submit" aria-label="Create folder" disabled={!draft} aria-hidden={!draft}>
              <Check size={16} strokeWidth={2.5} />
            </button>
          </form>
        </div>
      </MotionGroup>
      <div role="status">{message}</div>
    </nav>
  );
}
