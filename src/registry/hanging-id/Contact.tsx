import { useLayoutEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { Profile } from "./profile";

type ContactProps = Pick<Profile, "email" | "headline" | "bio">;

export default function Contact({
  email,
  headline,
  bio,
}: ContactProps) {
  const [label, setLabel] = useState("Copy email");
  const timer = useRef(0);
  useLayoutEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied email");
    } catch {
      setLabel("Could not copy");
    }
    timer.current = window.setTimeout(() => setLabel("Copy email"), 2000);
  }
  return (
    <>
      <p className="eyebrow">Let's connect</p>
      <h2>{headline}</h2>
      <p>{bio}</p>
      <div className="contact">
        <a href={"mailto:" + email}>{email}</a>
        <button onClick={copy} aria-live="polite">
          {label === "Copied email" ? <Check /> : <Copy />} {label}
        </button>
      </div>
    </>
  );
}
