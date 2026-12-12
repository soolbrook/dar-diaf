import { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Hotel Dar Diaf',
  loading = 'lazy',
  fetchPriority = 'auto',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F1B1B] via-[#0F1B1B] to-[#0A0A0C] text-[#D2B484]/70 ${className}`}
      >
        <Building2 className="h-8 w-8 mb-2 stroke-[1.25]" aria-hidden="true" />
        <span className="font-serif text-sm tracking-wide text-[#F7F3E9]/80 px-4 text-center">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={loading === 'eager' ? 'sync' : 'async'}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} transition-opacity duration-500 ease-out ${
        loaded || loading === 'eager' ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
