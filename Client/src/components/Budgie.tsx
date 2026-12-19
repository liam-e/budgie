export type Mood = "happy" | "worried" | "asleep" | "quiet";

interface BudgieProps {
  /** Height in pixels. */
  size: number;
  mood?: Mood;
  className?: string;
}

/**
 * The mascot. It perches: its feet are at the bottom of the space it takes up, and its tail hangs
 * below, over whatever comes next. Put it right before something with a black border.
 */
const Budgie = ({ size, mood = "happy", className = "" }: BudgieProps) => (
  <svg
    viewBox="0 0 200 250"
    width={size * 0.8}
    height={size}
    style={{ marginBottom: size * -0.212 }}
    className={`pointer-events-none relative z-10 shrink-0 ${className}`}
    stroke="#000"
    strokeWidth="7"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    {/* Tail */}
    <path d="M70 160 L34 236 L56 244 L100 178Z" fill="#8CC2FF" />
    <path d="M78 178 L47 238" />

    {/* Body */}
    <path
      d="M62 92 C40 130 50 192 108 194 C160 194 178 146 166 92Z"
      fill="#B4F000"
    />

    {/* Head */}
    <path
      d="M60 92 C52 40 82 12 118 12 C156 12 178 44 170 92 C166 112 148 108 142 118 C132 108 120 108 112 118 C102 108 92 108 84 116 C78 106 64 110 60 92Z"
      fill="#FFE93D"
    />

    {/* Wing, with its bars */}
    <path
      d="M58 108 C34 138 36 180 66 206 C96 186 108 150 92 118 C82 106 68 102 58 108Z"
      fill="#FFE93D"
    />
    <path
      d="M52 134 q10 10 20 0 q10 10 20 0 M48 156 q10 10 20 0 q9 10 19 0 M54 178 q9 9 18 0"
      fill="none"
      strokeWidth="6"
    />

    {/* Cheek and throat spots */}
    <ellipse cx="103" cy="86" rx="12" ry="9" fill="#8CC2FF" strokeWidth="5" />
    <g fill="#000" stroke="none">
      <circle cx="124" cy="100" r="4.5" />
      <circle cx="140" cy="101" r="4.5" />
    </g>

    {/* A padlock through the beak: this budgie doesn't repeat what it hears */}
    {mood === "quiet" && (
      <>
        <path d="M151 106 V92 C151 76 175 76 175 92 V106" fill="none" />
        <rect x="142" y="104" width="42" height="34" fill="#fff" />
        <g fill="#000" stroke="none">
          <circle cx="163" cy="117" r="5.5" />
          <path d="M161 118 L159 130 H167 L165 118Z" />
        </g>
      </>
    )}

    {/* Beak */}
    <path
      d="M140 60 C156 50 178 62 172 82 C170 92 162 96 156 94 C158 84 138 82 140 60Z"
      fill="#FF8470"
    />
    {mood === "worried" && (
      <path d="M146 84 C142 94 150 102 157 94" fill="#fff" strokeWidth="5" />
    )}

    {/* Eye */}
    {mood === "asleep" ? (
      <path d="M98 58 q12 12 24 0" fill="none" />
    ) : (
      <g className="blink" stroke="none">
        <circle cx="111" cy="55" r="13" fill="#000" />
        <circle cx="116" cy="50" r="4.5" fill="#fff" />
      </g>
    )}
    {mood === "worried" && (
      <>
        <path d="M94 38 L116 28" />
        <path
          d="M72 30 C62 42 62 50 70 52 C80 52 80 42 72 30Z"
          fill="#8CC2FF"
          strokeWidth="5"
        />
      </>
    )}

    {/* Feet, gripping the perch */}
    <path d="M100 192 v12 M112 193 v12 M130 190 v12 M142 187 v14" />
  </svg>
);

export default Budgie;
