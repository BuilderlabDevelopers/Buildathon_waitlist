// Sends registrations to your Google Apps Script web app (see apps-script/Code.gs).
// Runs only on the server, so the shared secret never reaches the browser.

export type Registration = {
  name: string;
  email: string;
  org: string;
  builderClass: string;
  experience: string;
  teamStatus: string;
  teamName: string;
  skills: string[];
  shirt: string;
  dietary: string;
  idea: string;
  heardFrom: string;
};

type ScriptResponse = {
  ok: boolean;
  duplicate?: boolean;
  row?: number;
  error?: string;
};

function env(key: string) {
  const v = process.env[key];
  if (!v) throw new Error(`Missing environment variable ${key}`);
  return v;
}

export async function saveRegistration(r: Registration) {
  const res = await fetch(env("APPS_SCRIPT_URL"), {
    method: "POST",
    // text/plain avoids an extra preflight and is what Apps Script parses most reliably
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      secret: env("APPS_SCRIPT_SECRET"),
      kind: "buildathon",
      email: r.email,
      data: r,
    }),
    redirect: "follow", // Apps Script answers via a redirect to googleusercontent.com
    cache: "no-store",
  });

  const text = await res.text();
  let data: ScriptResponse;
  try {
    data = JSON.parse(text);
  } catch {
    // Usually means the web app isn't deployed with access "Anyone"
    throw new Error(`Apps Script returned non-JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
  }

  if (!data.ok) throw new Error(`Apps Script error: ${data.error}`);

  return {
    duplicate: Boolean(data.duplicate),
    // Row 1 is the header, so row 42 → builder #41
    builderNo: data.row ? data.row - 1 : Math.floor(Math.random() * 900) + 100,
  };
}
