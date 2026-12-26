import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import FoodThumb from '@/components/FoodThumb';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Star, Clock, MapPin } from 'lucide-react';
import { nigerianRestaurants, NigerianRestaurant } from '@/data/nigerianFood';
import NigerianQRPayment from '@/components/NigerianQRPayment';
import { storage } from '@/utils/storage';

const RestaurantDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<NigerianRestaurant | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  useEffect(() => {
    if (id) {
      const foundRestaurant = nigerianRestaurants.find(r => r.id === id);
      setRestaurant(foundRestaurant || null);
    }

    // Load wallet balance
    const savedBalance = storage.getItem('nigerianWallet');
    if (savedBalance) {
      try {
        setWalletBalance(parseInt(savedBalance));
      } catch {
        setWalletBalance(5000);
      }
    } else {
      setWalletBalance(5000);
    }
  }, [id]);

  if (!restaurant) {
    return (
      <div className="px-4 py-6">
        <div className="text-center">
          <p className="text-muted-foreground">Restaurant not found</p>
          <Button onClick={() => navigate('/')} className="mt-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const categories = [...new Set(restaurant.foods.map(food => food.category))];
  const filteredFoods = selectedCategory 
    ? restaurant.foods.filter(food => food.category === selectedCategory)
    : restaurant.foods;

  return (
    <div className="px-4 pt-4 pb-24">
      <button
        type="button"
        onClick={() => navigate('/search')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/70 hover:text-ink"
      >
        <ArrowLeft className="w-4 h-4" />
        All kitchens
      </button>

      <div className="mt-4 rounded-2xl border-2 border-ink bg-butter p-5 shadow-sticker-lg">
        <p className="eyebrow text-ink/70">{restaurant.cuisine}</p>
        <h1 className="mt-1 text-[2rem] leading-none font-extrabold">{restaurant.name}</h1>
        <p className="mt-2 text-sm text-ink/80">{restaurant.specialty}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink bg-paper px-2.5 py-1">
            <Star className="w-3.5 h-3.5 fill-ink" />
            {restaurant.rating.toFixed(1)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink bg-paper px-2.5 py-1">
            <Clock className="w-3.5 h-3.5" />
            {restaurant.deliveryTime}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink bg-paper px-2.5 py-1">
            <MapPin className="w-3.5 h-3.5" />
            On campus
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-baseline justify-between">
        <h2 className="text-lg font-extrabold">{selectedCategory || 'The menu'}</h2>
        <span className="text-sm text-muted-foreground tabular-nums">Wallet ₦{walletBalance.toLocaleString()}</span>
      </div>

      {categories.length > 1 && (
        <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
          {['', ...categories].map((category) => (
            <button
              key={category || 'all'}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                'shrink-0 rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-semibold transition-colors',
                selectedCategory === category ? 'bg-ink text-paper' : 'bg-card hover:bg-butter/60',
              )}
            >
              {category || 'Everything'}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-3 divide-y-2 divide-ink/10 rounded-2xl border-2 border-ink bg-card">
        {filteredFoods.map((food) => (
          <li key={food.id} className="flex gap-3 p-4">
            <FoodThumb name={food.name} category={food.category} />
            <div className="min-w-0 flex-1">
              <h3 className="font-display font-bold leading-tight">{food.name}</h3>
              <p className="mt-0.5 text-sm text-muted-foreground leading-snug">{food.description}</p>
              <div className="mt-2.5">
                <NigerianQRPayment
                  food={food}
                  walletBalance={walletBalance}
                  onBalanceChange={setWalletBalance}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RestaurantDetail;
