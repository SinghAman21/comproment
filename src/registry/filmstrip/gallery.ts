import { gsap } from "gsap";
import type { CarouselApi } from "./carousel";
import { projects } from "./projects";
import { createView } from "./render";

const clamp = gsap.utils.clamp(0, 1);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export function mountGallery(
  root: HTMLElement,
  api: NonNullable<CarouselApi>,
  select: (i: number) => void,
) {
  const canvas = root.querySelector("canvas")!;
  const buttons = Array.from(root.querySelectorAll("button"));
  const images = buttons.map((b) => b.querySelector("img")!);
  const section = root.querySelector("section")!;
  const rows = section.querySelectorAll<HTMLElement>("dl div,p,a");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width:850px),(max-aspect-ratio:1/1)");
  const controller = new AbortController();
  const signal = controller.signal;
  let view: ReturnType<typeof createView>;
  try {
    view = createView(canvas, images);
  } catch {
    canvas.hidden = true;
  }
  let dirty = true;
  const invalidate = () => {
    dirty = true;
  };
  const settings = new MutationObserver(invalidate);
  settings.observe(root, { attributeFilter: ["data-height", "data-wave"] });
  api.on("scroll", invalidate).on("reInit", invalidate);
  window.addEventListener("resize", invalidate, { signal });
  root.addEventListener("focusout", invalidate, { signal });
  canvas.addEventListener("webglcontextlost", invalidate, { signal });
  images.forEach((img) => img.addEventListener("load", invalidate, { signal }));
  let selected = -1,
    hover = -1,
    queued = -1,
    closing = false,
    keyboardFocus = false,
    drag = false;
  let x = -1,
    y = -1,
    prevX = -1,
    prevY = -1,
    startX = 0,
    startY = 0;
  let last = 0,
    speed = 0,
    offset = 0;
  const bounds = buttons.map(() => ({ cx: 0, width: 0, height: 0, slope: 0 }));
  const lights = buttons.map(() => 0);
  const state = { expand: 0, shift: 0, letters: 0, info: 0 };
  let timeline = gsap.timeline({ paused: true });
  function open(i: number) {
    if (i < 0) return;
    if (selected >= 0 && !closing) {
      queued = i === selected ? -1 : i;
      close();
      return;
    }
    closing = false;
    queued = -1;
    keyboardFocus = false;
    selected = i;
    select(i);
    const engine = api.internalEngine();
    engine.animation.stop();
    // Cancel any remaining drag target before synchronizing on close.
    engine.target.set(engine.offsetLocation.get());
    dirty = true;
    root.dataset.detail = "";
    buttons.forEach((b, j) => (b.tabIndex = j === i ? 0 : -1));
    section.style.visibility = "visible";
    section.setAttribute("aria-hidden", "false");
    const p = projects[i];
    timeline.kill();
    timeline = gsap
      .timeline({ onUpdate: invalidate })
      .to(state, { expand: 1, duration: 1.37, ease: "expo.out" }, 0)
      .to(
        root,
        {
          "--stage": p.stage,
          "--ink": p.accent,
          duration: 0.95,
          ease: "power2.out",
        },
        0.04,
      )
      .to(state, { letters: 1, duration: 0.57, ease: "none" }, 0.08)
      .to(state, { info: 1, duration: 0.48, ease: "none" }, 0.53);
    if (motion.matches) timeline.progress(1);
  }
  function close() {
    if (selected < 0 || closing) return;
    closing = true;
    dirty = true;
    // Move Embla under the projected strip without moving the first exit frame.
    state.shift += offset - selected;
    api.scrollTo(selected, true);
    offset = selected;
    last = api.internalEngine().offsetLocation.get();
    speed = 0;
    timeline.kill();
    timeline = gsap
      .timeline({
        onUpdate: invalidate,
        onComplete: () => {
          closing = false;
          selected = -1;
          delete root.dataset.detail;
          section.style.visibility = "hidden";
          section.setAttribute("aria-hidden", "true");
          buttons.forEach((b) => (b.tabIndex = 0));
          invalidate();
          if (queued >= 0) open(queued);
        },
      })
      .to(state, { info: 0, duration: 0.12 }, 0)
      .to(state, { letters: 0, duration: 0.22, ease: "power1.out" }, 0)
      .to(state, { expand: 0, shift: 0, duration: 0.68, ease: "sine.inOut" }, 0)
      .to(
        root,
        {
          "--stage": "#121212",
          "--ink": "#c5bfb6",
          duration: 0.9,
          ease: "power2.out",
        },
        0,
      );
    if (motion.matches) timeline.progress(1);
  }
  function tick(_: number, ms: number) {
    if (!dirty && !timeline.isActive()) return;
    dirty = false;
    const dt = Math.min(0.08, ms / 1000) || 0.016;
    const w = root.clientWidth,
      h = root.clientHeight;
    const engine = api.internalEngine();
    const pitch = mobile.matches ? 0.15 : 0.0509;
    const amount = state.expand;
    const sliceHeight = Number(root.dataset.height) / 100;
    if (selected < 0 || closing) {
      const distance = engine.limit.constrain(engine.offsetLocation.get());
      if (last) {
        const velocity = (distance - last) / w / dt;
        // Soften the landing without slowing the response to a reversal.
        const settling =
          speed * velocity >= 0 && Math.abs(velocity) < Math.abs(speed);
        speed +=
          (velocity - speed) * (1 - Math.exp(-dt / (settling ? 0.14 : 0.065)));
      }
      last = distance;
      offset = clamp(api.scrollProgress()) * (buttons.length - 1);
    }
    if ((selected < 0 || closing) && Math.abs(speed) > 0.001) dirty = true;
    const strength = motion.matches
      ? 0
      : Number(root.dataset.wave) * smooth((Math.abs(speed) - 0.08) / 1.27);
    const direction = Math.tanh(speed);
    const peak = 0.5 - 0.035 * direction;
    const tilt = 0.05 * direction * strength;
    const bell = (u: number) => Math.exp(-(((u - peak) / 0.21) ** 2));
    const project = (u: number) => u + strength * (u - peak) * bell(u) * 0.26;
    const lift = (u: number) => 1 + strength * (0.22 * bell(u) - 0.025);
    const center = offset + state.shift;
    const narrow = mobile.matches ? 0.12 : 0.042;
    const hero = mobile.matches ? 0.82 : 0.447;
    const pointerSpeed = Math.hypot(x - prevX, ((y - prevY) * h) / w) / dt;
    const q = smooth((pointerSpeed + Math.abs(speed) - 0.05) / 1.2);
    hover = -1;
    const focus = keyboardFocus ? document.activeElement : null;
    const track = engine.offsetLocation.get();
    buttons.forEach((button, i) => {
      const base = 0.495 + (i - center) * pitch;
      const target =
        0.495 + (i - selected) * (hero + (mobile.matches ? 0.045 : 0.095));
      const a = base - narrow / 2,
        b = base + narrow / 2;
      const left = mix(project(a), target - hero / 2, amount);
      const right = mix(project(b), target + hero / 2, amount);
      const width = right - left,
        cx = (left + right) / 2;
      const height = mix(
        (sliceHeight * (lift(a) + lift(b))) / 2,
        mobile.matches ? 0.36 : 0.5,
        amount,
      );
      // The leading edge comes forward on fast flicks, reversing with travel.
      const slope =
        (((sliceHeight / 2) * (lift(b) - lift(a))) / height +
          tilt * bell(base)) *
        (1 - amount);
      Object.assign(bounds[i], { cx, width, height, slope });
      const hit =
        x >= left &&
        x <= right &&
        Math.abs(y - 0.5) < (height / 2) * (1 + (2 * slope * (x - cx)) / width);
      if (hit) hover = i;
      const crossed =
        prevX >= 0 &&
        x >= 0 &&
        (prevX - cx) * (x - cx) < 0 &&
        Math.abs(mix(prevY, y, (cx - prevX) / (x - prevX)) - 0.5) < height / 2;
      const crest =
        strength *
        Math.exp(-(((cx - peak) / pitch / (1 + 2.5 * strength)) ** 2));
      const goal = hit || button === focus || crossed ? 1 : crest;
      const light = (lights[i] +=
        (goal - lights[i]) *
        (1 - Math.exp(-dt / (goal > lights[i] ? mix(0.11, 0.022, q) : 0.19))));
      if (selected === i && !closing) lights[i] = 1;
      else if (Math.abs(goal - light) > 0.002) dirty = true;
      const reveal = selected === i && !closing ? 1 : light;
      const alpha = i === selected ? 1 : 1 - amount * 0.84 * (1 - light);
      button.style.left = left * w - track - engine.slideRects[i].left + "px";
      button.style.width = width * w + "px";
      button.style.height = height * h + "px";
      if (view) view.draw(i, cx, width, height, slope, reveal, alpha);
      else {
        const inset = (100 * Math.abs(slope)) / (1 + Math.abs(slope));
        const l = slope > 0 ? inset : 0;
        const r = slope < 0 ? inset : 0;
        button.style.height = height * (1 + Math.abs(slope)) * h + "px";
        images[i].style.clipPath = slope
          ? `polygon(0 ${l}%,100% ${r}%,100% ${100 - r}%,0 ${100 - l}%)`
          : "";
        images[i].style.filter =
          "grayscale(" +
          (1 - reveal) +
          ") brightness(" +
          (0.38 + 0.62 * reveal) +
          ")";
        images[i].style.opacity = String(alpha);
      }
    });
    if (view) {
      if (view.paint(w, h)) root.classList.add("gpu");
      else {
        root.classList.remove("gpu");
        view.dispose();
        view = undefined;
      }
    }
    root.style.cursor = hover >= 0 || selected >= 0 ? "pointer" : "grab";
    if (selected >= 0) {
      root.classList.toggle(
        "light",
        !!projects[selected].stage.match(/^#(bc|d0|87|a5)/) &&
          state.letters > 0.5,
      );
      section.querySelectorAll("svg").forEach((g) => {
        g.style.transform =
          "scaleX(" +
          smooth((state.letters - parseFloat(g.style.left) * 0.005) * 1.8) +
          ")";
      });
      rows.forEach((row, i) => {
        const progress = smooth((state.info - i * 0.08) * 1.7);
        row.style.clipPath =
          progress === 1
            ? "none"
            : "inset(0 0 " + (100 - 100 * progress) + "% 0)";
      });
    } else root.classList.remove("light");
    prevX = x;
    prevY = y;
  }
  root.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();

      const delta =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
        [1, 16, innerWidth][e.deltaMode];
      if (!delta) return;
      queued = -1;
      close();
      const engine = api.internalEngine();
      const t = engine.target.get();
      engine.scrollBody.useDuration(motion.matches ? 0 : 68).useFriction(0.78);
      engine.scrollTo.distance(engine.limit.constrain(t - delta) - t, false);
    },
    { passive: false, signal },
  );
  function point(e: PointerEvent) {
    dirty = true;
    x = e.clientX / root.clientWidth;
    y = e.clientY / root.clientHeight;
  }
  root.addEventListener(
    "pointerdown",
    (e) => {
      keyboardFocus = false;
      point(e);
      startX = e.clientX;
      startY = e.clientY;
      drag = false;
    },
    { signal },
  );
  root.addEventListener(
    "pointermove",
    (e) => {
      point(e);
      if (e.buttons && Math.hypot(e.clientX - startX, e.clientY - startY) > 5)
        drag = true;
    },
    { signal },
  );
  root.addEventListener(
    "pointerleave",
    () => {
      dirty = true;
      x = y = -1;
    },
    { signal },
  );
  root.addEventListener(
    "click",
    (e) => {
      const target = e.target as HTMLElement;
      if (target.closest("a") || (drag && e.detail)) return;
      const px = e.clientX / root.clientWidth,
        py = e.clientY / root.clientHeight;
      const clicked = e.detail
        ? bounds.findIndex(
            ({ cx, width, height, slope }) =>
              Math.abs(px - cx) <= width / 2 &&
              Math.abs(py - 0.5) <
                (height / 2) * (1 + (2 * slope * (px - cx)) / width),
          )
        : buttons.indexOf(target.closest("button")!);
      if (selected >= 0) {
        if (closing) open(selected);
        else if (clicked >= 0 && clicked !== selected && state.expand > 0.95)
          open(clicked);
        else close();
      } else open(clicked);
    },
    { signal },
  );
  root.addEventListener(
    "focusin",
    (e) => {
      dirty = true;
      const i = buttons.indexOf(e.target as HTMLButtonElement);
      keyboardFocus =
        i >= 0 && selected < 0 && buttons[i].matches(":focus-visible");
      if (keyboardFocus) api.scrollTo(i, motion.matches);
    },
    { signal },
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        queued = -1;
        close();
        return;
      }
      if (
        !["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key) ||
        selected >= 0
      )
        return;
      e.preventDefault();
      const i =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? buttons.length - 1
            : api.selectedScrollSnap() + (e.key === "ArrowRight" ? 1 : -1);
      buttons[i]?.focus({ preventScroll: true });
    },
    { signal },
  );
  gsap.ticker.add(tick);
  return () => {
    api.off("scroll", invalidate).off("reInit", invalidate);
    settings.disconnect();
    controller.abort();
    gsap.ticker.remove(tick);
    timeline.kill();
    view?.dispose();
    root.classList.remove("gpu");
  };
}
