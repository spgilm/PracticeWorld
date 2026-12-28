/**
 * share-setup.js — "Set up another device": settings and My day travel in a link (#setup=…), never
 * through a server. Stickers, notes, About me and progress stay behind. Links over 2,000 characters
 * are refused. Decoding checks the same rules as a backup file before anything changes.
 */
const shareSetup = (() => {
  const MAX = 2000;
  const allowed = [
    /^practiceworld\.(display\.v1|larger-text\.v1|play-access\.v1|reading\.v1|choices\.v1|simple\.v1|interests\.v1|celebrate\.v1|sky|sounds\.v1|speech-rate|avatar\.v1|guide\.v1|talk-board\.v1)$/,
    /^practiceworld\.myday\.v2\.(Sun|Moon|Star)$/
  ];
  const pick = data => Object.fromEntries(Object.entries(data).filter(([k, v]) => typeof v === "string" && allowed.some(r => r.test(k))));
  const b64url = {
    /** Bytes as text that is safe in a link (base64url). */
    from: bytes => {
      let s = "";
      // Turn each byte into a character.
      for (const b of bytes) s += String.fromCharCode(b);
      return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    },
    /** Text from a link back into bytes. */
    to: text => {
      const s = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
      return Uint8Array.from(s, c => c.charCodeAt(0));
    }
  };
  const canZip = () => typeof CompressionStream === "function" && typeof DecompressionStream === "function";
  /** Runs bytes through a compression or decompression stream. */
  async function pipe(bytes, stream) {
    const out = await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer();
    return new Uint8Array(out);
  }
  /** Collects the shareable saves from storage. */
  function collect(storage) {
    const data = {};
    // Read every key in storage; `pick` then keeps the ones a setup can share.
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k) data[k] = storage.getItem(k);
    }
    return pick(data);
  }
  /** setup → "z.<base64url>" (compressed) or "b.<base64url>" (plain). Throws when too long. */
  async function encode(data) {
    const json = new TextEncoder().encode(JSON.stringify({ app: "PracticeWorld", format: 1, data: pick(data) }));
    const code = canZip() ? "z." + b64url.from(await pipe(json, new CompressionStream("deflate-raw"))) : "b." + b64url.from(json);
    if (code.length > MAX) throw new Error("This setup is too big for a link. Use Back up or move my data instead.");
    return code;
  }
  /** "#setup=…" → {ok, data, count} or {ok:false, error}. Never throws. */
  async function decode(hash) {
    try {
      const code = String(hash).replace(/^#?setup=/, "");
      if (!/^[zb]\.[A-Za-z0-9_-]+$/.test(code) || code.length > MAX)
        return { ok: false, error: "This setup link is not complete. Ask for a new one." };
      let bytes = b64url.to(code.slice(2));
      if (code[0] === "z") {
        if (!canZip()) return { ok: false, error: "This browser can't open compressed setup links." };
        bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
      }
      const parsed = practiceBackupRules().parse(new TextDecoder().decode(bytes));
      if (!parsed.ok) return { ok: false, error: "This setup link is not from PracticeWorld." };
      const data = pick(parsed.data);
      return { ok: true, data, count: Object.keys(data).length };
    } catch {
      return { ok: false, error: "This setup link is not complete. Ask for a new one." };
    }
  }
  const practiceBackupRules = () => globalThis.practiceBackup || require("./backup.js");
  /** Plain-language list of what a setup changes. */
  const describe = data => [
    ...new Set(
      Object.keys(data).map(k =>
        k.startsWith("practiceworld.myday")
          ? "My day"
          : k.includes("avatar")
            ? "Avatar"
            : k.includes("interests")
              ? "Interests"
              : "Settings"
      )
    )
  ];
  return { MAX, allowed, pick, collect, encode, decode, describe };
})();
if (typeof module === "object" && module.exports) module.exports = shareSetup;
else globalThis.shareSetup = shareSetup;
