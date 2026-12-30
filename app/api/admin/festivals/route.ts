import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { festivals } from "@/lib/festivals";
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

/** Takes `{ allOff: boolean }`, or `{ id, choice }` with "on", "off" or "date". */
export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  const { allOff, id, choice } = body ?? {};
  const forAll = typeof allOff === "boolean";
  const forOne = festivals.some((festival) => festival.id === id) && ["on", "off", "date"].includes(choice);
  if (forAll === forOne) {
    return NextResponse.json({ success: false, error: "Choose a festival and on, off or by date." }, { status: 400 });
  }

  try {
    const switches = await changeFestivalSwitches((now) => {
      if (forAll) return { ...now, allOff };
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
