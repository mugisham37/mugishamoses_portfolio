import "server-only";
import { Marked } from "marked";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Raw HTML in the notes is shown as text, never rendered. Links: only http(s), mailto and same-site.
const md = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html: ({ text }) => esc(text),
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      if (!/^(https?:|mailto:|\/)/i.test(href)) return text;
      const ext = !href.startsWith("/");
      return `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}${ext ? '<span class="sr-only"> (opens in a new tab)</span>' : ""}</a>`;
    },
    image: ({ text }) => esc(text), // no hotlinked images
  },
});

export const renderMd = (s: string | null | undefined) => (s ? (md.parse(s) as string) : "");
