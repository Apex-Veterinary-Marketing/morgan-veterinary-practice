// Post dates as the Webflow site shows them: "October 14, 2026". pubDate is a
// calendar date (YYYY-MM-DD → midnight UTC), so format in UTC or it can show
// the previous day in US time zones.
export function formatPostDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}
