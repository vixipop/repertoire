import { writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Edit mode's Save button: writes app/thebirthday/layout.json. Only while running
 * `npm run dev` on your own computer; anywhere else it answers 404, and the
 * editor copies the layout instead.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const body = await req.json();
  const ok =
    body && ["card", "words", "moon", "star"].every((k) => typeof body[k] === "object") &&
    Object.values(body as Record<string, Record<string, unknown>>).every((v) => Object.values(v).every((n) => typeof n === "number" && Number.isFinite(n)));
  if (!ok) return new Response("Bad layout", { status: 400 });
  const file = path.join(process.cwd(), "app", "thebirthday", "layout.json");
  await writeFile(file, JSON.stringify(body, null, 2) + "\n");
  return Response.json({ saved: true });
}
