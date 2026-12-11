import { useState } from "react";

const BROKEN_IMAGE_MARKER = "photo-1543565521-bcf289c60034";

/**
 * SafeImage — renders an <img> and gracefully falls back to displaying its `alt` text
 * when the URL is missing or fails to load (e.g. 404), without retrying or looping.
 */
const SafeImage = ({
  src,
  alt = "",
  className = "",
  fallbackClassName = "",
  style,
  ...props
}) => {
  const [failedSrc, setFailedSrc] = useState(null);

  const isMissingOrDead =
    !src ||
    typeof src !== "string" ||
    !src.trim() ||
    src.includes(BROKEN_IMAGE_MARKER) ||
    failedSrc === src;

  if (isMissingOrDead) {
    return (
      <div
        role="img"
        aria-label={alt || "Image unavailable"}
        style={style}
        className={`flex items-center justify-center bg-gray-100 text-gray-500 text-center p-2 select-none overflow-hidden ${fallbackClassName || className}`}
      >
        <span className="text-[11px] font-semibold leading-snug line-clamp-3 break-words">
          {alt || "No image"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      onError={() => setFailedSrc(src)}
      {...props}
    />
  );
};

export default SafeImage;
