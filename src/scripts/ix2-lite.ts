// Morgan Veterinary Practice (from Fetch A Vet / Help Save Pets & Vets, 2026-11-29) — a small player for the live site's own Webflow IX2 interactions.
//
// The live Webflow site's interactions (scroll slide-ups, button fills, nav/card hovers, FAQ
// accordions, the "to top" button, logo carousels…) are defined in its webflow.js bundle.
// src/data/ix2.json is that data, trimmed to the events whose elements exist on the live pages
// (2026-11-19, see client-docs/live/ix2.json for the full export). The markup keeps Webflow's
// data-w-id attributes and the inline start styles Webflow publishes, and <html data-wf-page>
// tells which page-scoped events apply — so this replays the same timings and easings.
//
// Supported: SCROLL_INTO_VIEW, MOUSE_OVER/OUT, MOUSE_CLICK/SECOND_CLICK, PAGE_START,
// PAGE_SCROLL_UP/DOWN; actions TRANSFORM_MOVE/SCALE/ROTATE, STYLE_OPACITY, STYLE_TEXT_COLOR,
// STYLE_BACKGROUND_COLOR, STYLE_SIZE, GENERAL_DISPLAY.
import raw from "../data/ix2.json?raw";
const data = JSON.parse(raw);

type Cfg = Record<string, any>;
type Item = [string, Cfg];
type List = { t: string; f: 0 | 1; g: Item[][] };
type Ev = [type: string, target: string, isClass: 0 | 1, list: string, offset: number | null, loop: 0 | 1, delay?: number, mq?: string];
// Webflow breakpoints: d = main (>=992), t = medium (768-991), l = small (480-767), p = tiny (<480).
const BP = () => { const w = window.innerWidth; return w >= 992 ? "d" : w >= 768 ? "t" : w >= 480 ? "l" : "p"; };
const inMq = (mq?: string) => !mq || mq.includes(BP());

const LISTS = (data as any).l as Record<string, List>;
const EVENTS = (data as any).e as Ev[];
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PAGE = document.documentElement.dataset.wfPage || "";

const EASE: Record<string, string> = {
  "": "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  inQuad: "cubic-bezier(0.55, 0.085, 0.68, 0.53)",
  outQuad: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
  inOutQuad: "cubic-bezier(0.455, 0.03, 0.515, 0.955)",
  inCubic: "cubic-bezier(0.55, 0.055, 0.675, 0.19)",
  outCubic: "cubic-bezier(0.215, 0.61, 0.355, 1)",
  inOutCubic: "cubic-bezier(0.645, 0.045, 0.355, 1)",
  inQuart: "cubic-bezier(0.895, 0.03, 0.685, 0.22)",
  outQuart: "cubic-bezier(0.165, 0.84, 0.44, 1)",
  inOutQuart: "cubic-bezier(0.77, 0, 0.175, 1)",
  inExpo: "cubic-bezier(0.95, 0.05, 0.795, 0.035)",
  outExpo: "cubic-bezier(0.19, 1, 0.22, 1)",
  inOutExpo: "cubic-bezier(1, 0, 0, 1)",
};

// ---- per-element transform state (Webflow composes translate3d → scale3d → rotate → skew)
type T = { x: string; y: string; z: string; sx: number; sy: number; sz: number; rx: string; ry: string; rz: string };
const tstate = new WeakMap<HTMLElement, T>();
const getT = (el: HTMLElement): T => {
  let t = tstate.get(el);
  if (t) return t;
  t = { x: "0px", y: "0px", z: "0px", sx: 1, sy: 1, sz: 1, rx: "0deg", ry: "0deg", rz: "0deg" };
  const s = el.style.transform;
  const tr = s.match(/translate3d\(([^,]+),\s*([^,]+),\s*([^)]+)\)/);
  if (tr) [t.x, t.y, t.z] = tr.slice(1).map((v) => (/^-?[\d.]+$/.test(v.trim()) ? `${v.trim()}px` : v.trim()));
  const sc = s.match(/scale3d\(([^,]+),\s*([^,]+),\s*([^)]+)\)/);
  if (sc) [t.sx, t.sy, t.sz] = sc.slice(1).map(Number);
  for (const ax of ["X", "Y", "Z"] as const) {
    const r = s.match(new RegExp(`rotate${ax}\\(([^)]+)\\)`));
    if (r) t[`r${ax.toLowerCase()}` as "rx"] = /deg|rad|turn/.test(r[1]) ? r[1] : `${r[1]}deg`;
  }
  tstate.set(el, t);
  return t;
};
const renderT = (t: T) =>
  `translate3d(${t.x}, ${t.y}, ${t.z}) scale3d(${t.sx}, ${t.sy}, ${t.sz}) rotateX(${t.rx}) rotateY(${t.ry}) rotateZ(${t.rz}) skew(0, 0)`;
const unit = (u?: string, fallback = "px") => (u ? u.toLowerCase() : fallback);

// ---- per-element transitions: one entry per CSS property, merged into style.transition
const trans = new WeakMap<HTMLElement, Map<string, string>>();
const setProp = (el: HTMLElement, prop: string, value: string, duration: number, easing: string) => {
  const map = trans.get(el) ?? new Map<string, string>();
  trans.set(el, map);
  const d = REDUCED ? 0 : duration;
  map.set(prop, `${prop} ${d}ms ${EASE[easing] ?? "linear"}`);
  el.style.transition = [...map.values()].join(", ");
  if (d === 0) {
    // jump: no transition for this change
    map.set(prop, `${prop} 0ms linear`);
    el.style.transition = [...map.values()].join(", ");
  }
  el.style.setProperty(prop, value);
  // Commit an instant jump now, so a transition started in the same frame (the next group)
  // runs from this value instead of the browser merging both changes.
  if (d === 0) void el.offsetWidth;
};

const rgba = (c: Cfg) => `rgba(${c.rValue ?? 0}, ${c.gValue ?? 0}, ${c.bValue ?? 0}, ${c.aValue ?? 1})`;

const apply = (el: HTMLElement, type: string, c: Cfg, instant = false) => {
  const dur = instant ? 0 : c.duration ?? 0;
  const ease = c.easing ?? "";
  switch (type) {
    case "TRANSFORM_MOVE": {
      const t = getT(el);
      if (c.xValue != null) t.x = `${c.xValue}${unit(c.xUnit)}`;
      if (c.yValue != null) t.y = `${c.yValue}${unit(c.yUnit)}`;
      if (c.zValue != null) t.z = `${c.zValue}${unit(c.zUnit)}`;
      return setProp(el, "transform", renderT(t), dur, ease);
    }
    case "TRANSFORM_SCALE": {
      const t = getT(el);
      if (c.xValue != null) t.sx = c.xValue;
      if (c.yValue != null) t.sy = c.yValue;
      if (c.zValue != null) t.sz = c.zValue;
      return setProp(el, "transform", renderT(t), dur, ease);
    }
    case "TRANSFORM_ROTATE": {
      const t = getT(el);
      if (c.xValue != null) t.rx = `${c.xValue}${unit(c.xUnit, "deg")}`;
      if (c.yValue != null) t.ry = `${c.yValue}${unit(c.yUnit, "deg")}`;
      if (c.zValue != null) t.rz = `${c.zValue}${unit(c.zUnit, "deg")}`;
      return setProp(el, "transform", renderT(t), dur, ease);
    }
    case "STYLE_OPACITY":
      return setProp(el, "opacity", String(c.value), dur, ease);
    case "STYLE_TEXT_COLOR":
      return setProp(el, "color", rgba(c), dur, ease);
    case "STYLE_BACKGROUND_COLOR":
      return setProp(el, "background-color", rgba(c), dur, ease);
    case "STYLE_SIZE": {
      const size = (v: any, u?: string) => (u === "AUTO" ? "auto" : `${v}${unit(u)}`);
      if (c.widthUnit) setProp(el, "width", size(c.widthValue, c.widthUnit), dur, ease);
      if (c.heightUnit) setProp(el, "height", size(c.heightValue, c.heightUnit), dur, ease);
      return;
    }
    case "GENERAL_DISPLAY":
      el.style.display = c.value;
      return;
  }
};

// ---- targets
const byWid = (id: string) => {
  const w = id.includes("|") ? id.split("|")[1] : id;
  return [...document.querySelectorAll<HTMLElement>(`[data-w-id="${w}"]`)];
};
const targets = (c: Cfg, evEl: HTMLElement | null): HTMLElement[] => {
  const t = c.target || {};
  if (t.useEventTarget === "CHILDREN") return evEl && t.selector ? [...evEl.querySelectorAll<HTMLElement>(t.selector)] : [];
  if (t.useEventTarget === "SIBLINGS")
    return evEl?.parentElement && t.selector ? [...evEl.parentElement.children].filter((s): s is HTMLElement => s !== evEl && s.matches(t.selector)) : [];
  if (t.useEventTarget === true || (!t.id && !t.selector)) return evEl ? [evEl] : [];
  if (t.selector) return [...document.querySelectorAll<HTMLElement>(t.selector)];
  if (t.id) return byWid(t.id);
  return [];
};

// ---- playing a list: groups run one after another; items in a group run together
const runs = new WeakMap<object, number[]>();
const play = (listId: string, evEl: HTMLElement | null, key: object, loop = false, delay = 0) => {
  const list = LISTS[listId];
  if (!list) return;
  if (delay > 0 && !REDUCED) {
    window.setTimeout(() => play(listId, evEl, key, loop), delay);
    return;
  }
  (runs.get(key) ?? []).forEach((id) => window.clearTimeout(id));
  const timers: number[] = [];
  runs.set(key, timers);
  let at = 0;
  const total = () => list.g.reduce((sum, g) => sum + Math.max(0, ...g.map(([, c]) => (c.delay ?? 0) + (c.duration ?? 0))), 0);
  list.g.forEach((group, gi) => {
    const start = at;
    for (const [type, c] of group) {
      const fire = () => targets(c, evEl).forEach((el) => apply(el, type, c, gi === 0 && list.f === 1));
      const delay = REDUCED || (gi === 0 && list.f === 1) ? 0 : start + (c.delay ?? 0);
      if (delay === 0) fire();
      else timers.push(window.setTimeout(fire, delay));
    }
    // A start-state first group is applied instantly (its stored durations are not played).
    if (gi === 0 && list.f === 1) return;
    at += REDUCED ? 0 : Math.max(0, ...group.map(([, c]) => (c.delay ?? 0) + (c.duration ?? 0)));
  });
  if (loop && !REDUCED) timers.push(window.setTimeout(() => play(listId, evEl, key, true), Math.max(total(), 16)));
};

// Initial state: lists that use their first group as the start state set it on load.
const initial = (listId: string, evEl: HTMLElement | null) => {
  const list = LISTS[listId];
  if (!list || !list.f) return;
  for (const [type, c] of list.g[0] ?? []) targets(c, evEl).forEach((el) => apply(el, type, c, true));
};

// Webflow applies a hover trigger's "mouse out" list on load, so an element starts in its
// hovered-out state (Fetch A Vet: the hero's "Bluffton Area Services" button shows on hover only).
const settle = (listId: string, evEl: HTMLElement | null) => {
  for (const group of LISTS[listId]?.g ?? []) for (const [type, c] of group) targets(c, evEl).forEach((el) => apply(el, type, c, true));
};

// ---- events
const pageEvent = (target: string) => target.startsWith("page:");
const applies = (target: string) => {
  if (pageEvent(target)) return target.slice(5) === PAGE;
  if (target.includes("|")) return target.split("|")[0] === PAGE;
  return true;
};
const elementsFor = (target: string, isClass: 0 | 1) =>
  isClass ? [...document.querySelectorAll<HTMLElement>(target)] : byWid(target);

const clickState = new WeakMap<HTMLElement, boolean>();
const scrollHandlers: ((dir: "up" | "down") => void)[] = [];

for (const [type, target, isClass, listId, offset, loop, evDelay = 0, mq] of EVENTS) {
  if (!applies(target)) continue;
  if (!inMq(mq)) continue;
  if (pageEvent(target)) {
    if (type === "PAGE_START") {
      initial(listId, null);
      play(listId, null, {}, !!loop, evDelay);
    } else if (type === "PAGE_FINISH") {
      initial(listId, null);
      const run = () => play(listId, null, {}, !!loop, evDelay);
      if (document.readyState === "complete") run();
      else window.addEventListener("load", run, { once: true });
    } else if (type === "PAGE_SCROLL_UP" || type === "PAGE_SCROLL_DOWN") {
      const key = {};
      scrollHandlers.push((dir) => {
        if ((dir === "up") === (type === "PAGE_SCROLL_UP")) play(listId, null, key);
      });
    }
    continue;
  }
  for (const el of elementsFor(target, isClass)) {
    initial(listId, el);
    switch (type) {
      case "SCROLL_INTO_VIEW": {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              io.disconnect();
              play(listId, el, el, false, evDelay);
            }
          },
          { rootMargin: `0px 0px -${offset ?? 0}% 0px` }
        );
        io.observe(el);
        break;
      }
      case "MOUSE_OVER":
        el.addEventListener("mouseenter", () => play(listId, el, el));
        break;
      case "MOUSE_OUT":
        settle(listId, el);
        el.addEventListener("mouseleave", () => play(listId, el, el));
        break;
      case "MOUSE_CLICK":
        el.addEventListener("click", () => {
          if (clickState.get(el)) return;
          play(listId, el, el);
        });
        break;
      case "MOUSE_SECOND_CLICK":
        el.addEventListener("click", () => {
          if (!clickState.get(el)) return;
          play(listId, el, el);
        });
        break;
    }
  }
}

// first/second click alternate per element (runs after both listeners fire)
document.addEventListener("click", (e) => {
  const el = (e.target as Element).closest<HTMLElement>("[data-w-id]");
  if (!el) return;
  const hasSecond = EVENTS.some(([t, target]) => t === "MOUSE_SECOND_CLICK" && byWid(target).includes(el));
  if (hasSecond) clickState.set(el, !clickState.get(el));
});

if (scrollHandlers.length) {
  let last = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (y === last) return;
      const dir = y > last ? "down" : "up";
      last = y;
      scrollHandlers.forEach((h) => h(dir));
    },
    { passive: true }
  );
}
