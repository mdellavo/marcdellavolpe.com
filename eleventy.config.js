export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addWatchTarget("src/css/");

  // "Dec 2026"
  eleventyConfig.addFilter("monthYear", (iso) =>
    new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }),
  );

  // "3 days ago", "2 months ago"
  eleventyConfig.addFilter("timeAgo", (iso) => {
    const days = Math.floor((Date.now() - new Date(iso)) / 86_400_000);
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    if (days < 30) return rtf.format(-days, "day");
    if (days < 365) return rtf.format(-Math.floor(days / 30), "month");
    return rtf.format(-Math.floor(days / 365), "year");
  });

  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
