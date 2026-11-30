// Shared (server + client) bits of the homepage "multiplayer build" intro.
// Kept out of the "use client" component so the root layout can inline the script.

export const HB_SESSION_KEY = "hb-played";

// In dev it replays on every load so it's easy to iterate; in prod it plays once per tab session.
export const HB_ALWAYS_PLAY = process.env.NODE_ENV === "development";

/**
 * Runs in <head> before first paint: flags <html data-hb="1"> so the hero's CSS
 * renders it in its "unbuilt" state instead of flashing the finished page.
 */
export const HB_PREPAINT_SCRIPT = `(function(){try{
if(location.pathname!=="/")return;
if(navigator.webdriver||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
${HB_ALWAYS_PLAY ? "" : `if(sessionStorage.getItem("${HB_SESSION_KEY}"))return;`}
document.documentElement.setAttribute("data-hb","1");
}catch(e){}})();`;

