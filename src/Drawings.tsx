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
function Layer({ y, level }: { y: number; level: number }) {
  const accent = level === 1;
  return (
    <g transform={`translate(300 ${y})`}>
      <path
        fill={accent ? orange : "url(#hatch)"}
        d="M-169 -11L22 84L169 11V21L22 94L-169 -1Z"
      />
      <path fill={accent ? orange : paper} d="M22 84V94L169 21V11Z" />
      {range(12).map((i) => (
        <path
          key={i}
          d={`M${116 + i * 3} ${41 - i * 1.5}v4`}
          strokeWidth="1.5"
        />
      ))}
      <g transform="matrix(1 .5 -1 .5 -22 -84)">
        <rect width="191" height="147" fill={accent ? orange : paper} />
        {level === 0 ? (
          <g>
            <path d="M0 22H191 M51 22V147" />
            {[11, 21, 31].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="11"
                r="2.6"
                fill={x === 11 ? orange : paper}
              />
            ))}
            <path d="M157 9H181 M157 13H181M10 36H38" strokeWidth="2" />
            {range(5).map((i) => (
              <g key={i} transform={`translate(10 ${49 + i * 13})`}>
                <rect width="5" height="5" fill={i === 1 ? orange : paper} />
                <path d={`M10 2H${i % 2 ? 26 : 32}`} />
              </g>
            ))}
            <rect x="62" y="33" width="73" height="61" />
            <path d="M62 94L87 56L103 78L116 64L135 94Z" fill="url(#hatch)" />
            <circle cx="115" cy="48" r="7" fill={orange} />
            <path d="M145 36H180M145 44H172" strokeWidth="3" />
            <path d="M145 56H180M145 62H179M145 68H165M63 108H129M63 116H125M63 124H105" />
            <rect x="145" y="80" width="35" height="14" fill={orange} />
            <rect
              x="145"
              y="106"
              width="35"
              height="23"
              strokeDasharray="3 3"
            />
          </g>
        ) : (
          <g>
            {range(18).map((i) => (
              <path
                key={i}
                d={`M${10 + i * 10} 0V147`}
                opacity=".48"
                strokeWidth=".7"
              />
            ))}
            {range(14).map((i) => (
              <path
                key={i}
                d={`M0 ${10 + i * 10}H191`}
                opacity=".48"
                strokeWidth=".7"
              />
            ))}
            <rect x="9" y="9" width="173" height="129" fill="none" />
            <path
              d="M19 101V128H59 M135 128H172V98 M64 128H95"
              strokeWidth="2"
            />
            {[7, 184].map((x) => (
              <circle key={x} cx={x} cy="140" r="3" fill={paper} />
            ))}
          </g>
        )}
      </g>
    </g>
  );
}
function Cube({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill={paper} d="M-25 -12.5L0 -25L25 -12.5V14L0 27L-25 14Z" />
      <path fill="url(#hatch)" d="M0 0V27L25 14V-12.5Z" />
      <path
        d="M-25 -12.5L0 0L25 -12.5M0 -25V1M-25 14L0 1L25 14"
        strokeDasharray="3 3"
      />
      <path d="M-25 -12.5L0 0L25 -12.5" />
    </g>
  );
}
export function Assembly() {
  return (
    <svg className="drawing assembly" viewBox="0 0 600 320" aria-hidden="true">
      <Hatch id="hatch" />
      <g strokeWidth=".65" opacity=".46">
        {range(9).map((i) => (
          <path
            key={i}
            d={`M${-90 + i * 56} 75l520 260 M${690 - i * 56} 75l-520 260`}
            opacity=".36"
          />
        ))}
        <path
          d="M25 223L459 6M78 20L571 267M51 253L543 7M165 12L552 206M131 34V260M469 29V265M322 7V313M278 5V225"
          strokeDasharray="4 4"
        />
      </g>
      <path
        d="M131 86V200M469 108V230M322 179V309M131 191L70 222V156M469 154L535 121V81"
        strokeDasharray="4 4"
      />
      <Layer y={207} level={2} />
      <Layer y={151} level={1} />
      <Layer y={95} level={0} />
      <path d="M131 95V196M469 115V218M322 188V291" strokeDasharray="3 4" />
      <Cube x={70} y={140} size={0.85} />
      <Cube x={535} y={76} size={0.68} />
      <g strokeWidth=".9">
        <path d="M198 52L157 31H88M417 188L481 221H549M210 240L147 272H89" />
        {[
          [198, 52],
          [417, 188],
          [210, 240],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3" fill={orange} />
        ))}
        {[
          [74, 31],
          [563, 221],
          [75, 272],
        ].map(([x, y], i) => (
          <g key={x}>
            <circle cx={x} cy={y} r="13" fill={paper} />
            <text
              x={x}
              y={y + 3.6}
              fontSize="11"
              textAnchor="middle"
              stroke="none"
              fill={ink}
            >
              0{i + 1}
            </text>
          </g>
        ))}
      </g>
      <Cross x={70} y={222} />
      <Cross x={535} y={121} />
      <Cross x={469} y={48} />
      <Cross x={131} y={257} />
    </svg>
  );
}
function Badge() {
  return (
    <g>
      <Hatch id="badge-lines" />
      <path
        strokeDasharray="4 4"
        strokeWidth=".75"
        opacity=".65"
        d="M52 155L290 36M100 216L330 101M132 35V212M253 27V185M62 67L286 179M89 134L281 230"
      />
      <Cross x={84} y={139} />
      <Cross x={294} y={119} />
      <g transform="matrix(1 -.46 0 1 124 94)">
        <rect
          x="6"
          y="3"
          width="123"
          height="133"
          rx="8"
          fill="url(#badge-lines)"
        />
        <rect width="123" height="133" rx="8" fill={paper} strokeWidth="1.5" />
        <rect
          x="44"
          y="9"
          width="35"
          height="6"
          rx="3"
          fill="url(#badge-lines)"
        />
        <rect x="12" y="32" width="45" height="51" rx="2" />
        <circle cx="34.5" cy="50" r="10" fill={orange} />
        <path d="M16 83C16 54 53 54 53 83Z" fill={orange} />
        <path d="M67 38H109M67 46H100" strokeWidth="2" />
        <path d="M67 59H109M67 65H107M67 71H94M13 93H108" />
        {range(38).map((i) => (
          <path
            key={i}
            strokeWidth={i % 3 === 0 ? 2 : 0.85}
            d={`M${14 + i * 2.5} 103v16`}
          />
        ))}
      </g>
      <path
        d="M175 54Q166 37 148 9M194 48Q187 32 178 11"
        strokeDasharray="3 3"
      />
      <path
        d="M181 56C177 43 163 28 144 19L158 11Q185 20 193 46Z"
        fill="url(#badge-lines)"
      />
      <path d="M175 54Q174 24 208 4L221 11Q193 31 192 58Z" fill={orange} />
      <path d="M188 52Q189 31 215 10" strokeDasharray="3 3" />
      <path d="M173 48L195 40V57L173 65Z" fill={paper} />
      <path d="M178 63V73Q180 82 191 74V58" strokeWidth="4" />
      <path d="M178 63V73Q180 82 191 74V58" stroke={paper} strokeWidth="1.6" />
    </g>
  );
}
function Waves() {
  return (
    <g transform="translate(190 120)">
      {range(25).map((j) => (
        <g key={j}>
          {range(41).map((i) => {
            const x = i - 20,
              y = j - 12;
            const wave =
              Math.sin(x * 0.17 - y * 0.15) * Math.cos(y * 0.11) * 34 +
              Math.cos(x * 0.23 + y * 0.17) * 18;
            const px = x * 6.05 + y * 3.9,
              py = y * 4.75 - x * 1.26 - wave;
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={1.08 + (wave + 50) * 0.008}
                stroke="none"
                fill={wave > 24 && x < 11 ? orange : ink}
              />
            );
          })}
        </g>
      ))}
    </g>
  );
}
function Slides() {
  return (
    <g>
      <Hatch id="slides-lines" />
      <path
        d="M20 137Q190 242 360 137M20 172Q190 69 360 172M30 187Q190 252 350 187"
        strokeDasharray="4 4"
        strokeWidth=".8"
      />
      {[0, 6, 1, 5, 2, 4, 3].map((i) => {
        const a = i - 3,
          m = Math.abs(a),
          w = 54 - m * 7,
          h = 121 - m * 14;
        return (
          <g
            key={a}
            transform={`translate(${190 + a * (53 - m * 2)} ${119 - m * m * 1.5}) skewY(${-a * 8}) translate(${-w / 2} ${-h / 2})`}
          >
            <rect
              x="3"
              y="2"
              width={w}
              height={h}
              rx="2"
              fill="url(#slides-lines)"
            />
            <rect
              width={w}
              height={h}
              rx="2"
              fill={m === 0 ? orange : paper}
              strokeWidth="1.4"
            />
            <path d={`M4 5H${w - 4}V${h - 5}H4Z`} strokeWidth=".7" />
            <circle cx={w * 0.62} cy={h * 0.32} r={w * 0.13} fill={paper} />
            <path
              d={`M4 ${h * 0.66}l${w * 0.24} ${-h * 0.2}L${w * 0.56} ${h * 0.72}L${w * 0.74} ${h * 0.57}L${w - 4} ${h * 0.72}V${h - 5}H4Z`}
              fill="url(#slides-lines)"
            />
          </g>
        );
      })}
      <path d="M190 23V53M190 185V218" strokeDasharray="3 3" />
      <Cross x={190} y={23} />
      <Cross x={190} y={218} />
    </g>
  );
}
export function Diagram({ id }: { id: string }) {
  return (
    <svg className="drawing" viewBox="0 0 380 240" aria-hidden="true">
      {id === "dot-field" ? (
        <Waves />
      ) : id === "hanging-id" ? (
        <Badge />
      ) : (
        <Slides />
      )}
    </svg>
  );
}
