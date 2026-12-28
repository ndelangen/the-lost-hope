/** Where the script below leaves the pack it asked for, for the page's code to pick up. */
export const EARLY_PACK = '__lostHopePlayPack'

/** A pack asked for before the page's code ran: which file, and the answer on its way. */
export type EarlyPack = { path: string; response: Promise<Response> }

/** A value as the script's own text. */
const text = (value: unknown) => JSON.stringify(value)

/**
 * The script that runs in the head of the player sheet's page, before anything is drawn and long
 * before the page's code has loaded. For a player who comes back it marks the page as the
 * sheet and says how much it moves, so the very first frame is already the sheet's, and it asks for
 * their pack right away. It reads the same storage as `use-device-store.ts`, and leaves a device
 * without the code alone.
 *
 * It is text, not a function, because it runs by itself in the page: it can use nothing from here
 * but what is written into it.
 */
export const firstPaintScript = (storageKey: string, packPath: (pc: string) => string) => {
  const [before, after] = packPath('\u0000').split('\u0000')
  return [
    `(()=>{try{`,
    `var s=JSON.parse(localStorage.getItem(${text(storageKey)})||'null');`,
    `if(!s||s.unlocked!==true||typeof s.pc!=='string')return;`,
    `var d=document.documentElement.dataset,a=(s.settings||{}).animations,`,
    // The address may ask for another character (the DM's "Play as"): theirs is not known yet.
    `q=new URLSearchParams(location.search).get('pc'),m=!q||q===s.pc;`,
    `d.sheet='';`,
    `d.motion=a==='full'||a==='off'?a:matchMedia('(prefers-reduced-motion: reduce)').matches?'calm':'full';`,
    `if(m){var p=${text(before)}+encodeURIComponent(s.pc)+${text(after)};`,
    // A read that fails is the page's code's to deal with; here it only must not be an error.
    `var r=fetch(p);r.catch(function(){});window[${text(EARLY_PACK)}]={path:p,response:r}}`,
    `}catch(e){}})()`,
  ].join('')
}
