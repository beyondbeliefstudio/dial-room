// @vitest-environment node
import { describe, expect, test } from "vitest";
import { emailDraft, emailFollowUp, facebookMessage, facebookFollowUp } from "../src/lib/outreach";
import { laterMonthWords, nextMondayWords } from "../src/lib/templates";
import { FACEBOOK_LINK_COUNT, pendingFacebookLinks } from "../src/lib/facebookLinks";

let n = 0;
function p(over: Record<string, unknown> = {}) {
  n++;
  return {
    _id: `id${n}`, _creationTime: 0, business: `Biz ${n}`, industry: "Plumbing", town: "Monroe", county: "Union County",
    fit: "Strong", sheetStatus: "Not contacted", dateSent: "", followUpDue: "", firstChannel: "", switchChannelOn: "",
    secondChannel: "", email: "", phone: "7045550000", facebook: "", website: "biz.com", builtWith: "Wix", whatToMention: "",
    googleRating: "5.0", reviews: "40", lastReview: "", sheetNotes: "", importKey: "", ownerName: "", conceptBuilt: false,
    conceptUrl: "", callNotes: "", callStatus: "new", attempts: 0, nextCallAt: 0, updatedAt: 0, ...over,
  } as any;
}
const now = new Date(2026, 10, 23, 8, 30); // Mon Nov 23, 2026

describe("message text", () => {
  test("facebook messages fit with or without a site and never link out", () => {
    const list = [
      p({ business: "Stanly One", county: "Stanly County", facebook: "https://facebook.com/one", industry: "HVAC" }),
      p({ business: "Cab One", county: "Cabarrus County", facebook: "https://facebook.com/cab1", industry: "HVAC", website: "", builtWith: "No website" }),
      p({ business: "Cab Two", county: "Cabarrus County", facebook: "https://facebook.com/cab2", industry: "Roofing" }),
      p({ business: "No link", county: "Cabarrus County", facebook: "Facebook page", industry: "Fencing" }),
      p({ business: "Union FB", facebook: "https://facebook.com/u" }),
      p({ business: "No messages", county: "Lancaster County", facebook: "https://facebook.com/x", sheetNotes: "Their Facebook page doesn't accept messages." }),
    ];
    const noSite = facebookMessage(list[1], now);
    expect(noSite).toMatch(/^Hey man, good morning! I'm Chris, a web designer over in Monroe\./);
    expect(noSite).toContain("I noticed you don't have a website yet");
    expect(noSite).toContain("when people compare you against the other HVAC companies around you, those calls are going to them");
    expect(facebookMessage(list[2], now)).toContain("Quick reason I'm reaching out: when people compare three or four roofers online");
    expect(facebookMessage(list[2], now)).toMatch(/Let's grab 15 minutes so I can show you what that could look like\. Does \w+day or \w+day morning work best\?/);
    expect(facebookMessage(list[4], now)).toContain("here in Monroe");
    expect(facebookFollowUp(list[2], undefined, now)).toMatch(/Let's grab 15 minutes so I can show you what I'd do for [^.]+\. Does \w+day or \w+day morning work best\?$/);
    for (const x of list) expect(facebookMessage(x, now)).not.toMatch(/[—–]|https?:/);
  });

  test("first email fits with or without a site and never has dashes or unfilled fields", () => {
    const withSite = p({ business: "Harvey's Plumbing", ownerName: "Harvey Smith" });
    const noSite = p({ business: "Bob's Roofing", industry: "Roofing", website: "", builtWith: "No website" });

    const d = emailDraft(withSite, undefined, now);
    // All lowercase, like a note typed on a phone
    expect(d.subject).toBe("harvey's plumbing site");
    expect(emailDraft(p({ business: "Kraus Roofing, LLC" }), undefined, now).subject).toBe("kraus roofing site");
    expect(d.body).toMatch(/^Good morning Harvey,/);
    expect(d.body).toContain("I'm Chris, a web designer right here in Monroe.");
    expect(d.body).toContain("Quick reason I'm reaching out: when people compare three or four plumbing companies online, they almost always call the one that looks the most trustworthy. That's what I build.");
    expect(d.body).toContain("Let's grab 15 minutes so I can show you what a homepage redesign could look like for Harvey's Plumbing. Does Tuesday or Wednesday morning work best for you?");
    expect(d.body).not.toMatch(/\bwe\b|\bwe're\b|\bour\b|studio|agency/i);
    expect(d.body).toContain("P.S.");
    expect(d.body).not.toContain("I also sent you");

    const b = emailDraft(noSite, undefined, now);
    expect(b.body).toMatch(/^Good morning,/);
    expect(b.body).toContain("I noticed Bob's Roofing doesn't have a website yet, so when people compare you against the other roofers around you, those calls are going to them.");
    expect(b.body).toContain("show you what a homepage could look like for Bob's Roofing");

    for (const e of [d, b]) {
      expect(e.subject + e.body).not.toMatch(/[—–]/);
      expect(e.subject + e.body).not.toMatch(/\[[a-zA-Z]+\]|\{|\}/);
      expect(e.body).toContain("Chris Nervegna\nBeyond Belief Web Design");
    }
  });

  test("email follow-ups: value add by site, direct request, close the loop", () => {
    const a = p({ ownerName: "Harvey", sheetStatus: "Emailed" });
    const b = p({ website: "", builtWith: "No website", sheetStatus: "Email F1 sent" });
    expect(emailFollowUp(a, 1, undefined, now)).toContain("you're up against the other plumbing companies around you. Whoever looks the most established usually gets the call.");
    expect(emailFollowUp(a, 1, undefined, now)).toContain("It's just me");
    expect(emailFollowUp(b, 1, undefined, now)).toMatch(/Let's grab 15 minutes and I'll show you what a homepage could look like for [^.]+\. Does \w+day or \w+day morning work best\?/);
    expect(emailFollowUp(a, 2, undefined, now).replace(a.business, "Harvey's Plumbing")).toBe("Hi Harvey,\n\nBumping this up for you. Let's grab 15 minutes so I can show you what I'd do for Harvey's Plumbing. Does Tuesday or Wednesday morning work best?\n\nThanks,\nChris Nervegna\nBeyond Belief Web Design\n(980) 290-7034\n5107 Whisper Ridge Lane, Monroe, NC 28110");
    expect(emailFollowUp(a, 3, undefined, now)).toContain("Let's either grab 15 minutes Tuesday or Wednesday, or I'll circle back in January. Which works better for you?");
    for (const step of [1, 2, 3] as const) expect(emailFollowUp(b, step, undefined, now)).not.toMatch(/[—–]/);

    expect(nextMondayWords(new Date(2026, 10, 20, 9))).toBe("November 23");
    expect(laterMonthWords(new Date(2026, 10, 20, 9))).toBe("January");

  });
});

describe("facebook link restore", () => {
  test("matches by county and name, ignores ones already restored", () => {
    const list = [
      p({ business: "King's Lawn & Landscape, LLC", facebook: "Facebook page" }),
      p({ business: "Rodriguez Roofing LLC", county: "Lancaster County", facebook: "Facebook page" }),
      p({ business: "Power Plumbing, LLC", facebook: "https://www.facebook.com/powerplumbingnc/" }),
      p({ business: "Lookout Pest Control", county: "Stanly County", facebook: "" }),
    ];
    const pending = pendingFacebookLinks(list);
    expect(pending.map((x) => x.url)).toEqual([
      "https://www.facebook.com/profile.php?id=61554934425802",
      "https://www.facebook.com/p/Rodriguez-Roofing-LLC-61582874124809/",
    ]);
    console.log("FB link total", FACEBOOK_LINK_COUNT);
  });
});
