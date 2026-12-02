export const figures = "hugo-drafts/content/blog/review-figures";

export const formatter = (language, decimals) => new Intl.NumberFormat(language, { maximumFractionDigits: decimals });

export const monthName = (language, month, style = "long") => new Intl.DateTimeFormat(language, {
  month: style, timeZone: "UTC",
}).format(Date.UTC(2023, month, 1));
