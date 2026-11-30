// Prospect research: what's hurting their current site (Google's Lighthouse test via the
// PageSpeed Insights API) and 3 to 5 local competitors (Google Maps via the Places API, with a
// small Claude web search as the fallback).
// Answers "What's wrong with my website, and why do I need a new one?" on the call.
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { internalAction, internalMutation, internalQuery, mutation } from "./_generated/server";
import { assertKey } from "./lib";

export type SiteIssue = { title: string; detail: string; say: string };
export type Competitor = { name: string; website?: string; town?: string; note?: string };
export type Research = {
  status: "running" | "done" | "error";
  at: number;
  error?: string;
  url?: string;
  scores?: { performance?: number; accessibility?: number; seo?: number; bestPractices?: number };
  issues: SiteIssue[];
  competitors: Competitor[];
  competitorError?: string;
  competitorSource?: "maps" | "web";
};

const FRESH_FOR = 30 * 86400000; // research older than this is redone when you ask for the call list
const SC_COUNTIES = ["Lancaster County", "York County", "Chesterfield County", "Kershaw County"];

/** Research one prospect now (or again). */
export const start = mutation({
  args: { key: v.string(), id: v.id("prospects") },
  handler: async (ctx, { key, id }) => {
    assertKey(key);
    const p = await ctx.db.get(id);
    if (!p) throw new ConvexError("Prospect not found");
    const prev = p.research as Research | undefined;
    if (prev?.status === "running" && Date.now() - prev.at < 5 * 60000) return { started: false };
    await ctx.db.patch(id, { research: { ...(prev ?? { issues: [], competitors: [] }), status: "running", at: Date.now(), error: undefined } });
    await ctx.scheduler.runAfter(0, internal.research.run, { id });
    return { started: true };
  },
});

/** Research a batch (the day's call list), skipping anyone researched in the last 30 days. Spaced out to stay under API limits. */
export const startMany = mutation({
  args: { key: v.string(), ids: v.array(v.id("prospects")) },
  handler: async (ctx, { key, ids }) => {
    assertKey(key);
    let n = 0;
    for (const id of ids.slice(0, 60)) {
      const p = await ctx.db.get(id);
      if (!p) continue;
      const prev = p.research as Research | undefined;
      if (prev && (prev.status === "running" || (prev.status === "done" && Date.now() - prev.at < FRESH_FOR))) continue;
      await ctx.db.patch(id, { research: { ...(prev ?? { issues: [], competitors: [] }), status: "running", at: Date.now(), error: undefined } });
      await ctx.scheduler.runAfter(n * 15000, internal.research.run, { id });
      n++;
    }
    return { started: n };
  },
});

export const load = internalQuery({
  args: { id: v.id("prospects") },
  handler: (ctx, { id }) => ctx.db.get(id),
});

export const save = internalMutation({
  args: { id: v.id("prospects"), research: v.any() },
  handler: async (ctx, { id, research }) => {
    if (await ctx.db.get(id)) await ctx.db.patch(id, { research });
  },
});

export const run = internalAction({
  args: { id: v.id("prospects") },
  handler: async (ctx, { id }) => {
    const p = await ctx.runQuery(internal.research.load, { id });
    if (!p) return;
    const out: Research = { status: "done", at: Date.now(), issues: [], competitors: [] };
    const problems: string[] = [];

    // 1. What's hurting their site
    const url = siteUrl(p.website);
    if (url) {
      out.url = url;
      try {
        const lh = await lighthouse(url);
        out.scores = lh.scores;
        out.issues = lh.issues;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/didn't load|ERRORED_DOCUMENT_REQUEST|FAILED_DOCUMENT_REQUEST|NO_FCP|DNS|ERR_/i.test(msg)) {
          out.issues = [
            {
              title: "The site didn't load",
              detail: "Google's own test couldn't load the homepage, so anyone clicking through from Google may hit an error too.",
              say: "your site not even loading in Google's own test",
            },
          ];
        } else problems.push(`Site test: ${msg}`);
      }
    } else {
      out.issues = [
        {
          title: "No website",
          detail: "There's no site on their Google listing, so anyone comparing options only sees their competitors' sites.",
          say: "not having a website for people to land on",
        },
      ];
    }

    // 2. Local competitors
    // Google Maps first: free for the first 1,000 a month, then about 3.5 cents. Claude's web search
    // (a few cents) only when Maps isn't set up or finds nothing.
    let mapsError = "";
    try {
      out.competitors = await mapsCompetitors(p);
      if (out.competitors.length) out.competitorSource = "maps";
    } catch (err) {
      mapsError = err instanceof Error ? err.message : String(err);
    }
    if (!out.competitors.length) {
      try {
        out.competitors = await findCompetitors(p);
        out.competitorSource = "web";
      } catch (err) {
        out.competitorError = [mapsError, err instanceof Error ? err.message : String(err)].filter(Boolean).join(" Web search: ");
      }
    }

    if (problems.length) out.error = problems.join(" ");
    if (!out.issues.length && !out.competitors.length) {
      out.status = "error";
      out.error = [out.error, out.competitorError].filter(Boolean).join(" ") || "Nothing came back";
    }
    await ctx.runMutation(internal.research.save, { id, research: out });
  },
});

function siteUrl(website: string): string | null {
  const w = website.trim();
  if (!w || /^no website/i.test(w) || /facebook\.com|instagram\.com/i.test(w)) return null;
  const withScheme = /^https?:\/\//i.test(w) ? w : `https://${w}`;
  try {
    return new URL(withScheme).toString();
  } catch {
    return null;
  }
}

// ---------- Lighthouse (PageSpeed Insights) ----------

type Audit = { id: string; score: number | null; scoreDisplayMode?: string; displayValue?: string; numericValue?: number; details?: { items?: unknown[] } };

async function lighthouse(url: string) {
  const qs = new URLSearchParams({ url, strategy: "mobile" });
  for (const c of ["performance", "accessibility", "seo", "best-practices"]) qs.append("category", c);
  const key = process.env.PAGESPEED_API_KEY;
  if (key) qs.set("key", key);
  const res = await fetch(`https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?${qs}`);
  const json = (await res.json()) as {
    error?: { message?: string };
    lighthouseResult?: { categories: Record<string, { score: number | null }>; audits: Record<string, Audit>; runtimeError?: { code?: string; message?: string } };
  };
  if (!res.ok || !json.lighthouseResult) {
    const msg = json.error?.message ?? `HTTP ${res.status}`;
    if (res.status === 429) throw new Error("Google's speed test is rate limited. Add a free PAGESPEED_API_KEY in Convex to run more.");
    throw new Error(msg.includes("Lighthouse returned error") ? `didn't load: ${msg}` : msg);
  }
  const lhr = json.lighthouseResult;
  if (lhr.runtimeError?.code && lhr.runtimeError.code !== "NO_ERROR") throw new Error(`didn't load: ${lhr.runtimeError.code}`);
  const pct = (k: string) => (lhr.categories[k]?.score == null ? undefined : Math.round((lhr.categories[k].score as number) * 100));
  const scores = { performance: pct("performance"), accessibility: pct("accessibility"), seo: pct("seo"), bestPractices: pct("best-practices") };
  return { scores, issues: pickIssues(lhr.audits, scores) };
}

const failed = (a?: Audit) => !!a && a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== "notApplicable" && a.scoreDisplayMode !== "informative";
const count = (a?: Audit) => a?.details?.items?.length ?? 0;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The three issues most likely to cost them calls, in plain words. Order is priority. */
export function pickIssues(audits: Record<string, Audit>, scores: { performance?: number; accessibility?: number; seo?: number }): SiteIssue[] {
  const a = (id: string) => audits[id];
  const out: SiteIssue[] = [];
  const add = (cond: boolean, issue: () => SiteIssue) => {
    if (cond) out.push(issue());
  };
  add(failed(a("is-on-https")), () => ({
    title: "Not secure",
    detail: "The site isn't fully on HTTPS, so browsers can warn visitors it's not secure.",
    say: "browsers flagging the site as not secure",
  }));
  add(failed(a("is-crawlable")), () => ({
    title: "Hidden from Google",
    detail: "The homepage is set so search engines can't index it.",
    say: "the homepage being blocked from Google",
  }));
  add(failed(a("viewport")), () => ({
    title: "Not built for phones",
    detail: "There's no mobile viewport set, so the site shrinks down instead of fitting the screen.",
    say: "the site not being set up for phones",
  }));
  add(scores.performance !== undefined && scores.performance < 50, () => {
    const lcp = a("largest-contentful-paint")?.displayValue;
    return {
      title: `Slow on phones (${scores.performance}/100)`,
      detail: `Google's speed test scores it ${scores.performance} out of 100 on mobile${lcp ? `, and the main content takes ${lcp.replace(/ /g, " ")} to show up` : ""}. Slow sites lose visitors before they ever call.`,
      say: `a ${scores.performance} out of 100 speed score on phones`,
    };
  });
  add(failed(a("meta-description")), () => ({
    title: "No meta description",
    detail: "Google has to make up the text under their search result, so it rarely sells the business.",
    say: "no meta description, so Google makes up the text under their search result",
  }));
  add(failed(a("document-title")), () => ({
    title: "No page title",
    detail: "The homepage has no title, which is the headline Google shows in search results.",
    say: "no page title for Google to show",
  }));
  add(failed(a("font-size")), () => ({
    title: "Text too small on phones",
    detail: "Much of the text is too small to read on a phone without zooming.",
    say: "text that's too small to read on a phone",
  }));
  add(failed(a("tap-targets")) || failed(a("target-size")), () => ({
    title: "Buttons too small to tap",
    detail: "Buttons and links are too small or too close together to tap easily on a phone.",
    say: "buttons that are hard to tap on a phone",
  }));
  add(failed(a("image-alt")), () => {
    const n = count(a("image-alt"));
    return {
      title: n ? `${plural(n, "image", "images")} with no alt text` : "Images with no alt text",
      detail: "Images are missing descriptions, which hurts accessibility and gives Google less to go on.",
      say: n ? `${plural(n, "image", "images")} with no descriptions for Google or screen readers` : "images with no descriptions for Google or screen readers",
    };
  });
  add(failed(a("color-contrast")), () => ({
    title: "Hard-to-read text",
    detail: "Some text doesn't have enough contrast against its background to read easily.",
    say: "text that's hard to read against the background",
  }));
  add(failed(a("link-text")), () => ({
    title: "Vague link text",
    detail: "Links say things like \"click here\" instead of describing where they go, which helps neither Google nor visitors.",
    say: "vague links like \"click here\" that don't help Google",
  }));
  add(failed(a("button-name")) || failed(a("link-name")), () => ({
    title: "Unlabeled buttons and links",
    detail: "Some buttons or links have no readable name, so screen readers and Google can't tell what they do.",
    say: "buttons and links with no labels",
  }));
  add(failed(a("heading-order")), () => ({
    title: "Messy heading structure",
    detail: "Headings skip levels, which makes the page harder for Google and screen readers to follow.",
    say: "a heading structure Google has a hard time following",
  }));
  add(scores.performance !== undefined && scores.performance >= 50 && scores.performance < 75, () => ({
    title: `Sluggish on phones (${scores.performance}/100)`,
    detail: `Google's speed test scores it ${scores.performance} out of 100 on mobile.`,
    say: `a ${scores.performance} out of 100 speed score on phones`,
  }));
  add(scores.seo !== undefined && scores.seo < 90, () => ({
    title: `SEO basics score ${scores.seo}/100`,
    detail: `Google's own SEO check scores the homepage ${scores.seo} out of 100.`,
    say: `a ${scores.seo} out of 100 on Google's own SEO check`,
  }));
  add(scores.accessibility !== undefined && scores.accessibility < 90, () => ({
    title: `Accessibility score ${scores.accessibility}/100`,
    detail: `Google's accessibility check scores the homepage ${scores.accessibility} out of 100.`,
    say: `a ${scores.accessibility} out of 100 accessibility score`,
  }));
  // Keep one of each kind (the speed ones overlap)
  const seen = new Set<string>();
  return out
    .filter((i) => {
      const k = i.title.split(" (")[0].replace(/^(Slow|Sluggish) on phones$/, "speed");
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 3);
}

// ---------- Competitors (Google Maps, Places API Text Search) ----------

type Place = {
  displayName?: { text?: string };
  formattedAddress?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
};

/** The companies Google Maps shows for "{trade} near {town}": the ones a homeowner actually compares. */
async function mapsCompetitors(p: Doc<"prospects">): Promise<Competitor[]> {
  const key = process.env.GOOGLE_PLACES_API_KEY || process.env.PAGESPEED_API_KEY;
  if (!key) throw new Error("Add GOOGLE_PLACES_API_KEY in Convex to find competitors on Google Maps.");
  const state = SC_COUNTIES.includes(p.county) ? "SC" : "NC";
  const where = p.town?.trim() || p.county.replace(/ County$/, "");
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.websiteUri,places.rating,places.userRatingCount,places.businessStatus",
    },
    body: JSON.stringify({ textQuery: `${p.industry} company near ${where}, ${state}`, pageSize: 15, regionCode: "US" }),
  });
  if (!res.ok) {
    const body = (await res.text()).slice(0, 240);
    if (res.status === 403) throw new Error(`Google Maps search isn't turned on for this key. Enable "Places API (New)" in Google Cloud (it needs billing on, but the first 1,000 a month are free). ${body}`);
    throw new Error(`Google Maps search failed (${res.status}): ${body}`);
  }
  const json = (await res.json()) as { places?: Place[] };
  const myDomain = domainOf(p.website);
  const list = (json.places ?? [])
    .filter((pl) => pl.displayName?.text && (!pl.businessStatus || pl.businessStatus === "OPERATIONAL"))
    .filter((pl) => !myDomain || domainOf(pl.websiteUri ?? "") !== myDomain)
    .filter((pl) => !/angi|homeadvisor|home depot|lowe's|yelp/i.test(pl.displayName!.text!))
    // Who people compare: has a site, lots of reviews, good rating
    .sort((a, b) => Number(!!b.websiteUri) - Number(!!a.websiteUri) || (b.userRatingCount ?? 0) - (a.userRatingCount ?? 0))
    .map((pl) => ({
      name: pl.displayName!.text!.replace(/,?\s+(LLC|Inc\.?|Co\.?|Corp\.?)$/i, ""),
      website: pl.websiteUri ? domainOf(pl.websiteUri) : undefined,
      town: townOf(pl.formattedAddress),
      note: pl.rating ? `${pl.rating.toFixed(1)} stars from ${pl.userRatingCount ?? 0} Google reviews` : undefined,
    }));
  return clean(list, p.business);
}

function domainOf(url: string): string {
  const u = url.trim().toLowerCase();
  if (!u || /^no website/.test(u)) return "";
  return u.replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0];
}

/** "123 Main St, Waxhaw, NC 28173, USA" or "123 Main St, Waxhaw, NC 28173" -> "Waxhaw" */
export function townOf(address?: string): string | undefined {
  const parts = (address ?? "").split(",").map((x) => x.trim());
  const stateAt = parts.findIndex((x) => /^[A-Z]{2}( \d{5}(-\d{4})?)?$/.test(x));
  return stateAt > 0 ? parts[stateAt - 1] : undefined;
}

// ---------- Competitors fallback (Claude with web search) ----------

const COMPETITOR_TOOL = {
  name: "save_competitors",
  description: "Save the local competitors you found.",
  input_schema: {
    type: "object",
    properties: {
      competitors: {
        type: "array",
        minItems: 0,
        maxItems: 5,
        items: {
          type: "object",
          properties: {
            name: { type: "string", description: "Business name as customers know it (no LLC/Inc)" },
            website: { type: "string", description: "Their website domain, like krausroofing.com. Empty if none." },
            town: { type: "string" },
            note: { type: "string", description: "Under 12 words: why their website or reviews make them look more established" },
          },
          required: ["name"],
        },
      },
    },
    required: ["competitors"],
  },
};

async function findCompetitors(p: Doc<"prospects">): Promise<Competitor[]> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY isn't set in Convex");
  const state = SC_COUNTIES.includes(p.county) ? "South Carolina" : "North Carolina";
  const prompt = [
    `Find 3 to 5 real local competitors of "${p.business}", a ${p.industry.toLowerCase()} business in ${p.town}, ${p.county}, ${state}.`,
    `Only businesses in the same trade that serve the same area. Leave out ${p.business} itself, national chains, directories, and lead-gen sites like Angi or HomeAdvisor.`,
    "Prefer the ones a homeowner comparing options would likely call first: a professional, trustworthy-looking website and solid Google reviews.",
    p.website.trim() ? `For reference, ${p.business}'s own site is ${p.website.trim()}.` : `${p.business} has no website.`,
    "Search the web, then call save_competitors once with what you found. Don't guess: if you can't confirm a business, leave it out.",
  ].join("\n");
  type Block = { type: string; name?: string; input?: { competitors?: Competitor[] }; text?: string };
  const messages: { role: string; content: string | Block[] }[] = [{ role: "user", content: prompt }];
  for (let turn = 0; turn < 3; turn++) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        // Haiku and two searches keep this to a few cents; every search result is billed as input tokens
        model: "claude-haiku-5-5",
        max_tokens: 1500,
        system: "You research local service businesses for a web designer. Be accurate and brief. Finish by calling save_competitors exactly once.",
        tools: [
          {
            type: "web_search_20250305",
            name: "web_search",
            max_uses: 2,
            user_location: { type: "approximate", city: p.town, region: state, country: "US", timezone: "America/New_York" },
          },
          COMPETITOR_TOOL,
        ],
        tool_choice: { type: "auto" },
        messages,
      }),
    });
    if (!res.ok) {
      const body = (await res.text()).slice(0, 240);
      if (/web.?search/i.test(body)) throw new Error(`Web search isn't available on this API key. Turn it on in the Anthropic Console (Settings, then Privacy or Features). ${body}`);
      throw new Error(`Competitor search failed (${res.status}): ${body}`);
    }
    const json = (await res.json()) as { content: Block[]; stop_reason?: string };
    const call = json.content.find((c) => c.type === "tool_use" && c.name === "save_competitors");
    if (call?.input?.competitors) return clean(call.input.competitors, p.business);
    if (json.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: json.content });
      continue;
    }
    // Fallback: JSON in plain text
    const text = json.content.filter((c) => c.type === "text").map((c) => c.text ?? "").join("\n");
    const m = text.match(/\[[\s\S]*\]/);
    if (m) {
      try {
        return clean(JSON.parse(m[0]) as Competitor[], p.business);
      } catch {
        /* fall through */
      }
    }
    throw new Error("The competitor search came back without a list");
  }
  throw new Error("The competitor search ran too long");
}

function clean(list: Competitor[], self: string): Competitor[] {
  const me = self.toLowerCase().replace(/[^a-z0-9]/g, "");
  return list
    .filter((c) => c?.name?.trim() && c.name.toLowerCase().replace(/[^a-z0-9]/g, "") !== me)
    .slice(0, 5)
    .map((c) => ({
      name: c.name.trim(),
      website: c.website?.trim().replace(/^https?:\/\//, "").replace(/\/$/, "") || undefined,
      town: c.town?.trim() || undefined,
      note: c.note?.trim() || undefined,
    }));
}

