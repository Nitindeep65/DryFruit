import Image from "next/image";
import { cn } from "@/lib/utils";
import css from "../festival.module.css";
import { Falling, spread } from "./parts";

/** On phones they stand in the sky of the picture, on computers between the words and the picture. */
const shows = [
  { kind: "gold", at: "max-lg:-left-6 max-lg:bottom-[42vw] w-48 lg:left-[37%] lg:top-[4%] lg:w-[21rem]", wait: 0 },
  { kind: "rose", at: "max-lg:right-[-5%] max-lg:bottom-[50vw] w-36 lg:left-[54%] lg:-top-[4%] lg:w-[13rem]", wait: 2.3 },
  { kind: "blue", at: "max-lg:hidden left-[1%] -top-[6%] w-[14rem]", wait: 4.1 },
];
const paper = ["#F0BE58", "#FFE9B8", "#8FB0EC", "#F0BE58", "#E8917C"];

/** New Year: slow fireworks in the night, and gold paper that comes down over the table. */
export function Fireworks() {
  return (
    <>
      {shows.map(({ kind, at, wait }) => (
        <Image key={kind} src={`/festivals/firework-${kind}.webp`} alt="" width={480} height={480} unoptimized className={cn("absolute", css.burst, at)} style={{ animationDelay: `${-wait}s` }} />
      ))}
      <Falling count={26} slow={1.2}>
        {(index) => (
          <span
            className={cn("block", css.tumble, index % 3 === 0 && "rounded-full")}
            style={{ width: 5 + spread(index, 2.3, 4), height: index % 3 === 0 ? 5 + spread(index, 2.3, 4) : 8 + spread(index, 3.1, 6), background: paper[index % paper.length], rotate: `${spread(index, 47, 180)}deg`, animationDuration: `${2.6 + spread(index, 0.7, 2.4)}s`, animationDelay: `${-index * 0.4}s` }}
          />
        )}
      </Falling>
    </>
  );
}
