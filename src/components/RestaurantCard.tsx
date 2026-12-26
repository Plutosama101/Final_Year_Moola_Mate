
import React from 'react';
import { Clock, Star, Heart, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface Food {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

interface RestaurantCardProps {
  id: string;
  name: string;
  image: string;
  rating: number;
  deliveryTime: string;
  cuisine: string;
  foods: Food[];
  onAddToCart?: (restaurantId: string, foodId: string, name: string, price: number) => void;
  onToggleFavorite?: () => void;
  isFavorite?: boolean;
}

const tints = ['bg-butter', 'bg-lilac', 'bg-sky', 'bg-mint', 'bg-blush'];
const tintFor = (id: string) => tints[[...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % tints.length];

const RestaurantCard = ({
  id,
  name,
  rating,
  deliveryTime,
  cuisine,
  foods,
  onToggleFavorite,
  isFavorite = false,
}: RestaurantCardProps) => {
  const navigate = useNavigate();
  const cheapest = foods.length ? Math.min(...foods.map((f) => f.price)) : 0;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.();
  };

  return (
    <div
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/restaurant/${id}`)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/restaurant/${id}`)}
      className="group cursor-pointer rounded-2xl border-2 border-ink bg-card p-4 transition-shadow hover:shadow-sticker focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
    >
      <div className="flex items-start gap-3">
        <div className={cn('shrink-0 w-14 h-14 rounded-xl border-2 border-ink flex items-center justify-center font-display text-2xl font-extrabold rotate-2', tintFor(id))}>
          {name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-extrabold leading-tight">{name}</h3>
          <p className="text-sm text-muted-foreground">{cuisine}</p>
          <div className="mt-1.5 flex items-center gap-3 text-xs font-medium text-ink/70">
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-ink" />
              {rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {deliveryTime}
            </span>
            {cheapest > 0 && <span>from ₦{cheapest.toLocaleString()}</span>}
          </div>
        </div>
        <button
          type="button"
          aria-label={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
          onClick={handleFavoriteClick}
          className={cn(
            'shrink-0 w-9 h-9 rounded-full border-2 border-ink flex items-center justify-center transition-colors',
            isFavorite ? 'bg-blush' : 'bg-card hover:bg-blush/50',
          )}
        >
          <Heart className={cn('w-4 h-4', isFavorite && 'fill-ink')} />
        </button>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {foods.slice(0, 3).map((food) => (
            <span key={food.id} className="rounded-full border-[1.5px] border-ink/25 px-2.5 py-0.5 text-xs font-medium">
              {food.name}
            </span>
          ))}
        </div>
        <span className="shrink-0 flex items-center gap-1 text-sm font-semibold">
          Menu
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </div>
  );
};

export default RestaurantCard;
