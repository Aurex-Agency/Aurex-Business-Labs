import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Kalob Adair, owner of Aurex Business Labs";
export const size = { width: 1640, height: 720 };
export const contentType = "image/png";
export default async function Image() {
  const cover = await readFile(
    join(process.cwd(), "public/brand/aurex-social.png"),
  );
  return new Response(new Uint8Array(cover), {
    headers: { "Content-Type": contentType },
  });
}
