// The events themselves live in events.json, which the editor at /admin/ can change.
// This file fills in the defaults the pages rely on, and leaves out events whose "Go live"
// time hasn't come (e.g. an embargoed paper), so no page or the RSS feed shows them early.
import { DEFAULT_TIMEZONE, toZonedISOString } from "~/utils/dateUtils";
import data from "./events.json";

export const categoryDefaults = {
  conference: { icon: "tabler:users-group" },
  outreach: { icon: "tabler:microphone" },
  milestone: { icon: "tabler:calendar-event" },
  publication: { icon: "tabler:file-text" },
  seminar: { icon: "tabler:presentation" },
};

// The icon an event gets when its Icon field is left empty (also shown on /admin/icons).
export const categoryIcon = (category) =>
  categoryDefaults[category]?.icon ?? "tabler:calendar";

// Every event gets an anchor on its page (e.g. /outreach#2026-05-20-pint-of-science), so links,
// including those in the RSS feed, can point straight at it. A "Link name" set in the editor wins.
const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const builtAt = new Date();
const isLive = (entry) => !(entry.go_live && new Date(entry.go_live) > builtAt);

export const events = data.events.filter(isLive).map((entry) => {
  // Treat fields left empty in the editor as missing.
  const e = /** @type {typeof entry} */ (
    Object.fromEntries(
      Object.entries(entry).filter(
        ([, value]) => value !== "" && value !== null,
      ),
    )
  );
  const category = e.category ?? "conference";
  // Dates and times are written as local wall-clock time in the event's time zone
  // (UK time unless the event says otherwise). With month_only, only the month and
  // year of the date are shown.
  const timezone = e.timezone || DEFAULT_TIMEZONE;
  const hasEnd = Boolean(e.end_date || e.end_time);
  return {
    ...e,
    category,
    timezone,
    start_date: toZonedISOString(e.start_date, e.start_time, timezone),
    end_date: hasEnd
      ? toZonedISOString(e.end_date || e.start_date, e.end_time, timezone)
      : undefined,
    icon: e.icon ?? categoryIcon(category),
    eventID: e.eventID || slugify(`${e.start_date}-${e.title}`),
  };
});

// The events the site shows: for now only outreach events, on the Outreach page and in the
// home-page banner. To show other categories later, widen this filter, or add a page that
// lists all `events` and point the banner's eventsPageLink at it.
export const outreachEvents = events.filter(
  (event) => event.category === "outreach",
);
