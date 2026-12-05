/** Session flag for the opening loader (components/layout/opening-loader.tsx). */
const OPENING_LOADER_KEY = "rp-opened";

/**
 * Inlined in the root layout's <head>, so it runs before first paint: opens
 * the first page of a browser session with the loader, never on /admin or
 * under reduced motion. Sets `html[data-loader="on"]`, which the CSS keys
 * everything off (the loader, the nav mark's hold and the page entrance's
 * later start). Reloads, client navigations and Back/Forward find the flag
 * and never show it.
 */
export const OPENING_LOADER_SCRIPT = `(function(){try{var p=location.pathname;if(p==="/admin"||p.indexOf("/admin/")===0)return;var s=sessionStorage;if(s.getItem("${OPENING_LOADER_KEY}"))return;s.setItem("${OPENING_LOADER_KEY}","1");if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.dataset.loader="on"}catch(e){}})()`;
