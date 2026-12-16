// Paste this whole file into Extensions → Apps Script in your Google Sheet,
// then Deploy → Manage deployments → Edit → New version (keeps the same URL).

const SECRET = "replace-me-with-a-long-random-string";

const SHEET_NAMES = {
  waitlist: "B2C",
  enterprise: "B2B",
  buildathon: "Buildathon", // created automatically on the first sign-up
};

const BUILDATHON_HEADERS = [
  "Email",
  "Timestamp",
  "Full Name",
  "School / Company",
  "Builder Class",
  "Experience",
  "Team Status",
  "Team Name",
  "Skills",
  "T-shirt",
  "Dietary Needs",
  "Idea",
  "Heard From",
];

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);

    if (body.secret !== SECRET) {
      return json({ ok: false, error: "unauthorized" });
    }

    const email = String(body.email || "").trim().toLowerCase();
    if (!email) {
      return json({ ok: false, error: "missing email" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: "invalid email" });
    }

    // Existing requests without a kind continue going to Waitlist.
    const kind =
      body.kind === "enterprise" ? "enterprise" :
      body.kind === "buildathon" ? "buildathon" :
      "waitlist";
    const sheetName = SHEET_NAMES[kind];
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(sheetName);

    if (!sheet && kind === "buildathon") {
      sheet = spreadsheet.insertSheet(sheetName);
      sheet.appendRow(BUILDATHON_HEADERS);
      sheet.setFrozenRows(1);
    }

    if (!sheet) {
      return json({
        ok: false,
        error: "sheet tab '" + sheetName + "' not found",
      });
    }

    // Serialize concurrent submissions so two writers can't both miss a duplicate.
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    let row;
    try {
      const lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        const existing = sheet
          .getRange(2, 1, lastRow - 1, 1)
          .getValues()
          .map(function (r) {
            return String(r[0]).trim().toLowerCase();
          });
        if (existing.indexOf(email) !== -1) {
          return json({ ok: true, duplicate: true, kind: kind });
        }
      }

      if (kind === "buildathon") {
        const d = body.data || {};
        sheet.appendRow([
          email,
          new Date(),
          safe(d.name),
          safe(d.org),
          safe(d.builderClass),
          safe(d.experience),
          safe(d.teamStatus),
          safe(d.teamName),
          safe(Array.isArray(d.skills) ? d.skills.join(", ") : d.skills),
          safe(d.shirt),
          safe(d.dietary),
          safe(d.idea),
          safe(d.heardFrom),
        ]);
      } else {
        sheet.appendRow([email, new Date()]);
      }
      row = sheet.getLastRow();
    } finally {
      lock.releaseLock();
    }

    return json({ ok: true, duplicate: false, kind: kind, row: row });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

// Stops typed text like "=IMPORTXML(...)" from running as a formula.
function safe(v) {
  const s = String(v == null ? "" : v).slice(0, 600);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(payload) {
  return ContentService.createTextOutput(
    JSON.stringify(payload),
  ).setMimeType(ContentService.MimeType.JSON);
}
