import { cn } from '@/lib/utils';

// One flat colour per food category, so the menu reads at a glance.
const categoryTint: Record<string, string> = {
  'Rice Dishes': 'bg-butter',
  'Soups & Stews': 'bg-blush',
  Swallow: 'bg-lilac',
  Snacks: 'bg-sky',
  Grilled: 'bg-[#FFC59E]',
  Drinks: 'bg-mint',
};

const initials = (name: string) =>
  name
    .split(/[\s+&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

interface FoodThumbProps {
  name: string;
  category?: string;
  className?: string;
}

/** Illustrated stand-in for a dish photo: a coloured tile with the dish's initials. */
const FoodThumb = ({ name, category = '', className }: FoodThumbProps) => (
  <div
    aria-hidden
    className={cn(
      'shrink-0 w-14 h-14 rounded-xl border-2 border-ink flex items-center justify-center font-display text-lg font-extrabold text-ink -rotate-2',
      categoryTint[category] ?? 'bg-butter',
      className,
    )}
  >
    {initials(name)}
  </div>
);

export default FoodThumb;
