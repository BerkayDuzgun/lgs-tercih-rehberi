// Node testlerinde src/lib'in uzantısız göreli içe aktarmalarını (./bicim) .ts dosyasına çözer.
// Kullanım: node --experimental-strip-types --import ./tests/uzanti.mjs --test tests/*.test.ts
import { register } from "node:module";

const kanca = `export async function resolve(s, c, n) {
  try { return await n(s, c); } catch (e) {
    if (/^\\.\\.?\\//.test(s) && !/\\.[a-z]+$/i.test(s)) return n(s + ".ts", c);
    throw e;
  }
}`;
register("data:text/javascript," + encodeURIComponent(kanca));
