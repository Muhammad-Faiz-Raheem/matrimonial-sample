export function whatsappTheme(s) {
  const [r, g, b] = s.fill
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const automatic =
    r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? "#101010" : "#ffffff";
  return {
    "--wa-fill": s.fill,
    "--wa-border": s.border,
    "--wa-width": s.width + "px",
    "--wa-text": s.textColor || automatic,
  };
}
