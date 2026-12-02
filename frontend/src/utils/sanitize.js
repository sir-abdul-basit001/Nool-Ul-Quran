import DOMPurify from "dompurify"

const ALLOWED_TAGS = [
  "em",
  "sup",
  "tajweed",
  "b",
  "i",
  "p",
  "br",
  "strong",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "span",
  "div",
]

const ALLOWED_ATTR = ["class", "dir", "lang"]

export default function sanitizeHTML(html) {
  if (typeof html !== "string") {
    return ""
  }

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    FORBID_TAGS: [
      "script",
      "style",
      "iframe",
      "object",
      "embed",
      "form",
      "input",
      "button",
      "svg",
      "math",
    ],
    FORBID_ATTR: ["style", "src", "href", "srcdoc", "formaction"],
    CUSTOM_ELEMENT_HANDLING: {
      tagNameCheck: /^tajweed$/i,
      attributeNameCheck: /^class$/i,
      allowCustomizedBuiltInElements: false,
    },
  })
}
