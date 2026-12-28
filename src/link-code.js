/** link-code.js — Packs a small object into the part of a link after "#", which browsers don't send to the server.
 * "z." is compressed, "b." is plain. Unpacking never throws and never runs anything. */
const linkCode = (() => {
  "use strict";
  /** Bytes as text that is safe in a link (base64url). */
  const from = bytes => {
    let s = "";
    // Turn each byte into a character.
    for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const to = text => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  /** Runs bytes through a compression or decompression stream. */
  async function pipe(bytes, stream) {
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  }
  /** @returns {Promise<string|null>} The code, or null when it would be longer than `max`. */
  async function pack(value, max = 3500) {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    const code =
      typeof CompressionStream === "function" ? "z." + from(await pipe(bytes, new CompressionStream("deflate-raw"))) : "b." + from(bytes);
    return code.length <= max ? code : null;
  }
  /** @returns {Promise<*>} The value, or null when the code is broken or too long. */
  async function unpack(code, max = 3500) {
    try {
      if (typeof code !== "string" || code.length > max || !/^[zb]\.[A-Za-z0-9_-]+$/.test(code)) return null;
      let bytes = to(code.slice(2));
      if (code[0] === "z") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
      // A small code can unpack into something huge.
      return bytes.length > 60000 ? null : JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return null;
    }
  }
  return { pack, unpack };
})();
if (typeof module === "object" && module.exports) module.exports = linkCode;
