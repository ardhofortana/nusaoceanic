// Turns copy into safe HTML and highlights every [placeholder] so the owner
// can see what still needs filling. Only <i> and <strong> tags are kept.
const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function ph(text: string): string {
  let html = escape(text)
    .replace(/&lt;(\/?)(i|strong)&gt;/g, '<$1$2>');
  html = html.replace(/\[[^\]]*\]/g, (m) => `<mark class="ph">${m}</mark>`);
  return html;
}
