import { useState } from 'react';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#FAF3E3"/>
      <circle cx="200" cy="200" r="130" fill="none" stroke="#B6832C" stroke-width="2" stroke-dasharray="6 6"/>
      <text x="200" y="195" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#9E6B1E">DIVIK TALES</text>
      <text x="200" y="225" text-anchor="middle" font-family="sans-serif" font-size="11" letter-spacing="3" fill="#7A5212">EVERYDAY ELEGANCE</text>
    </svg>`
  );

export default function SmartImage({ src, alt, className = '' }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) setImgSrc(FALLBACK_SVG);
      }}
      className={className}
    />
  );
}
