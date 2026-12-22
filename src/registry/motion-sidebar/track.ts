import type { PointerEvent } from "react";

export function track(event: PointerEvent<HTMLElement>) {
  const row = event.currentTarget;
  row.style.setProperty("--spot", (event.clientX - row.getBoundingClientRect().left) + "px");
}
