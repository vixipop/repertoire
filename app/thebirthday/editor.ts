/**
 * Edit mode for /thebirthday, opened with #edit (or ?edit). It works like a
 * design tool:
 *  - click a piece to select it, drag to move it; the bar resizes (and tilts
 *    the tarot cards);
 *  - every text element is its own layer; double-click one (or tap it again
 *    once selected) to type into it. Enter starts a new line; Esc or a click
 *    elsewhere finishes;
 *  - click a blank part of the oval to select all the lettering at once;
 *  - Save writes layout.json and content.json under `npm run dev`; anywhere
 *    else it copies both, to paste back.
 *
 * Plain DOM, no React, so the same file also runs in the standalone preview.
 */

export type TextKey = "head" | "open" | "summons" | "tag" | "when" | "where";
export const TEXT_KEYS: TextKey[] = ["head", "open", "summons", "tag", "when", "where"];

type Move = { x: number; y: number };
type Scaled = Move & { s: number };
type Sized = Move & { w: number };
type Tilted = Sized & { r: number };

export type Layout = {
  card: Sized;
  words: Scaled;
  moon: Tilted;
  star: Tilted;
  text: Record<TextKey, Scaled>;
};
export type Content = Record<TextKey, string[]>;

type PieceKey = "card" | "words" | "moon" | "star" | TextKey;

const NAMES: Record<PieceKey, string> = {
  card: "Paper card",
  words: "All lettering",
  moon: "The Moon",
  star: "The Star",
  head: "Heading",
  open: "Opening lines",
  summons: "Summons",
  tag: "Tagline",
  when: "Date & time",
  where: "Venue",
};

const STORE = "thebirthday-edit";
const isText = (k: PieceKey): k is TextKey => (TEXT_KEYS as string[]).includes(k);

/** The transform for one text layer (cqw = 1% of the card's width). */
export function textTransform(t: Scaled) {
  return `translate(${t.x}cqw, ${t.y}cqw) scale(${t.s})`;
}

/** The card, lettering block and tarot cards are CSS variables on the page's root. */
export function layoutVars(l: Layout): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of ["card", "words", "moon", "star"] as const) {
    for (const [prop, val] of Object.entries(l[key])) out[`--${key}-${prop}`] = String(val);
  }
  return out;
}

export function applyLayout(root: HTMLElement, l: Layout) {
  for (const [k, v] of Object.entries(layoutVars(l))) root.style.setProperty(k, v);
  for (const k of TEXT_KEYS) {
    const el = root.querySelector<HTMLElement>(`[data-edit="${k}"]`);
    if (el && l.text?.[k]) el.style.transform = textTransform(l.text[k]);
  }
}

function fillLines(el: HTMLElement, lines: string[]) {
  el.replaceChildren(
    ...lines.map((line) => {
      const span = document.createElement("span");
      span.textContent = line;
      return span;
    }),
  );
}

export function applyContent(root: HTMLElement, c: Content) {
  for (const k of TEXT_KEYS) {
    const el = root.querySelector<HTMLElement>(`[data-edit="${k}"]`);
    if (el && c[k]) fillLines(el, c[k]);
  }
}

export function wantsEdit() {
  return location.hash === "#edit" || new URLSearchParams(location.search).has("edit");
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export function startEditor(root: HTMLElement, initialLayout: Layout, initialContent: Content, saveUrl?: string) {
  const stored = (() => {
    try {
      const raw = localStorage.getItem(STORE);
      return raw ? (JSON.parse(raw) as { layout: Layout; content: Content }) : null;
    } catch {
      return null;
    }
  })();
  let layout: Layout = stored?.layout ?? clone(initialLayout);
  let content: Content = stored?.content ?? clone(initialContent);
  applyLayout(root, layout);
  applyContent(root, content);
  root.classList.add("is-editing");

  const card = root.querySelector<HTMLElement>(".bday-card")!;
  const pieces = new Map<PieceKey, HTMLElement>();
  root.querySelectorAll<HTMLElement>("[data-edit]").forEach((el) => pieces.set(el.dataset.edit as PieceKey, el));

  const piece = (k: PieceKey): Move & Partial<Scaled & Tilted> => (isText(k) ? layout.text[k] : layout[k]);

  const remember = () => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ layout, content }));
    } catch {}
  };

  /* ---------- the bar ---------- */
  const bar = document.createElement("div");
  bar.className = "bday-editbar";
  bar.innerHTML = `
    <div class="row"><span class="name"></span><span class="hint how"></span></div>
    <label class="size"><span>Size</span><input type="range"><output></output></label>
    <label class="tilt"><span>Tilt</span><input type="range" min="-45" max="45" step="1"><output></output></label>
    <div class="row">
      <button type="button" class="edit-text">Edit text</button>
      <button type="button" class="reset">Reset</button>
      <button type="button" class="done">Done</button>
      <span style="flex:1"></span>
      <button type="button" class="save">Save</button>
    </div>
    <div class="hint status" aria-live="polite"></div>`;
  document.body.append(bar);
  const $ = <T extends Element>(s: string) => bar.querySelector<T>(s)!;
  const nameEl = $<HTMLSpanElement>(".name");
  const howEl = $<HTMLSpanElement>(".how");
  const size = $<HTMLInputElement>(".size input");
  const sizeOut = $<HTMLOutputElement>(".size output");
  const tiltRow = $<HTMLLabelElement>(".tilt");
  const tilt = $<HTMLInputElement>(".tilt input");
  const tiltOut = $<HTMLOutputElement>(".tilt output");
  const editBtn = $<HTMLButtonElement>(".edit-text");
  const status = $<HTMLDivElement>(".status");

  let picked: PieceKey = "card";
  let typing: TextKey | null = null;

  const scales = (k: PieceKey) => isText(k) || k === "words";
  const sizeOf = (k: PieceKey) => (scales(k) ? piece(k).s! : piece(k).w!);
  const setSize = (k: PieceKey, v: number) => {
    const p = piece(k);
    if (scales(k)) p.s = v;
    else p.w = v;
  };
  const rangeOf = (k: PieceKey): [number, number, number] =>
    scales(k) ? [0.4, 2.5, 0.01] : k === "card" ? [50, 130, 1] : [10, 50, 0.5];
  const showSize = (k: PieceKey, v: number) => (scales(k) ? `${Math.round(v * 100)}%` : `${round(v)}`);

  const pick = (k: PieceKey) => {
    if (typing && typing !== k) stopTyping();
    picked = k;
    pieces.forEach((el, key) => el.classList.toggle("is-picked", key === k));
    nameEl.textContent = NAMES[k];
    howEl.textContent = isText(k) ? "drag to move · double-click to type" : "drag to move";
    const [min, max, step] = rangeOf(k);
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
    editBtn.style.display = isText(k) ? "" : "none";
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

  /* ---------- typing into a text layer ---------- */
  const startTyping = (k: TextKey) => {
    if (typing === k) return;
    if (typing) stopTyping();
    pick(k);
    const el = pieces.get(k)!;
    typing = k;
    el.classList.add("is-typing");
    el.contentEditable = "true";
    el.spellcheck = false;
    el.focus();
    // put the caret at the end, as a design tool does on double-click
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    status.textContent = "Typing. Enter for a new line, Esc to finish.";
  };

  const stopTyping = () => {
    if (!typing) return;
    const k = typing;
    const el = pieces.get(k)!;
    typing = null;
    const lines = el.innerText
      .replace(/ /g, " ")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""))
      .filter((l, i, all) => l.length || (i > 0 && i < all.length - 1));
    content[k] = lines.length ? lines : [""];
    el.contentEditable = "false";
    el.classList.remove("is-typing");
    fillLines(el, content[k]);
    getSelection()?.removeAllRanges();
    remember();
    status.textContent = "";
  };

  editBtn.addEventListener("click", () => {
    if (isText(picked)) startTyping(picked);
  });

  /* ---------- dragging ---------- */
  let drag: { id: number; k: PieceKey; sx: number; sy: number; ox: number; oy: number; moved: boolean; wasPicked: boolean } | null = null;

  const onDown = (e: PointerEvent) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-edit]");
    if (!el) return;
    const k = el.dataset.edit as PieceKey;
    if (typing === k) return; // clicks inside the text being typed place the caret
    if (typing) stopTyping();
    e.preventDefault();
    e.stopPropagation();
    const wasPicked = picked === k;
    pick(k);
    const p = piece(k);
    drag = { id: e.pointerId, k, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, moved: false, wasPicked };
    el.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    const box = card.getBoundingClientRect();
    const p = piece(drag.k);
    if (drag.k === "card") {
      p.x = round(drag.ox + (dx / innerWidth) * 100);
      p.y = round(drag.oy + (dy / innerHeight) * 100);
    } else if (drag.k === "moon" || drag.k === "star") {
      p.x = round(drag.ox + (dx / box.width) * 100);
      p.y = round(drag.oy + (dy / box.height) * 100);
    } else {
      // lettering: card widths (cqw) on both axes
      p.x = round(drag.ox + (dx / box.width) * 100);
      p.y = round(drag.oy + (dy / box.width) * 100);
    }
    applyLayout(root, layout);
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { k, moved, wasPicked } = drag;
    drag = null;
    if (moved) remember();
    // touch has no double-click: tapping a text layer that is already selected starts typing
    else if (wasPicked && isText(k) && e.pointerType !== "mouse") startTyping(k);
  };
  const onDbl = (e: MouseEvent) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-edit]");
    const k = el?.dataset.edit as PieceKey | undefined;
    if (k && isText(k)) {
      e.preventDefault();
      startTyping(k);
    }
  };
  // a click on empty water ends typing and keeps the current selection
  const onOutside = (e: PointerEvent) => {
    if (!typing) return;
    const t = e.target as Element;
    if (t.closest(".bday-editbar") || t.closest(`[data-edit="${typing}"]`)) return;
    stopTyping();
  };

  root.addEventListener("pointerdown", onDown, true);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("dblclick", onDbl);
  document.addEventListener("pointerdown", onOutside, true);

  const onKey = (e: KeyboardEvent) => {
    if (typing) {
      if (e.key === "Escape") {
        e.preventDefault();
        stopTyping();
      }
      return; // every other key types
    }
    if ((e.target as Element)?.closest?.(".bday-editbar")) return;
    if (e.key === "Enter" && isText(picked)) {
      e.preventDefault();
      startTyping(picked);
      return;
    }
    const step = e.shiftKey ? 2 : 0.5;
    const d = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    const p = piece(picked);
    p.x = round(p.x + d[0]);
    p.y = round(p.y + d[1]);
    applyLayout(root, layout);
    remember();
  };
  addEventListener("keydown", onKey);

  /* ---------- buttons ---------- */
  $<HTMLButtonElement>(".reset").addEventListener("click", () => {
    if (typing) stopTyping();
    layout = clone(initialLayout);
    content = clone(initialContent);
    try {
      localStorage.removeItem(STORE);
    } catch {}
    applyLayout(root, layout);
    applyContent(root, content);
    pick(picked);
    status.textContent = "Back to the saved version.";
  });

  $<HTMLButtonElement>(".save").addEventListener("click", async () => {
    if (typing) stopTyping();
    const body = JSON.stringify({ layout, content }, null, 2) + "\n";
    if (saveUrl) {
      try {
        const res = await fetch(saveUrl, { method: "POST", headers: { "content-type": "application/json" }, body });
        if (res.ok) {
          try {
            localStorage.removeItem(STORE);
          } catch {}
          initialLayout = clone(layout);
          initialContent = clone(content);
          status.textContent = "Saved to layout.json and content.json. Commit them to keep them.";
          return;
        }
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(body);
      status.textContent = "Copied. Paste it to Claude to save it for good.";
    } catch {
      status.textContent = "Could not copy. Your edits are kept in this browser for now.";
    }
  });

  const stop = () => {
    if (typing) stopTyping();
    root.classList.remove("is-editing");
    pieces.forEach((el) => el.classList.remove("is-picked"));
    root.removeEventListener("pointerdown", onDown, true);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onUp);
    root.removeEventListener("dblclick", onDbl);
    document.removeEventListener("pointerdown", onOutside, true);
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
