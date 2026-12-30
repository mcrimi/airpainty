/* The buttons as drawings, 48 x 48. var(--c) is the colour that is picked. */
(function (root) {
  const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 48 48" fill="none" stroke="var(--line,#26282a)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
  const L = '#f0efe9', C = 'var(--c)', G = '#c4c3b9', K = '#26282a';
  const I = {
    brush: `<path d="M22 21 40 4q4-2 5 3L29 28z" fill="#c7962b" stroke="${K}"/><path d="m17 20 12 12-5 5-13-12z" fill="${G}" stroke="${K}"/><path d="M12 25 24 37q-6 8-18 5 4-4 3-10 0-4 3-7z" fill="${C}" stroke="${K}"/>`,
    crayon: `<path d="M12 27 34 5l9 9-22 22z" fill="${C}" stroke="${K}"/><path d="m16 23 9 9M30 9l9 9" stroke="${K}"/><path d="m12 27 9 9-15 6z" fill="${C}" stroke="${K}"/>`,
    water: `<path d="M25 20 42 4l3 3-15 18z" fill="#3f6f9c" stroke="${K}"/><path d="m20 20 9 9-6 5-9-9z" fill="${L}" stroke="${K}"/><path d="M14 25 23 34C19 40 13 41 6 42c1-6 3-13 8-17z" fill="${C}" stroke="${K}"/><path d="M36 28c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9z" fill="${C}" stroke="${K}" stroke-width="2"/>`,
    spray: `<path d="M20 19q0-6 6-6h8q6 0 6 6v22q0 3-3 3H23q-3 0-3-3z" fill="${C}" stroke="${K}"/><path d="M25 13V7h10v6M20 24h20M20 36h20" stroke="${K}" fill="${L}"/><path d="M15 6h.1M9 3h.1M9 9h.1M15 12h.1M4 6h.1M4 13h.1M10 15h.1" stroke="var(--line,${K})" stroke-width="3.4"/>`,
    heart: `<path d="M24 42C15 33 4 26 4 16 4 6 18 4 24 14 30 4 44 6 44 16c0 10-11 17-20 26z" fill="${C}" stroke="${K}"/><path d="M11 16q1-5 6-5" stroke="${L}"/>`,
    star: `<path d="m24 4 6 13 14 1.500-10.500 9.500 3 14L24 34.500 11.500 42l3-14L4 18.500 18 17z" fill="${C}" stroke="${K}"/>`,
    fill: `<path d="M22 6 42 26 26 41q-3 2-6 0L9 30q-3-3 0-6z" fill="${L}" stroke="${K}"/><path d="M8 27h33L26 41q-3 2-6 0L9 30q-1-1-1-3z" fill="${C}" stroke="${K}"/><path d="M29 13 19 3" stroke="var(--line,${K})"/><path d="M6 30c3 5 4 7 4 9a4 4 0 0 1-8 0c0-2 1-4 4-9z" fill="${C}" stroke="${K}" stroke-width="2"/>`,
    eraser: `<path d="M8 30 30 8q3-2 6 0l6 6q2 3 0 6L22 40H14l-6-5q-2-2 0-5z" fill="${L}" stroke="${K}"/><path d="m19 19 13 12L22 40H14l-6-5q-2-2 0-5z" fill="#cf7f86" stroke="${K}"/><path d="M6 42h36" stroke="var(--line,${K})"/>`,
    pages: `<path d="M24 12C18 7 11 7 4 9v30c7-2 14-2 20 3 6-5 13-5 20-3V9c-7-2-14-2-20 3zM24 12v30" fill="${L}" stroke="${K}"/><path d="m34 17 1.500 4 4.500.3-3.500 2.700 1.200 4.300L34 26l-3.700 2.300 1.200-4.300-3.500-2.700 4.500-.3zM10 18q4-1 8 1M10 25q4-1 8 1M10 32q4-1 8 1" stroke="${K}" stroke-width="2"/>`,
    undo: `<path d="M14 8 5 17l9 9M6 17h22a12 12 0 0 1 0 24H16" stroke-width="4.500"/>`,
    fresh: `<path d="M10 4h19l10 10v30H10z" fill="${L}" stroke="${K}"/><path d="M29 4v10h10" stroke="${K}"/><path d="m24 20 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${K}" stroke="none"/>`,
    lines: `<path d="M24 41C15 32 5 26 5 16 5 7 18 5 24 14 30 5 43 7 43 16c0 10-10 16-19 25z" fill="${L}" stroke="${K}" stroke-width="3.500"/><path d="m13 18 9 9M18 13l14 14M28 15l8 8" stroke="${K}" stroke-width="3"/>`,
    save: `<path d="M24 5v24M14 20l10 10 10-10M7 32v10h34V32" stroke-width="4.500"/>`,
    more: `<path d="M6 13h16M34 13h8M6 35h8M26 35h16" stroke-width="4"/><circle cx="28" cy="13" r="5.500" fill="${L}" stroke-width="3.500"/><circle cx="20" cy="35" r="5.500" fill="${L}" stroke-width="3.500"/>`,
    mask: `<path d="M10 17 6 4l13 7h10L42 4l-4 13c3 5 3 11 0 16-3 6-8 10-14 10s-11-4-14-10c-3-5-3-11 0-16z" fill="${L}" stroke="${K}"/><path d="M14 24q5-5 8 1-5 3-8-1zM34 24q-5-5-8 1 5 3 8-1z" fill="${K}" stroke="${K}" stroke-width="1.500"/><path d="M18 34q6 5 12 0" stroke="${K}"/>`,
    toys: `<path d="M24 4 42 13v21L24 44 6 34V13z" fill="${L}" stroke="${K}"/><path d="M6 13l18 10 18-10M24 23v21" stroke="${K}"/><path d="m24 8 8 4-8 5-8-5z" fill="${C}" stroke="${K}" stroke-width="2"/>`,
    magic: `<path d="m6 38 22-22 5 5-22 22q-3 2-5 0t0-5z" fill="${G}" stroke="${K}"/><path d="m24 20 5 5" stroke="${K}"/><path d="m36 3 2.500 6.500L45 12l-6.500 2.500L36 21l-2.500-6.500L27 12l6.500-2.500z" fill="${C}" stroke="${K}" stroke-width="2"/><path d="M16 6v7M12.500 9.500h7M42 28v7M38.500 31.500h7" stroke="var(--line,${K})"/>`,
    none: `<circle cx="24" cy="24" r="18" fill="${L}" stroke="${K}"/><path d="M12 12l24 24" stroke="${K}" stroke-width="4"/>`,
    size: `<circle cx="31" cy="15" r="9" fill="${L}" stroke="${K}"/><path d="M16 43c0-11 6-16 15-16s14 5 14 16z" fill="${L}" stroke="${K}"/><circle cx="10" cy="30" r="4.500" fill="${C}" stroke="${K}"/><path d="M3 43c0-5 3-7 7-7s7 2 7 7z" fill="${C}" stroke="${K}"/>`,
    camera: `<path d="M5 13h9l4-6h12l4 6h9v28H5z" fill="${L}" stroke="${K}"/><circle cx="24" cy="26" r="8" fill="${G}" stroke="${K}"/>`,
    pinch: `<path d="M8 44c0-8 1-12 5-17l9-11q3-3 5 0t-1 6l-3 5 8-9q3-3 5 0t0 5l-3 4q5-1 7 3-1 9-9 14" fill="${L}" stroke="${K}"/><circle cx="29" cy="10" r="4" fill="${C}" stroke="${K}"/>`,
    point: `<path d="M17 28V8q0-4 4-4t4 4v14h9q7 0 7 7c0 8-3 15-11 15-7 0-10-2-13-7l-6-9q-2-4 1-5t5 5z" fill="${L}" stroke="${K}"/>`,
    eye: `<path d="M3 24q21-28 42 0-21 28-42 0z" fill="${L}" stroke="${K}"/><circle cx="24" cy="24" r="7.500" fill="${K}"/>`,
    sticker: `<path d="M24 5a19 19 0 1 0 19 19c-8 1-12 0-15-3s-5-8-4-16z" fill="${L}" stroke="${K}"/><path d="M24 5c-1 8 1 13 4 16s7 4 15 3C40 14 34 8 24 5z" fill="${C}" stroke="${K}"/><path d="M14 27h.1M23 32h.1" stroke="${K}" stroke-width="5"/><path d="M12 33q6 7 14 5" stroke="${K}"/>`,
    dress: `<path d="M9 21c-3-6-3-12 0-16 3 1 6 4 8 8q7-3 14 0c2-4 5-7 8-8 3 4 3 10 0 16 2 14-5 22-15 22S7 35 9 21z" fill="${L}" stroke="${K}"/><path d="M17 26h.1M31 26h.1" stroke="${K}" stroke-width="5.500"/><path d="M19 33q5 4 10 0" stroke="${K}"/>`,
    film: `<circle cx="24" cy="24" r="17" fill="${L}" stroke="${K}" stroke-width="3.500"/><circle cx="24" cy="24" r="9" fill="#b5452f" stroke="none"/>`,
    stop: `<path d="M15 15h18v18H15z" fill="${L}" stroke="${L}"/>`,
    prev: `<path d="M31 8 14 24l17 16" stroke-width="6"/>`,
    next: `<path d="m17 8 17 16-17 16" stroke-width="6"/>`,
    child: `<circle cx="24" cy="16" r="10" fill="${C}" stroke="${K}"/><path d="M7 44c0-11 7-16 17-16s17 5 17 16z" fill="${C}" stroke="${K}"/>`,
    how: `<path d="M16 17c0-6 4-9 9-9s9 3 9 8c0 7-9 7-9 14" stroke-width="5"/><path d="M25 40h.1" stroke-width="7"/>`,
    wash: `<path d="M24 6c8 10 13 16 13 23a13 13 0 0 1-26 0C11 22 16 16 24 6z" fill="${L}" stroke="${K}"/><path d="M17 29q1 6 7 7" stroke="${K}"/>`,
    plus: `<path d="M24 9v30M9 24h30" stroke-width="6"/>`,
    bin: `<path d="M10 15h28l-3 28H13z" fill="${L}" stroke="${K}"/><path d="M6 15h36M18 15V8h12v7M20 23l1 12M28 23l-1 12" stroke="var(--line,${K})"/>`,
    shut: `<path d="m11 11 26 26M37 11 11 37" stroke-width="5.500"/>`,
    back: `<path d="M16 10h26v28H16L4 24zM22 18l12 12M34 18 22 30" fill="${L}" stroke="${K}" stroke-width="3"/>`,
  };
  root.AirIcons = { svg: (n, cls) => svg(I[n], cls) };
})(window);
