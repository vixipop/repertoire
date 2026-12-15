import { writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Edit mode's Save button: writes app/thebirthday/layout.json (placement and
 * sizes) and content.json (the words). Only while running `npm run dev` on your
 * own computer; anywhere else it answers 404, and the editor copies them instead.
 */

const PIECES = ["card", "words", "moon", "star"];
const TEXT = ["head", "open", "summons", "tag", "when", "where"];

const numbers = (o: unknown) =>
  !!o && typeof o === "object" && Object.values(o).every((n) => typeof n === "number" && Number.isFinite(n));

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const { layout, content } = await req.json();
  const layoutOk =
    layout && PIECES.every((k) => numbers(layout[k])) && layout.text && TEXT.every((k) => numbers(layout.text[k]));
  const contentOk =
    content &&
    TEXT.every((k) => Array.isArray(content[k]) && content[k].every((l: unknown) => typeof l === "string" && l.length < 200));
  if (!layoutOk || !contentOk) return new Response("Bad layout or content", { status: 400 });

  const dir = path.join(process.cwd(), "app", "thebirthday");
  await writeFile(path.join(dir, "layout.json"), JSON.stringify(layout, null, 2) + "\n");
  await writeFile(path.join(dir, "content.json"), JSON.stringify(content, null, 2) + "\n");
  return Response.json({ saved: true });
}
