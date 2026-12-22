import { localMediaUrl, resolveMediaUrl } from "../lib/media";

// Download links use the bundled same-origin file: the HTML download attribute
// is ignored for cross-origin URLs, and probing the CDN on every page visit
// adds a request even when visitors never download the resume.
export default function MediaLink({ href, children, download, ...props }) {
  return (
    <a href={download ? localMediaUrl(href) : resolveMediaUrl(href)} download={download} {...props}>
      {children}
    </a>
  );
}
