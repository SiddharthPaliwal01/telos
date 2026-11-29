import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Shows markdown text (headings, lists, tables, bold…) as HTML.
 * Safe for text written by an AI or pasted in: raw HTML inside it (even `<script>`) is shown
 * as plain text instead of running, and links that aren't normal web links (like
 * `javascript:`) are emptied by react-markdown.
 * Works in Server Components, so it adds no JavaScript to the browser.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Links open in a new tab so you don't lose your place.
          a: ({ href, children: label }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
