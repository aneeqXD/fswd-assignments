// Vector product studies, drawn locally so the collection needs no image service.
let artworkId = 0;
function productArt(product) {
  const id = `object-${++artworkId}`;
  const metal = `url(#${id}-metal)`;
  const dark = `url(#${id}-dark)`;
  const accent = '#c8e5a2';
  let shape;
  switch (product.icon) {
    case 'bi-headphones':
      shape = `<path d="M100 189v-48C100 38 300 38 300 141v48" fill="none" stroke="#0c0f0a" stroke-width="32"/>
        <path d="M100 186v-45C100 42 300 42 300 141v45" fill="none" stroke="${metal}" stroke-width="23"/>
        <path d="M115 131C133 62 267 62 285 131" fill="none" stroke="#89977e" stroke-width="2" opacity=".7"/>
        <path d="M100 168v55M300 168v55" stroke="#626e57" stroke-width="12"/>
        <g transform="rotate(-7 113 220)"><rect x="74" y="166" width="71" height="114" rx="33" fill="${dark}" stroke="#69775c" stroke-width="1.5"/>
        <rect x="81" y="171" width="54" height="103" rx="26" fill="${metal}"/><rect x="120" y="175" width="24" height="99" rx="12" fill="#11170f"/><path d="M90 188v68" stroke="#8a9a7a" opacity=".45" stroke-width="2"/><circle cx="107" cy="253" r="2" fill="${accent}"/></g>
        <g transform="rotate(7 288 220)"><rect x="255" y="166" width="71" height="114" rx="33" fill="${dark}" stroke="#69775c" stroke-width="1.5"/>
        <rect x="266" y="171" width="54" height="103" rx="26" fill="${metal}"/><rect x="254" y="175" width="24" height="99" rx="12" fill="#11170f"/><path d="M309 188v68" stroke="#8a9a7a" opacity=".45" stroke-width="2"/><path d="M290 247h9" stroke="${accent}" stroke-width="2"/></g>`;
      break;
    case 'bi-speaker':
      shape = `<g transform="rotate(-13 200 170)"><rect x="127" y="57" width="148" height="221" rx="65" fill="${metal}" stroke="#6c785f"/><rect x="135" y="73" width="132" height="192" rx="57" fill="${dark}"/><rect x="135" y="73" width="132" height="192" rx="57" fill="url(#${id}-mesh)"/>
        <rect x="143" y="147" width="116" height="35" rx="4" fill="#333e2b"/><path d="M184 164h12m-6-6v12m18-6h11" stroke="${accent}" stroke-width="2"/><path d="M157 72c14-18 67-18 85 0" stroke="#9cae86" fill="none" stroke-width="2"/><circle cx="200" cy="244" r="2" fill="${accent}"/></g>`;
      break;
    case 'bi-smartwatch':
    case 'bi-heart-pulse': {
      const slim = product.icon === 'bi-heart-pulse';
      shape = `<g transform="rotate(-20 200 160)"><rect x="${slim ? 169 : 158}" y="16" width="${slim ? 62 : 84}" height="291" rx="29" fill="${metal}" stroke="#58644a"/>
        <path d="M176 29v38m12-43v43m12-43v43m12-43v43m12-38v38M176 255v35m12-38v43m12-43v43m12-43v43m12-40v35" stroke="#526044" opacity=".6" stroke-width="2"/>
        <rect x="${slim ? 155 : 139}" y="88" width="${slim ? 90 : 122}" height="147" rx="34" fill="#66765a"/><rect x="${slim ? 160 : 144}" y="93" width="${slim ? 80 : 112}" height="137" rx="30" fill="#0d130b" stroke="#889c72"/>
        ${slim ? `<path d="M170 167h13l9-20 15 39 12-22h13" stroke="${accent}" stroke-width="3" fill="none"/><text x="200" y="138" fill="#a9ba97" text-anchor="middle" font-size="16" font-family="sans-serif">09:41</text>` : `<circle cx="200" cy="161" r="42" fill="#121b0f" stroke="#3c4f2c" stroke-width="7"/><circle cx="200" cy="161" r="42" fill="none" stroke="${accent}" stroke-width="7" stroke-dasharray="190 75" transform="rotate(-90 200 161)"/><path d="M200 135v26l19 11" fill="none" stroke="#e1ecd4" stroke-width="3" stroke-linecap="round"/><text x="200" y="216" fill="#8c9c7c" text-anchor="middle" font-size="8" letter-spacing="3" font-family="sans-serif">MOVE</text>`}
        <rect x="${slim ? 245 : 261}" y="126" width="7" height="21" rx="3" fill="#99a887"/></g>`;
      break;
    }
    case 'bi-keyboard': {
      const keys = Array.from({ length: 5 }, (_, row) => Array.from({ length: 13 }, (_, col) => `<rect x="${53 + col * 23}" y="${89 + row * 25}" width="19" height="20" rx="3" fill="${row === 0 || col === 0 ? '#64794c' : '#353e2c'}" stroke="#657253" stroke-width=".6"/><path d="M${58 + col * 23} ${95 + row * 25}h3" stroke="#a6b78e" stroke-width=".8"/>`).join('')).join('');
      shape = `<g transform="translate(0 2) rotate(-13 200 160)"><rect x="35" y="72" width="330" height="157" rx="13" fill="${dark}" stroke="#738360" stroke-width="2"/><rect x="42" y="79" width="316" height="141" rx="9" fill="#242d1d"/>${keys}<rect x="126" y="189" width="134" height="20" rx="3" fill="#687c50" stroke="#90a477" stroke-width=".7"/></g>`;
      break;
    }
    case 'bi-mouse':
      shape = `<g transform="rotate(-23 200 166)"><path d="M131 157c0-130 138-130 138 0v62c0 96-138 96-138 0Z" fill="${metal}" stroke="#7a8b67" stroke-width="1.5"/><path d="M200 58v106m-66 0h132" stroke="#27351e" stroke-width="2"/><path d="M145 145c0-43 12-65 27-74" stroke="#a5b78d" stroke-width="2" opacity=".5"/><rect x="193" y="94" width="14" height="35" rx="7" fill="#1b2515" stroke="#8b9d75"/><path d="M200 101v18" stroke="${accent}" stroke-width="2"/><path d="M190 239h20" stroke="#9cb585" stroke-width="3" stroke-linecap="round"/></g>`;
      break;
    case 'bi-battery-charging':
      shape = `<g transform="rotate(-18 200 160)"><rect x="132" y="44" width="143" height="248" rx="21" fill="${dark}" stroke="#738360"/><rect x="132" y="44" width="130" height="241" rx="21" fill="${metal}"/><path d="M149 62h98" stroke="#9bab88" opacity=".5"/><rect x="171" y="62" width="50" height="13" rx="4" fill="#121a0d"/><path d="M181 68h28" stroke="#7b8e67" stroke-width="2"/><path d="M207 125l-26 42h23l-12 40 34-49h-24Z" fill="${accent}" opacity=".9"/><text x="198" y="248" font-family="sans-serif" font-size="10" fill="#a3b68d" text-anchor="middle" letter-spacing="2">20000</text><path d="M171 91h20" stroke="${accent}" stroke-width="3" stroke-dasharray="3 4"/></g>`;
      break;
    case 'bi-camera':
      shape = `<g transform="rotate(-13 200 170)"><rect x="77" y="95" width="246" height="151" rx="22" fill="${dark}" stroke="#7c8d68" stroke-width="2"/><rect x="84" y="102" width="229" height="132" rx="16" fill="${metal}"/><rect x="98" y="125" width="77" height="65" rx="8" fill="#0d1609" stroke="#617a49"/><path d="M110 162l15-19 14 13 10-7 15 24h-54Z" fill="#334927"/><circle cx="152" cy="138" r="5" fill="#a5c780"/><circle cx="251" cy="160" r="49" fill="#10180b" stroke="#81956b" stroke-width="4"/><circle cx="251" cy="160" r="37" fill="#1f2f1b" stroke="#4d6540" stroke-width="5"/><circle cx="251" cy="160" r="24" fill="#090e0b"/><ellipse cx="244" cy="150" rx="10" ry="7" fill="#bfd6a4" opacity=".25"/><rect x="112" y="85" width="42" height="12" rx="4" fill="#8a9b76"/><circle cx="109" cy="211" r="3" fill="${accent}"/><path d="M123 211h30" stroke="#81996a" stroke-width="2"/></g>`;
      break;
    default:
      shape = `<g transform="rotate(-12 200 160)"><rect x="109" y="77" width="182" height="182" rx="22" fill="${metal}" stroke="#849873"/><path d="M109 124h182M200 77v182" stroke="#35472a" stroke-width="2"/><path d="M178 161h44m-22-22v44" stroke="${accent}" stroke-width="3"/></g>`;
  }
  return `<svg viewBox="0 0 400 330" role="img" aria-label="${escapeHtml(product.name)}" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="${id}-metal" x1="0" x2="1" y1="0" y2=".7"><stop stop-color="#8a9b78"/><stop offset=".23" stop-color="#586a46"/><stop offset=".58" stop-color="#3c4c2e"/><stop offset="1" stop-color="#26331c"/></linearGradient>
    <linearGradient id="${id}-dark" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#44513a"/><stop offset="1" stop-color="#10170d"/></linearGradient>
    <radialGradient id="${id}-soft"><stop stop-color="#020500" stop-opacity=".45"/><stop offset="1" stop-color="#020500" stop-opacity="0"/></radialGradient>
    <pattern id="${id}-mesh" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#91a57b" opacity=".45"/></pattern></defs>
    <ellipse cx="200" cy="297" rx="126" ry="19" fill="url(#${id}-soft)"/>${shape}</svg>`;
}
