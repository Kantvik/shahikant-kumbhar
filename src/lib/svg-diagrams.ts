export const SVG_SQUARE_CIRCLES = `<svg viewBox="0 0 220 220" width="220" height="220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Inscribed circle in square with corner circle">
  <rect x="20" y="20" width="180" height="180" fill="#f8fafc" stroke="#17365d" stroke-width="2.5"/>
  <circle cx="110" cy="110" r="90" fill="#eaf2f8" stroke="#1f4e79" stroke-width="2"/>
  <circle cx="35.4" cy="35.4" r="15.4" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
  <line x1="110" y1="110" x2="200" y2="110" stroke="#17365d" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="148" y="104" font-family="Arial" font-size="11" fill="#17365d">R = 5</text>
  <circle cx="110" cy="110" r="2.5" fill="#17365d"/>
  <circle cx="35.4" cy="35.4" r="2" fill="#b45309"/>
  <text x="86" y="214" font-family="Arial" font-size="12" fill="#222">10 cm</text>
  <text x="48" y="39" font-family="Arial" font-size="11" fill="#92400e">r</text>
</svg>`;

export const SVG_NMOS_CS = `<svg viewBox="0 0 380 250" width="380" height="250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="NMOS common source amplifier circuit">
  <rect width="380" height="250" fill="#ffffff"/>
  <line x1="90" y1="26" x2="280" y2="26" stroke="#17365d" stroke-width="2"/>
  <text x="155" y="18" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">VDD = 10 V</text>
  <!-- R1 -->
  <line x1="110" y1="26" x2="110" y2="52" stroke="#222" stroke-width="1.8"/>
  <rect x="102" y="52" width="16" height="44" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="42" y="78" font-family="Arial" font-size="11" fill="#222">R1 = 70 kΩ</text>
  <line x1="110" y1="96" x2="110" y2="128" stroke="#222" stroke-width="1.8"/>
  <!-- R2 -->
  <line x1="110" y1="128" x2="110" y2="152" stroke="#222" stroke-width="1.8"/>
  <rect x="102" y="152" width="16" height="44" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="42" y="178" font-family="Arial" font-size="11" fill="#222">R2 = 30 kΩ</text>
  <line x1="110" y1="196" x2="110" y2="222" stroke="#222" stroke-width="1.8"/>
  <line x1="96" y1="222" x2="124" y2="222" stroke="#222" stroke-width="2"/>
  <line x1="101" y1="227" x2="119" y2="227" stroke="#222" stroke-width="1.6"/>
  <line x1="106" y1="232" x2="114" y2="232" stroke="#222" stroke-width="1.4"/>
  <!-- Coupling cap + vin -->
  <text x="12" y="132" font-family="Arial" font-size="12" font-style="italic" fill="#1f4e79">vin</text>
  <circle cx="38" cy="128" r="3" fill="#1f4e79"/>
  <line x1="41" y1="128" x2="66" y2="128" stroke="#222" stroke-width="1.8"/>
  <line x1="66" y1="116" x2="66" y2="140" stroke="#222" stroke-width="2"/>
  <line x1="74" y1="116" x2="74" y2="140" stroke="#222" stroke-width="2"/>
  <text x="61" y="110" font-family="Arial" font-size="10" fill="#222">Cc</text>
  <line x1="74" y1="128" x2="210" y2="128" stroke="#222" stroke-width="1.8"/>
  <circle cx="110" cy="128" r="3" fill="#17365d"/>
  <text x="195" y="122" font-family="Arial" font-size="11" fill="#17365d">G</text>
  <!-- NMOS -->
  <line x1="210" y1="108" x2="210" y2="148" stroke="#222" stroke-width="2"/>
  <line x1="218" y1="106" x2="218" y2="150" stroke="#222" stroke-width="2.5"/>
  <line x1="218" y1="112" x2="255" y2="112" stroke="#222" stroke-width="1.8"/>
  <line x1="218" y1="144" x2="255" y2="144" stroke="#222" stroke-width="1.8"/>
  <polygon points="246,140 255,144 246,148" fill="#222"/>
  <text x="225" y="132" font-family="Arial" font-size="10" fill="#666">NMOS</text>
  <!-- RD -->
  <line x1="255" y1="26" x2="255" y2="48" stroke="#222" stroke-width="1.8"/>
  <rect x="247" y="48" width="16" height="40" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="270" y="72" font-family="Arial" font-size="11" fill="#222">RD = 2 kΩ</text>
  <line x1="255" y1="88" x2="255" y2="112" stroke="#222" stroke-width="1.8"/>
  <!-- vo -->
  <circle cx="255" cy="100" r="3" fill="#17365d"/>
  <line x1="255" y1="100" x2="320" y2="100" stroke="#1f4e79" stroke-width="1.8"/>
  <circle cx="323" cy="100" r="3" fill="#fff" stroke="#1f4e79" stroke-width="1.8"/>
  <text x="331" y="104" font-family="Arial" font-size="12" font-style="italic" fill="#1f4e79">vo</text>
  <!-- RS -->
  <line x1="255" y1="144" x2="255" y2="160" stroke="#222" stroke-width="1.8"/>
  <rect x="247" y="160" width="16" height="40" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="270" y="184" font-family="Arial" font-size="11" fill="#222">RS = 1 kΩ</text>
  <line x1="255" y1="200" x2="255" y2="222" stroke="#222" stroke-width="1.8"/>
  <line x1="241" y1="222" x2="269" y2="222" stroke="#222" stroke-width="2"/>
  <line x1="246" y1="227" x2="264" y2="227" stroke="#222" stroke-width="1.6"/>
  <line x1="251" y1="232" x2="259" y2="232" stroke="#222" stroke-width="1.4"/>
</svg>`;

export const SVG_RLC_SWITCH = `<svg viewBox="0 0 430 190" width="430" height="190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Switched RLC circuit">
  <rect width="430" height="190" fill="#ffffff"/>
  <!-- Outer top & bottom -->
  <line x1="40" y1="45" x2="90" y2="45" stroke="#222" stroke-width="2"/>
  <rect x="90" y="37" width="52" height="16" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="90" y="29" font-family="Arial" font-size="11" fill="#222">R1 = 1 Ω</text>
  <line x1="142" y1="45" x2="178" y2="45" stroke="#222" stroke-width="2"/>
  <!-- Switch -->
  <circle cx="178" cy="45" r="3" fill="#17365d"/>
  <line x1="178" y1="45" x2="210" y2="30" stroke="#d93025" stroke-width="2.2"/>
  <circle cx="212" cy="45" r="3" fill="#17365d"/>
  <text x="166" y="21" font-family="Arial" font-size="10" fill="#d93025">S (opens t=0)</text>
  <line x1="212" y1="45" x2="360" y2="45" stroke="#222" stroke-width="2"/>
  <circle cx="275" cy="45" r="3" fill="#17365d"/>
  <text x="256" y="34" font-family="Arial" font-size="11" font-weight="bold" fill="#17365d">Node A</text>
  <!-- Bottom ground rail -->
  <line x1="40" y1="155" x2="360" y2="155" stroke="#222" stroke-width="2"/>
  <!-- DC Source -->
  <line x1="40" y1="45" x2="40" y2="82" stroke="#222" stroke-width="2"/>
  <circle cx="40" cy="100" r="18" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="36" y="97" font-family="Arial" font-size="13" fill="#17365d">+</text>
  <text x="36" y="112" font-family="Arial" font-size="14" fill="#17365d">−</text>
  <text x="64" y="104" font-family="Arial" font-size="11" fill="#222">Vs = 10 V</text>
  <line x1="40" y1="118" x2="40" y2="155" stroke="#222" stroke-width="2"/>
  <!-- Capacitor branch -->
  <line x1="275" y1="45" x2="275" y2="92" stroke="#222" stroke-width="1.8"/>
  <line x1="258" y1="92" x2="292" y2="92" stroke="#1f4e79" stroke-width="2.5"/>
  <line x1="258" y1="104" x2="292" y2="104" stroke="#1f4e79" stroke-width="2.5"/>
  <line x1="275" y1="104" x2="275" y2="155" stroke="#222" stroke-width="1.8"/>
  <text x="215" y="103" font-family="Arial" font-size="11" fill="#1f4e79">C = 0.2 F</text>
  <!-- R2 + L branch -->
  <line x1="360" y1="45" x2="360" y2="62" stroke="#222" stroke-width="1.8"/>
  <rect x="352" y="62" width="16" height="32" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="374" y="82" font-family="Arial" font-size="11" fill="#222">R2 = 4 Ω</text>
  <line x1="360" y1="94" x2="360" y2="108" stroke="#222" stroke-width="1.8"/>
  <path d="M360,108 C372,108 372,118 360,118 C372,118 372,128 360,128 C372,128 372,138 360,138" fill="none" stroke="#17365d" stroke-width="2"/>
  <text x="375" y="127" font-family="Arial" font-size="11" fill="#17365d">L = 1 H</text>
  <line x1="360" y1="138" x2="360" y2="155" stroke="#222" stroke-width="1.8"/>
  <!-- iL arrow -->
  <line x1="344" y1="68" x2="344" y2="96" stroke="#28a745" stroke-width="1.6"/>
  <polygon points="340,94 344,102 348,94" fill="#28a745"/>
  <text x="320" y="85" font-family="Arial" font-size="11" fill="#28a745">iL(t)</text>
</svg>`;

export const SVG_UNITY_FEEDBACK = `<svg viewBox="0 0 420 140" width="420" height="140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Unity negative feedback control block diagram">
  <rect width="420" height="140" fill="#ffffff"/>
  <text x="14" y="54" font-family="Arial" font-size="12" fill="#222">R(s)</text>
  <line x1="42" y1="50" x2="86" y2="50" stroke="#17365d" stroke-width="2"/>
  <polygon points="84,46 92,50 84,54" fill="#17365d"/>
  <circle cx="106" cy="50" r="14" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="102" y="54" font-family="Arial" font-size="14" fill="#17365d">Σ</text>
  <text x="80" y="42" font-family="Arial" font-size="12" fill="#28a745">+</text>
  <text x="112" y="76" font-family="Arial" font-size="14" fill="#d93025">−</text>
  <line x1="120" y1="50" x2="165" y2="50" stroke="#17365d" stroke-width="2"/>
  <polygon points="163,46 171,50 163,54" fill="#17365d"/>
  <rect x="171" y="26" width="142" height="48" fill="#eaf2f8" stroke="#1f4e79" stroke-width="2"/>
  <text x="200" y="46" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">G(s) = K /</text>
  <text x="190" y="63" font-family="Arial" font-size="11" fill="#17365d">[s(s+2)(s+4)]</text>
  <line x1="313" y1="50" x2="375" y2="50" stroke="#17365d" stroke-width="2"/>
  <polygon points="373,46 381,50 373,54" fill="#17365d"/>
  <text x="386" y="54" font-family="Arial" font-size="12" fill="#222">Y(s)</text>
  <circle cx="348" cy="50" r="3" fill="#17365d"/>
  <polyline points="348,50 348,108 106,108 106,68" fill="none" stroke="#17365d" stroke-width="2"/>
  <polygon points="102,70 106,64 110,70" fill="#17365d"/>
  <text x="206" y="124" font-family="Arial" font-size="11" fill="#666">Unity Feedback H(s) = 1</text>
</svg>`;

export const SVG_BST_DIAGRAM = `<svg viewBox="0 0 320 185" width="320" height="185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Binary Search Tree">
  <rect width="320" height="185" fill="#ffffff"/>
  <line x1="160" y1="30" x2="90" y2="85" stroke="#17365d" stroke-width="2"/>
  <line x1="160" y1="30" x2="230" y2="85" stroke="#17365d" stroke-width="2"/>
  <line x1="90" y1="85" x2="50" y2="145" stroke="#17365d" stroke-width="2"/>
  <line x1="90" y1="85" x2="130" y2="145" stroke="#17365d" stroke-width="2"/>
  <line x1="230" y1="85" x2="270" y2="145" stroke="#17365d" stroke-width="2"/>
  <circle cx="160" cy="30" r="18" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="152" y="34" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">40</text>
  <circle cx="90" cy="85" r="18" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="82" y="89" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">20</text>
  <circle cx="230" cy="85" r="18" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="222" y="89" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">60</text>
  <circle cx="50" cy="145" r="18" fill="#fff" stroke="#1f4e79" stroke-width="2"/>
  <text x="42" y="149" font-family="Arial" font-size="12" fill="#1f4e79">10</text>
  <circle cx="130" cy="145" r="18" fill="#fff" stroke="#1f4e79" stroke-width="2"/>
  <text x="122" y="149" font-family="Arial" font-size="12" fill="#1f4e79">30</text>
  <circle cx="270" cy="145" r="18" fill="#fff" stroke="#1f4e79" stroke-width="2"/>
  <text x="262" y="149" font-family="Arial" font-size="12" fill="#1f4e79">75</text>
</svg>`;

export const SVG_SEARCH_GRAPH = `<svg viewBox="0 0 360 155" width="360" height="155" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Weighted directed graph for A star search">
  <rect width="360" height="155" fill="#ffffff"/>
  <line x1="48" y1="78" x2="145" y2="38" stroke="#17365d" stroke-width="2"/>
  <line x1="48" y1="78" x2="145" y2="118" stroke="#17365d" stroke-width="2"/>
  <line x1="165" y1="38" x2="295" y2="78" stroke="#17365d" stroke-width="2"/>
  <line x1="165" y1="118" x2="295" y2="78" stroke="#17365d" stroke-width="2"/>
  <line x1="155" y1="56" x2="155" y2="100" stroke="#666" stroke-width="1.6" stroke-dasharray="4 3"/>
  <circle cx="48" cy="78" r="18" fill="#d1fae5" stroke="#065f46" stroke-width="2"/>
  <text x="43" y="82" font-family="Arial" font-size="12" font-weight="bold" fill="#065f46">S</text>
  <circle cx="155" cy="38" r="18" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="150" y="42" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">A</text>
  <circle cx="155" cy="118" r="18" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="150" y="122" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">B</text>
  <circle cx="305" cy="78" r="18" fill="#fee2e2" stroke="#991b1b" stroke-width="2"/>
  <text x="299" y="82" font-family="Arial" font-size="12" font-weight="bold" fill="#991b1b">G</text>
  <text x="84" y="49" font-family="Arial" font-size="11" fill="#222">2</text>
  <text x="84" y="113" font-family="Arial" font-size="11" fill="#222">4</text>
  <text x="163" y="82" font-family="Arial" font-size="11" fill="#666">1</text>
  <text x="228" y="49" font-family="Arial" font-size="11" fill="#222">6</text>
  <text x="228" y="113" font-family="Arial" font-size="11" fill="#222">2</text>
  <text x="22" y="112" font-family="Arial" font-size="10" fill="#065f46">h=5</text>
  <text x="142" y="14" font-family="Arial" font-size="10" fill="#17365d">h=4</text>
  <text x="142" y="148" font-family="Arial" font-size="10" fill="#17365d">h=2</text>
  <text x="293" y="112" font-family="Arial" font-size="10" fill="#991b1b">h=0</text>
</svg>`;
