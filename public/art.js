/* Tangerrine — hand-drawn dish illustrations.
   Line art in the same style as the printed menu cards, so every dish
   has a picture even before real photos are added in the Admin panel.
   Usage:  <svg class="art"><use href="#art-pasta"></use></svg>          */

(function () {
  const S = {

    'espresso-cup': `
      <path d="M30 44h34v14a17 17 0 0 1-17 17 17 17 0 0 1-17-17z"/>
      <path d="M64 48h6a7 7 0 0 1 0 14h-6"/>
      <path d="M22 80h56"/>
      <path d="M41 33c-3-4 3-6 0-10M50 31c-3-4 3-7 0-11M59 33c-3-4 3-6 0-10"/>`,

    'latte-cup': `
      <path d="M24 40h42v18a21 21 0 0 1-21 21 21 21 0 0 1-21-21z"/>
      <path d="M66 45h6a9 9 0 0 1 0 18h-5"/>
      <path d="M16 84h60"/>
      <path d="M45 48c-6 3-9 8-9 12 4-1 8-4 9-7 1 3 5 6 9 7 0-4-3-9-9-12z"/>`,

    'espresso-machine': `
      <rect x="18" y="24" width="56" height="30" rx="5"/>
      <circle cx="32" cy="38" r="3.2"/><circle cx="44" cy="38" r="3.2"/><circle cx="56" cy="38" r="3.2"/>
      <path d="M68 32a7 7 0 0 1 0 13"/>
      <path d="M40 54v7h14v-7"/>
      <path d="M38 61h18"/>
      <path d="M38 72h20v9a5 5 0 0 1-5 5H43a5 5 0 0 1-5-5z"/>
      <path d="M58 75h4a4 4 0 0 1 0 8h-3"/>
      <path d="M14 86h60"/>
      <path d="M18 54h56"/>`,

    'beans': `
      <ellipse cx="34" cy="38" rx="14" ry="10" transform="rotate(-28 34 38)"/>
      <path d="M27 44c4-5 10-9 14-11" />
      <ellipse cx="63" cy="32" rx="14" ry="10" transform="rotate(18 63 32)"/>
      <path d="M55 35c5-3 12-4 16-3"/>
      <ellipse cx="49" cy="68" rx="14" ry="10" transform="rotate(-8 49 68)"/>
      <path d="M40 69c5-3 13-4 18-2"/>`,

    'iced-glass': `
      <path d="M31 26h38l-5 58a6 6 0 0 1-6 5H42a6 6 0 0 1-6-5z"/>
      <path d="M29 26h42"/>
      <path d="M56 26l7-16"/>
      <rect x="41" y="42" width="12" height="11" rx="2.5" transform="rotate(-12 41 42)"/>
      <rect x="52" y="58" width="11" height="10" rx="2.5" transform="rotate(14 52 58)"/>
      <rect x="38" y="66" width="11" height="10" rx="2.5" transform="rotate(-6 38 66)"/>`,

    'shake': `
      <path d="M32 32h36l-4 52a6 6 0 0 1-6 5H42a6 6 0 0 1-6-5z"/>
      <path d="M29 32h42"/>
      <path d="M36 24c5-6 11-8 14-4 3-5 10-4 14 2 3 4 2 8-1 10H37c-3-2-4-5-1-8z"/>
      <path d="M40 48c6 3 14 3 20 0"/>
      <path d="M44 58v22M56 58v22"/>`,

    'lavender': `
      <path d="M50 90V38"/>
      <path d="M50 74c-9-2-15-8-16-16 9 1 15 7 16 16z"/>
      <path d="M50 74c9-2 15-8 16-16-9 1-15 7-16 16z"/>
      <path d="M50 58c-8-2-13-8-14-15 8 1 13 6 14 15z"/>
      <path d="M50 58c8-2 13-8 14-15-8 1-13 6-14 15z"/>
      <path d="M50 44c-6-3-9-9-8-15 6 3 9 9 8 15z"/>
      <path d="M50 44c6-3 9-9 8-15-6 3-9 9-8 15z"/>`,

    'eggs': `
      <ellipse cx="50" cy="56" rx="36" ry="26"/>
      <path d="M32 50c-6 3-7 11-1 14 5 3 12 1 13-5 1-7-6-11-12-9z"/>
      <circle cx="38" cy="56" r="4.5"/>
      <path d="M58 44c-8 2-11 11-5 15 6 4 15 1 16-6 1-6-5-10-11-9z"/>
      <circle cx="64" cy="51" r="4.5"/>
      <path d="M58 66c5-1 11 1 13 5"/>`,

    'bowl': `
      <path d="M16 46h68c0 20-15 34-34 34S16 66 16 46z"/>
      <path d="M12 46h76"/>
      <circle cx="36" cy="36" r="7"/>
      <circle cx="53" cy="32" r="6"/>
      <path d="M64 40c3-6 9-8 12-5"/>
      <path d="M30 58c5 3 12 4 18 2"/>`,

    'toast': `
      <path d="M18 46c0-9 14-14 32-14s32 5 32 14c0 14-9 32-32 32S18 60 18 46z"/>
      <path d="M22 48c8-4 12 4 20 1M56 46c8-3 12 5 20 1"/>
      <path d="M36 58c-4 0-6 3-6 6h12c0-3-2-6-6-6z"/>
      <path d="M56 54c-4 0-6 3-6 6h12c0-3-2-6-6-6z"/>
      <path d="M46 66c-3 0-5 2-5 5h10c0-3-2-5-5-5z"/>`,

    'fries': `
      <path d="M32 44h38l-5 42a6 6 0 0 1-6 5H43a6 6 0 0 1-6-5z"/>
      <path d="M32 44l4-8h30l4 8"/>
      <path d="M40 44V22l7-4 1 26M50 44V16l8 2-1 26M60 44V24l7 2-1 18"/>
      <circle cx="22" cy="60" r="11"/>`,

    'prawn': `
      <path d="M30 34c18-6 38 2 42 18 3 13-6 26-20 28-11 2-20-4-22-13"/>
      <path d="M30 67c8 2 15-2 17-9"/>
      <path d="M42 40c4 6 5 13 3 19M52 40c4 6 5 14 3 20M62 44c3 6 3 13 1 18"/>
      <path d="M30 34l-12-6M30 34l-9 9"/>`,

    'sandwich': `
      <path d="M18 56l32-20 32 20-32 14z"/>
      <path d="M18 56v8l32 14 32-14v-8"/>
      <path d="M26 52c5 4 10 2 15 5s10 1 14 4"/>
      <path d="M50 70v8"/>
      <path d="M24 64c6 5 11 2 16 6"/>`,

    'burger': `
      <path d="M18 46c0-13 14-22 32-22s32 9 32 22z"/>
      <circle cx="38" cy="36" r="1.6"/><circle cx="50" cy="32" r="1.6"/><circle cx="62" cy="36" r="1.6"/>
      <path d="M18 46h64"/>
      <path d="M20 52c8-4 14 4 22 0s16 4 22-2"/>
      <path d="M18 60h64"/>
      <path d="M18 68c0 8 7 12 16 12h32c9 0 16-4 16-12z"/>`,

    'salad': `
      <path d="M16 50h68c0 19-15 32-34 32S16 69 16 50z"/>
      <path d="M12 50h76"/>
      <path d="M30 50c-4-9 2-17 10-16-2 7 0 12 4 15"/>
      <path d="M50 49c-6-8-2-18 7-19-3 8-1 13 3 17"/>
      <path d="M66 50c-2-8 3-13 9-12-2 6-1 9 1 12"/>
      <circle cx="42" cy="62" r="4"/><circle cx="60" cy="64" r="4"/>`,

    'steak': `
      <circle cx="50" cy="52" r="34"/>
      <path d="M30 44c8-7 20-6 25 1 5 8-2 17-12 17-9 0-17-10-13-18z"/>
      <path d="M36 50c5-2 10-1 13 2"/>
      <path d="M64 66c6-4 10-2 12 2"/>
      <path d="M60 44c5-3 10-2 13 2"/>
      <path d="M14 86h72"/>`,

    'pasta': `
      <ellipse cx="50" cy="58" rx="36" ry="24"/>
      <path d="M20 58c4-11 15-17 30-17s26 6 30 17"/>
      <path d="M25 64c5-9 14-14 25-14s20 5 25 14"/>
      <path d="M30 69c5-7 12-11 20-11s15 4 20 11"/>
      <path d="M36 74c4-5 9-7 14-7s10 2 14 7"/>
      <path d="M33 52c6-5 13-8 21-7"/>
      <path d="M44 46c5-3 11-4 17-3"/>
      <path d="M58 40c-3-6 1-11 6-11-1 5 0 8 3 10-3 3-7 3-9 1z"/>`,

    'frenchtoast': `
      <circle cx="50" cy="52" r="34"/>
      <path d="M28 56l18-14 22 12-18 14z"/>
      <path d="M28 56v6l22 12 18-14v-6"/>
      <path d="M34 44l18-13 20 11"/>
      <path d="M56 40c-4-4-1-9 3-9-1 4 1 6 3 7-2 3-5 3-6 2z"/>
      <path d="M62 34c3-2 7 0 7 4-3 1-6 0-7-4z"/>`,

    'cake': `
      <path d="M22 46l28-14 28 14-28 12z"/>
      <path d="M22 46v10l28 12 28-12V46"/>
      <path d="M22 56v10l28 12 28-12V56"/>
      <path d="M22 66v10l28 12 28-12V66"/>
      <path d="M50 32c-3-4 0-8 4-8-1 3 0 5 2 6"/>`,

    'garlicbread': `
      <path d="M20 58c0-8 8-13 18-13s18 5 18 13-8 14-18 14-18-6-18-14z"/>
      <path d="M26 54c4-3 8-3 12 0M32 62c4-3 8-3 12 0"/>
      <path d="M46 44c2-7 10-11 20-11s18 5 18 12-8 13-18 13"/>
      <path d="M56 40c4-2 9-2 13 1"/>
      <path d="M38 72c2 4 6 6 11 6"/>`,

    'mushroom': `
      <path d="M18 50c0-12 10-21 23-21s23 9 23 21z"/>
      <path d="M18 50h46"/>
      <path d="M35 50v20a6 6 0 0 0 12 0V50"/>
      <circle cx="31" cy="41" r="3"/><circle cx="48" cy="38" r="2.6"/>
      <path d="M58 74c0-8 6-14 14-14s14 6 14 14z"/>
      <path d="M56 74h32"/>
      <path d="M68 74v8a4 4 0 0 0 8 0v-8"/>`,

    'chicken': `
      <path d="M26 44c14-6 34-6 48 2 8 5 6 16-4 19-14 5-32 4-44-3-8-4-8-14 0-18z"/>
      <path d="M34 48c8-3 20-3 28 1M32 58c9-3 22-3 30 1"/>
      <path d="M28 70c10 6 26 7 38 2"/>
      <path d="M20 76c14 8 34 9 50 2"/>`,

    'plate': `
      <circle cx="50" cy="50" r="34"/>
      <circle cx="50" cy="50" r="25"/>
      <path d="M30 24v18M50 22v10M70 24v18"/>`
  };

  const sheet = Object.entries(S).map(([k, d]) =>
    `<symbol id="art-${k}" viewBox="0 0 100 100">${d}</symbol>`).join('');

  const holder = document.createElement('div');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  holder.innerHTML =
    `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor"
       stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${sheet}</svg>`;

  function mount() { document.body.insertBefore(holder, document.body.firstChild); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  window.ART_KEYS = Object.keys(S);
})();
