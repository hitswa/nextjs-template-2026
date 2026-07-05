"use client";

import { useServerInsertedHTML } from "next/navigation";
import { STORAGE_KEY } from "./theme-config";

/*
 * Re-applies persisted theme attributes before first paint so the page
 * doesn't flash the default theme. Colors are re-derived properly by
 * ThemeProvider right after hydration; here we only stamp attributes.
 *
 * Injected via useServerInsertedHTML: the script goes into the
 * server-rendered HTML stream only, and this component renders nothing
 * on the client — so locale switches (which remount the [lang] layout)
 * never client-render a <script> element, which React warns about and
 * would never execute anyway. Client-side theme changes are already
 * handled by the mounted ThemeProvider.
 */
const themeInitScript = `(function(){try{
var s=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}));
if(!s)return;
var d=document.documentElement;
if(s.style)d.dataset.themeStyle=s.style;
if(s.density)d.dataset.density=s.density;
if(s.motion)d.dataset.motion=s.motion;
if(s.radius&&s.radius!=="auto")d.dataset.radius=s.radius;
if(s.mode&&s.mode!=="system")d.dataset.theme=s.mode;
if(typeof s.fontScale==="number")d.style.setProperty("--font-scale",s.fontScale);
}catch(e){}})()`;

export function ThemeInitScript() {
  useServerInsertedHTML(() => (
    <script
      id="theme-init"
      dangerouslySetInnerHTML={{ __html: themeInitScript }}
    />
  ));
  return null;
}
