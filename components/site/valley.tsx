import css from "@/components/footer.module.css";

/** The colours of the paper hills, from far to near, and of the name behind them. */
type Colours = { name: string; hills: [far: string, middle: string, near: string] };
const DAY: Colours = { name: "#D9BD97", hills: ["#7C8A6B", "#56704A", "var(--deodar)"] };

/** The name comes up behind the paper hills of the valley. `children` stand on the hills: 0 to 100% from the left, and from the foot. */
export function Valley({ colours = DAY, children }: { colours?: Colours; children?: React.ReactNode }) {
  const [far, middle, near] = colours.hills;
  return (
    <div aria-hidden="true" className="relative h-[27vw] max-h-[24rem] select-none overflow-clip">
      <p className={`${css.sunrise} absolute inset-x-0 top-0 text-center font-heading text-[min(19.5vw,17.5rem)] leading-none`} style={{ color: colours.name }}>ValleyNuts</p>
      <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-[47%] w-full">
        <path d="M0 240V128L96 78l64 34 92-70 88 62 60-28 110 74 84-46 70 34 104-86 92 72 58-30 116 66 98-58 76 40 92-68 86 54 54-26V240Z" fill={far} />
        <path d="M0 240V170c120-52 230-58 350-18s220 46 340 6 210-52 330-16 280 52 420 0V240Z" fill={middle} />
        <path d="M0 240V206c160-34 300-26 440-6s260 24 400-2 270-34 380-10 160 16 220 6V240Z" fill={near} />
      </svg>
      {children && <div className="absolute inset-x-0 bottom-0 h-[47%]">{children}</div>}
    </div>
  );
}
