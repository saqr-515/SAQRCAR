import { Car as CarIcon } from 'lucide-react';
import type { Lang } from '../labels';

export function Brand({ lang }: { lang: Lang }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-white shadow-subtle">
        <CarIcon className="h-5 w-5 text-accent" />
      </div>
      <div>
        <span className="block text-base font-bold leading-tight text-text sm:text-lg">
          {lang === 'ar' ? 'SAQR للسيارات' : 'SAQR Cars'}
        </span>
        <span className="block text-[9px] font-medium tracking-widest text-text-muted sm:text-[10px]">SAQR AUTOMOTIVE</span>
      </div>
    </div>
  );
}

