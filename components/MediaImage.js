"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { resolveMediaUrl, localMediaUrl } from "../lib/media";

const CDN_TIMEOUT_MS = 4000;

export default function MediaImage({ src, ...props }) {
  const fallbackSrc = localMediaUrl(src);
  const [failedSource, setFailedSource] = useState(null);
  const remoteSrc = resolveMediaUrl(src);
  const currentSrc = failedSource === remoteSrc ? fallbackSrc : remoteSrc;
  const imageRef = useRef(null);

  // Avoid starting a CDN timeout for a lazy image that hasn't been requested.
  // An eager image may already be loaded by the time hydration completes.
  useEffect(() => {
    if (currentSrc === fallbackSrc || props.loading !== "eager") return;
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth > 0) return;
    const timer = setTimeout(() => {
      if (!image?.complete || !image.naturalWidth) setFailedSource(remoteSrc);
    }, CDN_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [currentSrc, fallbackSrc, remoteSrc, props.loading]);

  return (
    <Image
      {...props}
      ref={imageRef}
      src={currentSrc}
      unoptimized={/^https?:\/\//i.test(currentSrc) || /\.svg(?:\?|$)/i.test(currentSrc)}
      onError={() => {
        if (currentSrc !== fallbackSrc) setFailedSource(remoteSrc);
      }}
    />
  );
}
