import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { festivals, findChangeErrors } from "@/lib/festivals";
import { changeFestivalSwitches, getFestivalSwitches } from "@/lib/persistence/festivals";
import { refreshAllPages } from "@/lib/refresh-pages";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return NextResponse.json({ success: true, switches: await getFestivalSwitches() });
  } catch (error) {
    console.error("Error reading the festival switches:", error);
    return NextResponse.json({ success: false, error: "The switches could not be read. Please try again." }, { status: 500 });
  }
}

/** Takes `{ allOff: boolean }`, `{ id, choice }` with "on", "off" or "date", or `{ id, change }` with dates and words. A `change` of null brings back the calendar's. */
export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  const { allOff, id, choice, change } = body ?? {};
  const forAll = typeof allOff === "boolean";
  const isKnown = festivals.some((festival) => festival.id === id);
  const forOne = isKnown && ["on", "off", "date"].includes(choice);
  const forWords = isKnown && (change === null || (typeof change === "object" && !Array.isArray(change)));
  if ([forAll, forOne, forWords].filter(Boolean).length !== 1) {
    return NextResponse.json({ success: false, error: "Choose a festival and on, off or by date." }, { status: 400 });
  }
  const [wrong] = forWords && change ? Object.values(findChangeErrors(change)) : [];
  if (wrong) return NextResponse.json({ success: false, error: wrong }, { status: 400 });

  try {
    const switches = await changeFestivalSwitches((now) => {
      if (forAll) return { ...now, allOff };
      if (forWords) return { ...now, changes: { ...now.changes, [id]: change } };
      // Only one banner fits on the page, so switching one on takes the place of the last.
      const others = Object.entries(now.choices).filter(([other, state]) => other !== id && !(choice === "on" && state === "on"));
      return { ...now, choices: { ...Object.fromEntries(others), ...(choice === "date" ? {} : { [id]: choice }) } };
    });
    refreshAllPages();
    return NextResponse.json({ success: true, switches });
  } catch (error) {
    console.error("Error saving the festival switches:", error);
    return NextResponse.json({ success: false, error: "This could not be saved. The shop shows the same as before." }, { status: 500 });
  }
}
