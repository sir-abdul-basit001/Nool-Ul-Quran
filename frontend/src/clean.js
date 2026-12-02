export default (h) =>
  String(h || "")
    .replace(
      /<\/?(?!(?:em|sup|tajweed|b|i|p|br|strong|h[1-6]|ul|ol|li|span|div)\b)[^>]*>/gi,
      "",
    )
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
