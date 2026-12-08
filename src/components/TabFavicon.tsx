import { useState } from 'react';
import { Globe } from 'lucide-react';

interface TabFaviconProps {
  src?: string;
}

export function TabFavicon({ src }: TabFaviconProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <Globe
        className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500"
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={src}
      alt=""
      className="h-3.5 w-3.5 shrink-0 rounded-xs object-contain"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
