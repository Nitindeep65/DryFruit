import Image from "next/image";
import { cn } from "@/lib/utils";
import css from "../festival.module.css";
import { Falling, spread } from "./parts";

const clouds = [
  { colour: "pink", at: "-right-24 -top-10 w-72 lg:right-auto lg:left-[38%] lg:-top-24 lg:w-[26rem]" },
  { colour: "yellow", at: "max-lg:hidden -left-44 -bottom-44 w-[30rem]" },
  { colour: "green", at: "-left-36 -top-16 w-72 lg:-left-36 lg:-top-44 lg:w-[25rem]" },
  { colour: "violet", at: "max-lg:hidden left-[27%] -bottom-52 w-[24rem]" },
];
const grains = ["#D81B60", "#F2A900", "#1E8E5A", "#7A2E9E"];

/** Holi: handfuls of dry colour that have just been thrown, and the dust that comes down. */
export function Powder() {
  return (
    <>
      {clouds.map(({ colour, at }, i) => (
        <Image key={colour} src={`/festivals/powder-${colour}.webp`} alt="" width={480} height={480} unoptimized className={cn("absolute", css.puff, at)} style={{ animationDelay: `${0.15 + i * 0.18}s` }} />
      ))}
      <Falling count={24} slow={1.3}>
        {(index) => <span className="block rounded-full" style={{ width: 2 + spread(index, 1.3, 4), height: 2 + spread(index, 1.3, 4), background: grains[index % grains.length], opacity: 0.8 }} />}
      </Falling>
    </>
  );
}
