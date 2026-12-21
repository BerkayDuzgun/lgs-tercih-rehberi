import { readFileSync } from "node:fs";
import { join } from "node:path";

export const dynamic = "force-static";

/** out/sw.js: her derlemede yeni sürüm damgası alır, böylece tarayıcı güncellemeyi fark eder */
export function GET() {
  const kod = readFileSync(join(process.cwd(), "src", "pwa", "sw.js"), "utf8").replace("__SURUM__", Date.now().toString(36));
  return new Response(kod, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
}
