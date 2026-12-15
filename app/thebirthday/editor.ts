/**
 * Edit mode for /thebirthday: open the page with #edit (or ?edit) and every piece
 * of the invite — the paper card, its lettering, the two tarot cards — can be
 * dragged into place, resized and (tarot cards) tilted. Save writes layout.json
 * when running `npm run dev`; anywhere else it copies the layout to paste back.
 *
 * Plain DOM, no React, so the same file also runs in the standalone preview.
 * The layout lives in CSS variables on the page's root (.bday); see globals.css.
 */

export type Layout = {
  card: { x: number; y: number; w: number };
  words: { x: number; y: number; s: number };
  moon: { x: number; y: number; w: number; r: number };
  star: { x: number; y: number; w: number; r: number };
};
type Key = keyof Layout;

const NAMES: Record<Key, string> = {
  card: "Paper card",
  words: "Lettering",
  moon: "The Moon",
  star: "The Star",
};

const STORE = "thebirthday-layout";

/** Writes a layout onto the root as the CSS variables the stylesheet reads. */
export function applyLayout(root: HTMLElement, l: Layout) {
  for (const key of Object.keys(l) as Key[]) {
    for (const [prop, val] of Object.entries(l[key])) {
      root.style.setProperty(`--${key}-${prop}`, String(val));
    }
  }
}

/** The layout as CSS variables, for server rendering (no flash before edit mode). */
export function layoutVars(l: Layout): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of Object.keys(l) as Key[]) {
    for (const [prop, val] of Object.entries(l[key])) out[`--${key}-${prop}`] = String(val);
  }
  return out;
}

export function wantsEdit() {
  return location.hash === "#edit" || new URLSearchParams(location.search).has("edit");
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

export function startEditor(root: HTMLElement, initial: Layout, saveUrl?: string) {
  const saved = (() => {
    try {
      const raw = localStorage.getItem(STORE);
      return raw ? (JSON.parse(raw) as Layout) : null;
    } catch {
      return null;
    }
  })();
  const fresh = () => JSON.parse(JSON.stringify(initial)) as Layout;
  let layout: Layout = saved ?? fresh();
  applyLayout(root, layout);
  root.classList.add("is-editing");

  const card = root.querySelector<HTMLElement>(".bday-card")!;
  const pieces = new Map<Key, HTMLElement>();
  root.querySelectorAll<HTMLElement>("[data-edit]").forEach((el) => pieces.set(el.dataset.edit as Key, el));

  /* ---------- the bar ---------- */
  const bar = document.createElement("div");
  bar.className = "bday-editbar";
  bar.innerHTML = `
    <div class="row"><span class="name"></span><span class="hint">drag to move</span></div>
    <label class="size"><span>Size</span><input type="range"><output></output></label>
    <label class="tilt"><span>Tilt</span><input type="range" min="-45" max="45" step="1"><output></output></label>
    <div class="row">
      <button type="button" class="reset">Reset</button>
      <button type="button" class="done">Done</button>
      <span style="flex:1"></span>
      <button type="button" class="save">Save</button>
    </div>
    <div class="hint status" aria-live="polite"></div>`;
  document.body.append(bar);
  const $ = <T extends Element>(s: string) => bar.querySelector<T>(s)!;
  const nameEl = $<HTMLSpanElement>(".name");
  const size = $<HTMLInputElement>(".size input");
  const sizeOut = $<HTMLOutputElement>(".size output");
  const tiltRow = $<HTMLLabelElement>(".tilt");
  const tilt = $<HTMLInputElement>(".tilt input");
  const tiltOut = $<HTMLOutputElement>(".tilt output");
  const status = $<HTMLDivElement>(".status");

  let picked: Key = "card";

  const sizeOf = (k: Key) => (k === "words" ? layout.words.s : layout[k].w);
  const setSize = (k: Key, v: number) => {
    if (k === "words") layout.words.s = v;
    else layout[k].w = v;
  };
  const sizeRange: Record<Key, [number, number, number]> = {
    card: [50, 130, 1],
    words: [0.6, 1.4, 0.01],
    moon: [10, 50, 0.5],
    star: [10, 50, 0.5],
  };
  const showSize = (k: Key, v: number) => (k === "words" ? `${Math.round(v * 100)}%` : `${round(v)}`);

  const remember = () => {
    try {
      localStorage.setItem(STORE, JSON.stringify(layout));
    } catch {}
  };

  const pick = (k: Key) => {
    picked = k;
    pieces.forEach((el, key) => el.classList.toggle("is-picked", key === k));
    nameEl.textContent = NAMES[k];
    const [min, max, step] = sizeRange[k];
    size.min = String(min);
    size.max = String(max);
    size.step = String(step);
    size.value = String(sizeOf(k));
    sizeOut.textContent = showSize(k, sizeOf(k));
    const tilts = k === "moon" || k === "star";
    tiltRow.style.display = tilts ? "" : "none";
    if (tilts) {
      tilt.value = String(layout[k].r);
      tiltOut.textContent = `${layout[k].r}°`;
    }
  };

  size.addEventListener("input", () => {
    setSize(picked, Number(size.value));
    sizeOut.textContent = showSize(picked, Number(size.value));
    applyLayout(root, layout);
    remember();
  });
  tilt.addEventListener("input", () => {
    if (picked !== "moon" && picked !== "star") return;
    layout[picked].r = Number(tilt.value);
    tiltOut.textContent = `${tilt.value}°`;
    applyLayout(root, layout);
    remember();
  });

  /* ---------- dragging ---------- */
  let drag: { id: number; k: Key; sx: number; sy: number; ox: number; oy: number } | null = null;
  const onDown = (e: PointerEvent) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-edit]");
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    const k = el.dataset.edit as Key;
    pick(k);
    drag = { id: e.pointerId, k, sx: e.clientX, sy: e.clientY, ox: layout[k].x, oy: layout[k].y };
    el.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    const box = card.getBoundingClientRect();
    const piece = layout[drag.k];
    if (drag.k === "card") {
      // vw / dvh
      piece.x = round(drag.ox + (dx / innerWidth) * 100);
      piece.y = round(drag.oy + (dy / innerHeight) * 100);
    } else if (drag.k === "words") {
      // card widths (cqw), for both axes
      piece.x = round(drag.ox + (dx / box.width) * 100);
      piece.y = round(drag.oy + (dy / box.width) * 100);
    } else {
      // % of the card's width and height
      piece.x = round(drag.ox + (dx / box.width) * 100);
      piece.y = round(drag.oy + (dy / box.height) * 100);
    }
    applyLayout(root, layout);
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    remember();
  };
  root.addEventListener("pointerdown", onDown, true);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);

  // Arrow keys nudge the picked piece (Shift for bigger steps).
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 2 : 0.5;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d || (e.target as Element)?.closest?.(".bday-editbar")) return;
    e.preventDefault();
    layout[picked].x = round(layout[picked].x + d[0]);
    layout[picked].y = round(layout[picked].y + d[1]);
    applyLayout(root, layout);
    remember();
  };
  addEventListener("keydown", onKey);

  /* ---------- buttons ---------- */
  $<HTMLButtonElement>(".reset").addEventListener("click", () => {
    layout = fresh();
    try {
      localStorage.removeItem(STORE);
    } catch {}
    applyLayout(root, layout);
    pick(picked);
    status.textContent = "Back to the saved layout.";
  });

  $<HTMLButtonElement>(".save").addEventListener("click", async () => {
    const json = JSON.stringify(layout, null, 2) + "\n";
    if (saveUrl) {
      try {
        const res = await fetch(saveUrl, { method: "POST", headers: { "content-type": "application/json" }, body: json });
        if (res.ok) {
          try {
            localStorage.removeItem(STORE);
          } catch {}
          initial = JSON.parse(json);
          status.textContent = "Saved to layout.json. Commit it to keep it.";
          return;
        }
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(json);
      status.textContent = "Copied the layout. Paste it to Claude to save it for good.";
    } catch {
      status.textContent = "Could not copy. Your layout is kept in this browser for now.";
    }
  });

  const stop = () => {
    root.classList.remove("is-editing");
    pieces.forEach((el) => el.classList.remove("is-picked"));
    root.removeEventListener("pointerdown", onDown, true);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onUp);
    removeEventListener("keydown", onKey);
    bar.remove();
  };
  $<HTMLButtonElement>(".done").addEventListener("click", () => {
    stop();
    if (location.hash === "#edit") history.replaceState(null, "", location.pathname + location.search);
  });

  pick("card");
  return stop;
}
