/*
 * The inline syntax that text blocks, image captions and opening paragraphs accept: rendered by RichText
 * (src/components/article/article-body.tsx), stripped to plain text for card previews by writing-excerpt.ts.
 */
/** $x^2$: inline KaTeX. */
export const inlineMath = String.raw`\$([^$]+)\$`;
/** [text](https://…) opens in a new tab; [text](/projects/slug) stays on the site. */
export const inlineLink = String.raw`\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)`;
/** *italic*: the asterisks hug the words, so a lone * or "a * b" stays a literal asterisk. */
export const inlineItalic = String.raw`(?<![\w*\\])\*(?=\S)([^*\n]+?)(?<=\S)\*(?![\w*])`;
