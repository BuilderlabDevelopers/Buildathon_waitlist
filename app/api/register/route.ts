import { NextResponse } from "next/server";
import { saveRegistration, type Registration } from "@/lib/sheets";
import { TEAM_STATUS } from "@/lib/event";

const HAS_TEAM = TEAM_STATUS.find((t) => t.id === "has-team")!.label;

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (v: unknown, max = 300) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "website" field
  if (clean(body.website)) {
    return NextResponse.json({ ok: true, builderNo: 0 });
  }

  const reg: Registration = {
    name: clean(body.name, 120),
    email: clean(body.email, 200).toLowerCase(),
    org: clean(body.org, 160),
    experience: clean(body.experience, 40),
    teamStatus: clean(body.teamStatus, 40),
    // Blank unless they already have a team (e.g. solo → no team name)
    teamName: clean(body.teamStatus, 40) === HAS_TEAM ? clean(body.teamName, 120) : "",
    skills: Array.isArray(body.skills)
      ? body.skills.filter((s): s is string => typeof s === "string").slice(0, 12).map((s) => s.slice(0, 40))
      : [],
    shirt: clean(body.shirt, 5),
    dietary: clean(body.dietary, 200),
    idea: clean(body.idea, 600),
    heardFrom: clean(body.heardFrom, 40),
  };

  const missing: string[] = [];
  if (!reg.name) missing.push("name");
  if (!EMAIL_RE.test(reg.email)) missing.push("a valid email");
  if (!reg.experience) missing.push("experience");
  if (!reg.teamStatus) missing.push("team status");
  if (body.agree !== true) missing.push("agreement to the code of conduct");
  if (missing.length) {
    return NextResponse.json({ error: `Please add ${missing.join(", ")}.` }, { status: 400 });
  }

  try {
    const { duplicate, builderNo } = await saveRegistration(reg);
    if (duplicate) {
      return NextResponse.json(
        { error: "This email is already on the build list. See you there! 👋" },
        { status: 409 }
      );
    }
    return NextResponse.json({ ok: true, builderNo });
  } catch (err) {
    console.error("Apps Script error:", err);
    return NextResponse.json(
      { error: "Our sign-up robot tripped over a cable. Please try again in a minute." },
      { status: 500 }
    );
  }
}
