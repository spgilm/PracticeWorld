/**
 * account.js — Optional accounts (roadmap item 81). PracticeWorld works fully with no account.
 * Nothing loads until someone opens the Account screen, or a sign-in is already saved on this device.
 * The Supabase library comes from jsDelivr, pinned with an integrity hash. The sign-in session is kept
 * under "pw-account-session", outside the practiceworld.* keys, so backup files, demo mode and
 * player switching never copy it. The publishable key is safe to ship: row-level security limits
 * every row to its owner (see supabase/migrations).
 */
const accountKit = (() => {
  "use strict";
  const CONFIG = Object.freeze({
    url: "https://ktxrgsszizdzkijzmxuy.supabase.co",
    key: "sb_publishable_6lJ8wZDrfOiCogga3_VkjQ_QPbxHk06",
    lib: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js",
    integrity: "sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p",
    storageKey: "pw-account-session"
  });
  const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

  /** Friendly words for errors from Auth. Never shows raw server text. */
  function friendly(error) {
    const m = String(error?.message || error || "").toLowerCase();
    if (/anonymous sign-ins are disabled|anonymous.*disabled/.test(m))
      return "Guest sign-in isn't turned on yet. You can use an email link instead, or keep using PracticeWorld without an account.";
    if (/provider is not enabled|unsupported provider/.test(m))
      return "Google sign-in isn't set up yet. You can use an email link instead.";
    if (/rate limit|too many|seconds/.test(m)) return "Too many sign-in emails were sent. Wait a few minutes and try again.";
    if (/failed to fetch|network|offline|load failed/.test(m))
      return "You're offline. PracticeWorld still works on this device. Try again when you're back online.";
    if (/invalid.*email|email.*invalid/.test(m)) return "Check the email address and try again.";
    return "Something went wrong with the account. PracticeWorld still works on this device.";
  }

  /**
   * Make an account controller. Everything it touches is passed in, so tests can mock it.
   * @param {{storage:Storage,online:()=>boolean,loadLibrary:()=>Promise<{createClient:Function}>,redirect:()=>string,hasAuthReturn?:()=>boolean,demo?:()=>boolean}} deps
   */
  function create(deps) {
    let client = null,
      loading = null,
      user = null,
      status = "signed-out",
      message = "",
      // Goes up when the sign-in is cleared here, so an old client that is still busy is ignored.
      turns = 0;
    const listeners = new Set();
    /** A new state, told to everything that shows it. */
    const set = (next, msg = "") => {
      status = next;
      message = msg;
      // Tell everything that shows the account state. One that breaks doesn't stop the others.
      for (const f of listeners)
        try {
          f(snapshot());
        } catch {}
    };
    /** What the screens may know: the state, the message and who is signed in. */
    const snapshot = () => ({
      status,
      message,
      user: user ? { id: user.id, guest: !!user.is_anonymous, email: user.email || "" } : null,
      loaded: !!client
    });
    /** Was someone signed in on this device before? */
    const hasSaved = () => {
      try {
        return !!deps.storage.getItem(CONFIG.storageKey);
      } catch {
        return false;
      }
    };

    /** Loads the sign-in library and makes the client once. Fails in demo mode or offline. */
    async function ensure() {
      if (client) return client;
      if (deps.demo?.()) throw new Error("demo");
      if (!deps.online()) throw new Error("offline");
      loading ||= deps
        .loadLibrary()
        /** Makes the client, keeping the sign-in in this browser under its own key. */
        .then(lib => {
          const turn = turns;
          client = lib.createClient(CONFIG.url, CONFIG.key, {
            auth: {
              storageKey: CONFIG.storageKey,
              // After signing out without internet, nothing this client still does may write the sign-in back (959).
              storage: {
                getItem: k => deps.storage.getItem(k),
                setItem: (k, v) => {
                  if (turn === turns) deps.storage.setItem(k, v);
                },
                removeItem: k => deps.storage.removeItem(k)
              },
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: true,
              flowType: "pkce"
            }
          });
          /** Whenever the sign-in changes (signed in, signed out, refreshed), keep the user and say the new state. */
          client.auth.onAuthStateChange((event, session) => {
            if (turn !== turns) return;
            user = session?.user || null;
            set(user ? "signed-in" : "signed-out");
          });
          return client;
        })
        .catch(e => {
          // Loading failed: allow another try later, and pass the error on.
          loading = null;
          throw e;
        });
      return loading;
    }
    /** Takes the sign-in off this device, whatever the account service says. */
    function forget() {
      turns++;
      client?.auth.stopAutoRefresh?.();
      client = loading = user = null;
      // The sign-in and what the library keeps next to it.
      for (const end of ["", "-code-verifier", "-user"])
        try {
          deps.storage.removeItem(CONFIG.storageKey + end);
        } catch {}
    }
    /** Runs an account action unless demo mode is on or the device is offline. Errors become plain messages; it returns the account state. */
    async function guard(run) {
      if (deps.demo?.()) {
        set(status, "Accounts are off in demo mode. Leave the demo to use your own account.");
        return snapshot();
      }
      if (!deps.online()) {
        set(status === "signed-in" ? "signed-in" : "offline", friendly("offline"));
        return snapshot();
      }
      try {
        const c = await ensure();
        const { error } = (await run(c)) || {};
        if (error) set(user ? "signed-in" : "signed-out", friendly(error));
      } catch (e) {
        set(user ? "signed-in" : deps.online() ? "error" : "offline", friendly(e));
      }
      return snapshot();
    }
    /** Called at startup: only loads the library when a sign-in is saved here or a sign-in link just returned. */
    async function restore() {
      if (!hasSaved() && !deps.hasAuthReturn?.()) return snapshot();
      /** Reads the saved sign-in and says whether someone is signed in. */
      return guard(async c => {
        const { data, error } = await c.auth.getSession();
        user = data?.session?.user || null;
        set(user ? "signed-in" : "signed-out");
        return { error };
      });
    }
    /** Make sure this user has a profile row (no name needed). */
    const ensureProfile = c => (user ? c.from("profiles").upsert({ id: user.id }, { onConflict: "id", ignoreDuplicates: true }) : null);
    /** Deletes this person's photos from cloud storage, folder by folder. */
    async function dropPhotos(c) {
      const store = c.storage.from("pw-photos");
      // Look through each of the eight player folders for photos to delete.
      for (let n = 1; n <= 8; n++) {
        const folder = user.id + "/p" + n,
          { data, error } = await store.list(folder, { limit: 1000 });
        if (error) throw error;
        if (data?.length) {
          const r = await store.remove(data.map(f => folder + "/" + f.name));
          if (r.error) throw r.error;
        }
      }
    }
    const api = {
      CONFIG,
      friendly,
      snapshot,
      hasSaved,
      restore,
      /** Calls `f` whenever the account state changes. Returns a function that stops it. */
      onChange: f => {
        listeners.add(f);
        return () => listeners.delete(f);
      },
      /** The loaded client, or null. Sync uses it only when someone is signed in. */
      client: () => (user ? client : null),
      /** Starts a guest account without an email. */
      guest: () =>
        guard(async c => {
          const { data, error } = await c.auth.signInAnonymously();
          if (!error) {
            user = data.user;
            set("signed-in");
            await ensureProfile(c);
          }
          return { error };
        }),
      /** Sends a sign-in link, after checking that the address looks right. */
      email: address => {
        const value = String(address || "").trim();
        if (!EMAIL.test(value)) {
          set(status, "Check the email address and try again.");
          return Promise.resolve(snapshot());
        }
        /** Sends a sign-in link to the email address. It works in this browser. */
        return guard(async c => {
          const { error } = await c.auth.signInWithOtp({ email: value, options: { emailRedirectTo: deps.redirect() } });
          if (!error) set(status, "Check your email for a sign-in link. It works in this browser.");
          return { error };
        });
      },
      google: () => guard(c => c.auth.signInWithOAuth({ provider: "google", options: { redirectTo: deps.redirect() } })),
      /** A guest keeps their account by adding an email. */
      keepWithEmail: address => {
        const value = String(address || "").trim();
        if (!EMAIL.test(value)) {
          set(status, "Check the email address and try again.");
          return Promise.resolve(snapshot());
        }
        /** Adds an email to a guest account, so the account can be kept. */
        return guard(async c => {
          const { error } = await c.auth.updateUser({ email: value });
          if (!error) set("signed-in", "Check your email to confirm. Then this account is yours to keep.");
          return { error };
        });
      },
      /**
       * Signs out on this device, also without internet. What is saved here stays. The account service is told when it can be reached;
       * when it can't, the message says that apart (959).
       */
      signOut: async () => {
        if (deps.demo?.()) return guard(() => null);
        let told = false;
        if (deps.online())
          try {
            told = !(await (await ensure()).auth.signOut()).error;
          } catch {}
        if (told) user = null;
        else forget();
        set(
          "signed-out",
          told
            ? "You're signed out. Everything on this device is still here."
            : "You're signed out on this device, and nobody can open the account from here. The account service couldn't be told, because it couldn't be reached. Everything on this device is still here."
        );
        return snapshot();
      },
      /** Deletes every saved photo copy. Storage files don't go with the account by themselves, so this comes first. */
      removePhotos: () => (user && client?.storage ? dropPhotos(client) : Promise.resolve()),
      /** Deletes the account and its cloud copy. Things on this device stay. */
      deleteAccount: () =>
        guard(async c => {
          if (c.storage) await dropPhotos(c);
          const { error } = await c.rpc("pw_delete_my_account");
          if (error) return { error };
          await c.auth.signOut({ scope: "local" });
          user = null;
          set("signed-out", "Your account and its cloud copy are deleted. Everything on this device is still here.");
          return {};
        }),
      ensureProfile: () => (client && user ? ensureProfile(client) : null)
    };
    return api;
  }

  /** Load the pinned library with a script tag and an integrity check. */
  function loadLibrary(doc = globalThis.document) {
    if (globalThis.supabase?.createClient) return Promise.resolve(globalThis.supabase);
    /** Adds the script tag for the library, with its integrity check, and waits for it. */
    return new Promise((resolve, reject) => {
      const s = doc.createElement("script");
      s.src = CONFIG.lib;
      s.integrity = CONFIG.integrity;
      s.crossOrigin = "anonymous";
      s.referrerPolicy = "no-referrer";
      s.onload = () => (globalThis.supabase?.createClient ? resolve(globalThis.supabase) : reject(new Error("network")));
      /** The library could not load: take the tag away and say so. */
      s.onerror = () => {
        s.remove();
        reject(new Error("network"));
      };
      doc.head.append(s);
    });
  }
  /** True when the page was opened from a sign-in link (PKCE ?code= or an error back from Auth). */
  const authReturn = (loc = globalThis.location) =>
    /[?&]code=[\w-]{10,}/.test(loc?.search || "") || /error_description=/.test((loc?.search || "") + (loc?.hash || ""));

  return { CONFIG, EMAIL, friendly, create, loadLibrary, authReturn };
})();
if (typeof module === "object" && module.exports) module.exports = accountKit;
else globalThis.accountKit = accountKit;

/** The page's one account controller. */
const practiceAccount =
  typeof window === "undefined"
    ? null
    : accountKit.create({
        storage: localStorage,
        online: () => navigator.onLine !== false,
        loadLibrary: () => accountKit.loadLibrary(),
        redirect: () => location.origin + location.pathname,
        hasAuthReturn: () => accountKit.authReturn(),
        /** Is demo mode on? Then no account is used. */
        demo: () => {
          try {
            return !!localStorage.getItem("practiceworld.demo.v1");
          } catch {
            return false;
          }
        }
      });
if (typeof window !== "undefined") globalThis.practiceAccount = practiceAccount;
