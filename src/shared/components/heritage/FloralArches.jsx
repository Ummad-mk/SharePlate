/**
 * Delicate etched floral vine corner arches matching SharePlate's emerald hero.
 * Renders a mirrored pair when `side` is "start" (top-left) or "end" (top-right).
 */
function FloralBlossom({ cx, cy, scale = 1, rotate = 0, petals = 8 }) {
  const step = 360 / petals;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})`}>
      {Array.from({ length: petals }, (_, i) => (
        <g key={i} transform={`rotate(${i * step})`}>
          <path
            d="M 0 -3 C 3.4 -7.5, 4.6 -14.5, 0 -19.5 C -4.6 -14.5, -3.4 -7.5, 0 -3 Z"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <line
            x1="0"
            y1="-5"
            x2="0"
            y2="-14.5"
            stroke="currentColor"
            strokeWidth="0.65"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        </g>
      ))}
      <circle
        cx="0"
        cy="0"
        r="3.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="0" cy="0" r="1.2" fill="currentColor" />
    </g>
  );
}

function Leaf({ x, y, rotate = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M 0 0 C 3.2 -4.5, 3.8 -11, 0 -15 C -3.8 -11, -3.2 -4.5, 0 0 Z"
        fill="currentColor"
        fillOpacity="0.05"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <line
        x1="0"
        y1="-1"
        x2="0"
        y2="-11.5"
        stroke="currentColor"
        strokeWidth="0.55"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
    </g>
  );
}

export function FloralArches({ side = 'start', className = '' }) {
  return (
    <svg
      className={`sp-floral-arches sp-floral-arches--${side} ${className}`.trim()}
      viewBox="0 0 240 260"
      fill="none"
      aria-hidden="true"
    >
      <g color="#D7E5DC">
        {/* Sweeping top-edge main vine */}
        <path
          d="M -6 14 C 36 8, 86 14, 134 32 C 166 44, 192 52, 214 40 C 224 34, 224 22, 214 19 C 207 17, 203 23, 207 28"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Outer graceful spandrel arch vine */}
        <path
          d="M 8 28 C 60 36, 114 60, 152 104 C 168 122, 182 140, 184 160 C 185 170, 176 176, 169 170"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        {/* Descending left-edge cascading vine */}
        <path
          d="M 10 -4 C 14 44, 10 96, 18 148 C 24 188, 42 218, 62 236 C 72 245, 72 254, 63 255"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        {/* Inner secondary flourish scroll curving beneath main blossom */}
        <path
          d="M 12 108 C 38 96, 68 92, 96 106 C 118 117, 130 138, 126 158 C 123 170, 112 174, 107 167 C 103 161, 109 154, 115 157"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeOpacity="0.88"
        />
        {/* Lower secondary curl connecting inner vine to side cascade */}
        <path
          d="M 18 148 C 36 144, 54 152, 62 170 C 68 184, 62 200, 50 202 C 42 203, 40 194, 46 190"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeOpacity="0.82"
        />
        {/* Top corner small curl */}
        <path
          d="M 52 14 C 66 24, 72 38, 68 50"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
        {/* Fine tendril beside upper blossom */}
        <path
          d="M 120 30 C 136 22, 152 24, 162 34"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeLinecap="round"
          strokeOpacity="0.78"
        />
        {/* Delicate curling tendril below right tip */}
        <path
          d="M 142 94 C 160 88, 178 90, 190 100 C 197 106, 196 116, 188 118 C 183 119, 181 114, 185 111"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />

        {/* Alternating leaves along top vine */}
        <Leaf x={36} y={13} rotate={52} scale={1.0} />
        <Leaf x={54} y={15} rotate={138} scale={0.9} />
        <Leaf x={78} y={17} rotate={62} scale={1.05} />
        <Leaf x={102} y={22} rotate={148} scale={0.95} />
        <Leaf x={144} y={36} rotate={76} scale={1.02} />
        <Leaf x={168} y={44} rotate={154} scale={0.95} />
        <Leaf x={190} y={45} rotate={94} scale={0.9} />
        <Leaf x={204} y={40} rotate={46} scale={0.78} />

        {/* Leaves along outer arch */}
        <Leaf x={66} y={44} rotate={120} scale={0.95} />
        <Leaf x={112} y={66} rotate={145} scale={0.92} />
        <Leaf x={136} y={88} rotate={106} scale={1.0} />
        <Leaf x={156} y={114} rotate={152} scale={0.98} />
        <Leaf x={170} y={134} rotate={118} scale={0.9} />
        <Leaf x={180} y={150} rotate={158} scale={0.85} />

        {/* Leaves along side descending vine */}
        <Leaf x={14} y={48} rotate={106} scale={0.95} />
        <Leaf x={14} y={76} rotate={146} scale={0.92} />
        <Leaf x={16} y={120} rotate={112} scale={0.98} />
        <Leaf x={22} y={168} rotate={102} scale={0.96} />
        <Leaf x={32} y={196} rotate={138} scale={0.9} />
        <Leaf x={48} y={222} rotate={118} scale={0.88} />

        {/* Leaves along inner scroll */}
        <Leaf x={46} y={96} rotate={62} scale={0.82} />
        <Leaf x={78} y={99} rotate={132} scale={0.82} />
        <Leaf x={114} y={122} rotate={148} scale={0.8} />

        {/* Small ornamental buds/dots */}
        <circle cx="154" cy="24" r="1.4" fill="currentColor" fillOpacity="0.65" />
        <circle cx="198" cy="28" r="1.3" fill="currentColor" fillOpacity="0.6" />
        <circle cx="164" cy="74" r="1.5" fill="currentColor" fillOpacity="0.62" />
        <circle cx="96" cy="82" r="1.4" fill="currentColor" fillOpacity="0.58" />
        <circle cx="88" cy="140" r="1.3" fill="currentColor" fillOpacity="0.55" />
        <circle cx="38" cy="166" r="1.4" fill="currentColor" fillOpacity="0.55" />

        {/* Three delicate multi-petal heritage blossoms */}
        <FloralBlossom cx={86} cy={48} scale={1.08} rotate={12} petals={8} />
        <FloralBlossom cx={38} cy={80} scale={0.78} rotate={-18} petals={6} />
        <FloralBlossom cx={128} cy={104} scale={0.72} rotate={24} petals={7} />
      </g>
    </svg>
  );
}

export default FloralArches;
