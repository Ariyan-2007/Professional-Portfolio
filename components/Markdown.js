import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Markdown({ text }) {
  return <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{
    h1: ({children}) => <h2>{children}</h2>,
    // Avoid unsolicited requests to remote image hosts; URLs remain clickable.
    img: ({src, alt}) => src && /^https:\/\//i.test(src) ? <a href={src} target="_blank" rel="noopener noreferrer">{alt || "View image"}</a> : <span>{alt}</span>,
    a: ({href,children}) => <a href={href} rel="noopener noreferrer">{children}</a>,
  }}>{text}</ReactMarkdown></div>;
}
