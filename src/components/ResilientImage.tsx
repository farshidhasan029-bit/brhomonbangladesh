import { useState } from 'react';
import { Compass } from 'lucide-react';

interface ResilientImageProps {
  src: string | null;
  alt: string;
  caption?: string;
  subtitle?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  caption,
  subtitle,
  className = '',
  imgClassName = '',
  priority = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`relative flex flex-col items-start justify-end bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-slate-100 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 240 Q 95 190 195 225 T 400 185"
            fill="none"
            stroke="#34D399"
            strokeWidth="1.5"
          />
          <path
            d="M0 200 Q 120 140 230 180 T 400 140"
            fill="none"
            stroke="#6EE7B7"
            strokeWidth="1"
          />
          <path
            d="M0 155 Q 140 100 260 135 T 400 95"
            fill="none"
            stroke="#A7F3D0"
            strokeWidth="0.75"
          />
        </svg>
        <div className="relative z-10 flex items-center gap-2 text-emerald-300 text-xs mb-2">
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>{subtitle || 'BhromonBangladesh Field Archive'}</span>
        </div>
        <p className="relative z-10 font-display text-xl font-semibold text-white">
          {caption || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-200 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
      />
    </div>
  );
}
