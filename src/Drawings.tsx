const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const orange = "var(--orange)",
  paper = "var(--sheet)",
  ink = "var(--ink)";
function Hatch({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill={paper} stroke="none" />
        <path d="M-1 1L1 -1M0 4L4 0M3 5L5 3" strokeWidth=".75" />
      </pattern>
    </defs>
  );
}
function Cross({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M-5 0H5 M0 -5V5"
      strokeWidth=".95"
    />
  );
}

function Inlet() {
  return (
    <>
      <rect x="-14" y="-7" width="28" height="29" rx="4" fill={ink} />
      <path d="M-9 7H9M-9 12H9M-9 17H9" stroke={paper} />
      <rect x="-19" y="21" width="38" height="15" rx="3" fill={orange} />
    </>
  );
}

export function Assembly() {
  return (
    <svg className="drawing assembly" viewBox="0 0 600 320" aria-hidden="true">
      <Hatch id="hatch" />
      <g strokeWidth=".8" opacity=".27">
        {range(10).map((i) => (
          <path key={i} d={`M24 ${52 + i * 26}H578M${72 + i * 52} 32V304`} />
        ))}
        <path
          d="M42 279L542 29M55 44L568 300M393 19V310M535 19V310"
          strokeDasharray="5 5"
        />
      </g>
      <Cross x={46} y={52} />
      <Cross x={340} y={52} />
      <Cross x={98} y={286} />
      <Cross x={559} y={286} />
      <g className="inlet-top" transform="translate(117 55)">
        <Inlet />
      </g>
      <g className="inlet-left" transform="translate(38 179) rotate(-90)">
        <Inlet />
      </g>
      <rect x="78" y="98" width="242" height="164" rx="13" fill="url(#hatch)" />
      <rect x="70" y="89" width="242" height="164" rx="13" fill={paper} />
      <path d="M70 128H312" />
      <g fill={ink} stroke="none">
        <text x="88" y="115" fontSize="16" letterSpacing="2">
          &gt;_ PROMPT
        </text>
        <text x="88" y="161" fontSize="21" letterSpacing="-1">
          Build a hanging
        </text>
        <text x="88" y="187" fontSize="21" letterSpacing="-1">
          ID card.
        </text>
      </g>
      <path d="M185 170v20" stroke={orange} strokeWidth="3" />
      {[265, 280, 295].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="108"
          r="4"
          fill={x === 265 ? orange : paper}
        />
      ))}
      <path d="M90 223h18m-9-9v18" />
      <rect x="256" y="201" width="39" height="38" rx="7" fill={orange} />
      <path d="M275 231V210m-9 9 9-9 9 9" stroke="#191a18" strokeWidth="3" />
      <path
        d="M321 221H345Q361 221 361 205V180Q361 164 377 164H405"
        strokeWidth="3"
        strokeDasharray="5 6"
      />
      <path d="M396 155l10 9-10 9" strokeWidth="3" />
      <path
        d="M338 109Q358 107 361 84Q364 107 384 109Q364 112 361 134Q358 112 338 109Z"
        fill={orange}
      />
      <g transform="rotate(9 483 175)">
        <path d="M418 16Q439 63 484 72Q513 66 533 17" strokeWidth="18" />
        <path
          d="M418 16Q439 63 484 72Q513 66 533 17"
          stroke={paper}
          strokeWidth="9"
          strokeDasharray="1 5"
        />
        <rect x="473" y="65" width="23" height="22" rx="4" fill="url(#hatch)" />
        <rect
          x="425"
          y="104"
          width="132"
          height="182"
          rx="14"
          fill="url(#hatch)"
        />
        <rect x="418" y="97" width="132" height="182" rx="14" fill={orange} />
        <path
          d="M418 145Q485 214 550 152V265Q550 279 536 279H432Q418 279 418 265Z"
          fill={paper}
        />
        <rect x="463" y="107" width="42" height="9" rx="4" fill={ink} />
        <rect x="477" y="79" width="14" height="33" rx="5" fill={paper} />
        <circle cx="484" cy="87" r="3" fill={ink} />
        <circle cx="484" cy="168" r="33" fill={paper} />
        <circle cx="484" cy="159" r="12" fill={ink} />
        <path d="M461 190a24 20 0 0 1 46 0q-23 22-46 0" fill={ink} />
        <path d="M451 218H517" strokeWidth="6" />
        <path d="M462 230H506" strokeWidth="3" />
        {range(22).map((i) => (
          <path
            key={i}
            d={`M${442 + i * 4} 246v15`}
            strokeWidth={[2, 1, 3, 1, 1.5][i % 5]}
          />
        ))}
      </g>
    </svg>
  );
}
