const icons={
  cat:'<path d="M4 9 3 3l6 3a12 12 0 0 1 6 0l6-3-1 6c1 2 2 3 1.8 5C21 20 15 21 12 21s-9-1-9.8-7C2 12 3 11 4 9Z"/><path d="M8 12v1m8-1v1m-5 3h2m-1 0v1"/>',
  bag:'<path d="M8.5 6V4.5A2 2 0 0 1 10.5 2.5h3a2 2 0 0 1 2 2V6M4.5 19v-8.5A5 5 0 0 1 9.5 5.5h5a5 5 0 0 1 5 5V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2ZM8 21v-6h8v6M10 10h4"/>',
  jump:'<path d="M5 10l7-7 7 7m-7-7v14m-7 4h14"/>',
  next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" fill="currentColor"/><circle cx="12" cy="10" r="3.4" fill="#18383b" stroke="none"/>',
  sun:'<circle cx="12" cy="12" r="4.65" fill="currentColor" stroke="none"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6 6.3 6.3m11.4 11.4 1.7 1.7m0-14.8-1.7 1.7M6.3 17.7l-1.7 1.7"/>',
  sunset:'<path d="M2 17h20M5 21h14m-1-8a6 6 0 0 0-12 0m6-10V1M3 5l2 2m14 0 2-2M1 12h2m18 0h2"/>',
  dusk:'<path d="M2 17h20M6 21h9M5 13a6.5 6.5 0 0 1 13 0M18 3v4m-2-2h4M2 6h2M3 5v2"/>',
  moon:'<path d="M20.5 14.1a9 9 0 0 1-10.6-11A9.4 9.4 0 1 0 20.5 14ZM17 2v5m-2.5-2.5h5"/>',
  snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10l3-1V6m13 8-3 1v3M4 14l3 1v3m13-8-3-1V6"/>',
  full:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5"/>',
  settings:'<path d="m10 2-.75 2.38-2 .95-2.38-.54-2.2 3.8 1.7 1.82v3.18l-1.7 1.82 2.2 3.8 2.38-.54 2 .95L10 22h4l.75-2.38 2-.95 2.38.54 2.2-3.8-1.7-1.82v-3.18l1.7-1.82-2.2-3.8-2.38.54-2-.95L14 2Z"/><circle cx="12" cy="12" r="3.32"/>',
  mouse:'<rect x="5.1" y="1.9" width="13.8" height="20.2" rx="6.9"/><path d="M12 6v3"/>',
  camera:'<path d="M3 6.8h4L9.2 4h5.6L17 6.8h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4.2"/>',
  third:'<path d="M3 8V4h4m10 0h4v4m0 8v4h-4M7 20H3v-4M7 18a5 4 0 0 1 10 0"/><circle cx="12" cy="9.6" r="3"/>',
  first:'<path d="M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3.4"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',reset:'<path d="M3 10a9 9 0 1 1 1.7 7M3 4v6h6"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',expand:'<path d="M9 4H4v5M15 20h5v-5M4 4l6 6m10 10-6-6"/>',
  center:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>',
  run:'<circle cx="15.5" cy="4" r="1.9"/><path d="m5 10 4-3 4 1 3 4h4m-7-4-3 6 5 2 1 5m-6-7-3 4H3"/>'
}
export function icon(key){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>'}
export function setIcons(){for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)}

