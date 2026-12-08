export const ShareAddressIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 512 512"
    fill="none"
    stroke="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path
      d="m 111.4077,90.352932 h 210 q 30,0 30,29.999998 v 70"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 111.4077,90.352932 q -30,0 -30,29.999998 v 270 q 0,30 30,30 h 190"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="211.4077"
      cy="180.35294"
      r="40"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 161.4077,270.35293 q 0,-50 50,-50 50,0 50,50 z"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="151.4077"
      y1="320.35294"
      x2="261.40771"
      y2="320.35294"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="151.4077"
      y1="360.35294"
      x2="231.4077"
      y2="360.35294"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 331.4077,230.35293 a 110,110 0 0 1 150,40"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 482.23792,248.22696 -1.2558,23.90549 -18.84109,-8.17252"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="380.40771"
      cy="340.35294"
      r="95"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="332.08789"
      cy="337.79172"
      r="16"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="412.25491"
      cy="299.17853"
      r="16"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="416.71741"
      cy="382.14252"
      r="16"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="346.5"
      y1="330.8"
      x2="397.8"
      y2="306.1"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <line
      x1="346.3"
      y1="345.2"
      x2="402.5"
      y2="374.7"
      strokeWidth="14"
      strokeLinecap="round"
    />
  </svg>
);

export const RequestIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 512 512"
    fill="none"
    stroke="currentColor"
    className={className}
    aria-hidden="true"
  >
    {/* Speech bubble — a payment "ask" */}
    <path
      d="M96 132 q0 -40 40 -40 h240 q40 0 40 40 v160 q0 40 -40 40 H236 l-72 72 v-72 h-28 q-40 0 -40 -40 Z"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Dollar sign inside bubble (thick) */}
    <line x1="256" y1="130" x2="256" y2="298" strokeWidth="14" strokeLinecap="round" />
    <path
      d="M302 168 q-16 -22 -46 -22 q-40 0 -40 34 q0 28 40 34 q40 6 40 36 q0 34 -40 34 q-30 0 -48 -22"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Small accent network — like share icon */}
    <circle cx="430" cy="380" r="14" strokeWidth="14" />
    <circle cx="378" cy="432" r="10" strokeWidth="14" />
    <circle cx="452" cy="442" r="6" strokeWidth="14" />
    <line x1="420" y1="392" x2="386" y2="424" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="438" y1="392" x2="448" y2="430" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);
