"use client";

import { useState } from "react";
import {
  CirclePlay, CircleUserRound, History, House, ListVideo,
  Menu, MoreHorizontal, Play, TvMinimalPlay, Clock, type LucideIcon,
} from "lucide-react";
import "./styles.css";

import { MotionGroup } from "./MotionGroup";
import { track } from "./track";

function Shorts({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 6 15 1.8a4 4 0 0 1 4 7L16 10a4 4 0 0 1 3 8L9 22.2a4 4 0 0 1-4-7L8 14a4 4 0 0 1-3-8Z"
        stroke="currentColor" strokeWidth="1.8" fill={active ? "currentColor" : "none"} />
      <path d="M10 8.8v6.4l5-3.2Z" fill={active ? "#242424" : "currentColor"} />
    </svg>
  );
}

export default function MotionSidebar() {
  const [selected, select] = useState("Shorts");

  function row(label: string, Icon?: LucideIcon) {
    const active = selected === label;
    return (
      <button type="button" className="ms-row" aria-current={active ? "page" : undefined}
        onPointerMove={track} onClick={() => select(label)}>
        {Icon ? <Icon size={22} aria-hidden fill={active && Icon === House ? "currentColor" : "none"} />
          : <Shorts active={active} />}
        {label}
      </button>
    );
  }

  function group(label: string, Icon: LucideIcon, children: [string, LucideIcon][]) {
    return (
      <MotionGroup label={<><Icon size={22} aria-hidden />{label}</>} defaultOpen={label !== "Subscriptions"}>
        {children.map(([name, Item]) => <div key={name}>{row(name, Item)}</div>)}
      </MotionGroup>
    );
  }

  return (
    <nav className="motion-sidebar" aria-label="Video navigation">
      <div className="ms-brand" aria-hidden="true">
        <Menu size={22} /><span><Play size={11} fill="white" /></span>YouTube<sup>IN</sup>
      </div>
      {row("Home", House)}
      {row("Shorts")}
      {group("You", CircleUserRound, [["History", History], ["Playlists", ListVideo], ["Watch Later", Clock]])}
      {group("Subscriptions", TvMinimalPlay, [["Music", CirclePlay], ["Sports", TvMinimalPlay]])}
      {group("More", MoreHorizontal, [["YouTube Premium", Play], ["YouTube Music", CirclePlay]])}
    </nav>
  );
}
