
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Search as SearchIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import RestaurantCard from '@/components/RestaurantCard';
import { nigerianRestaurants, nigerianFoodCategories } from '@/data/nigerianFood';
import { storage } from '@/utils/storage';
import { useToast } from '@/hooks/use-toast';

const Search = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Load favorites and cart from storage
    const savedFavorites = storage.getItem('favoriteRestaurants');
    if (savedFavorites) {
      try {
        setFavoriteIds(JSON.parse(savedFavorites));
      } catch {
        setFavoriteIds([]);
      }
    }

    const savedCart = storage.getItem('cartItems');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch {
        setCartItems([]);
      }
    }
  }, []);

  const handleAddToCart = (restaurantId: string, foodId: string, name: string, price: number) => {
    const restaurant = nigerianRestaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;

    const existingItem = cartItems.find(item => item.id === foodId);
    let updatedItems;
    
    if (existingItem) {
      updatedItems = cartItems.map(item =>
        item.id === foodId ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      const newItem = {
        id: foodId,
        name,
        price,
        quantity: 1,
        restaurant: restaurant.name
      };
      updatedItems = [...cartItems, newItem];
    }
    
    setCartItems(updatedItems);
    storage.setItem('cartItems', JSON.stringify(updatedItems));
    
    toast({
      title: "Added to Cart",
      description: `${name} added to your cart`,
    });
  };

  const handleToggleFavorite = (restaurantId: string) => {
    const isFavorite = favoriteIds.includes(restaurantId);
    const updatedFavorites = isFavorite
      ? favoriteIds.filter(id => id !== restaurantId)
      : [...favoriteIds, restaurantId];
    
    setFavoriteIds(updatedFavorites);
    storage.setItem('favoriteRestaurants', JSON.stringify(updatedFavorites));
    
    toast({
      title: isFavorite ? "Removed from Favorites" : "Added to Favorites",
      description: `Restaurant ${isFavorite ? 'removed from' : 'added to'} your favorites`,
    });
  };

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategory(selectedCategory === categoryName ? '' : categoryName);
  };

  const filteredRestaurants = nigerianRestaurants.filter(restaurant => {
    const matchesSearch = searchQuery === '' || 
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.foods.some(food => food.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === '' ||
      restaurant.foods.some(food => food.category === selectedCategory);

    return matchesSearch && matchesCategory;
  });

  // Only offer categories that at least one kitchen actually serves.
  const availableCategories = nigerianFoodCategories.filter((category) =>
    nigerianRestaurants.some((r) => r.foods.some((f) => f.category === category.name)),
  );

  return (
    <div className="pb-24">
      <div className="px-4 pt-6">
        <h1 className="text-[1.75rem] leading-[1.05] font-extrabold">
          Every kitchen on <span className="highlight">campus</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Search by dish or vendor, or narrow it down below.</p>

        <div className="relative mt-4">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/50" />
          <Input
            placeholder="Search restaurants, dishes…"
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
          {availableCategories.map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => handleCategoryClick(category.name)}
              className={cn(
                'shrink-0 rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-semibold transition-colors',
                selectedCategory === category.name ? 'bg-ink text-paper' : 'bg-card hover:bg-butter/60',
              )}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-6">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-extrabold">
            {searchQuery ? `Results for “${searchQuery}”` : selectedCategory || 'All kitchens'}
          </h2>
          <span className="text-sm text-muted-foreground">{filteredRestaurants.length} found</span>
        </div>

        {isLoading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Searching…</p>
        ) : filteredRestaurants.length > 0 ? (
          <div className="space-y-3">
            {filteredRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                {...restaurant}
                onAddToCart={handleAddToCart}
                onToggleFavorite={() => handleToggleFavorite(restaurant.id)}
                isFavorite={favoriteIds.includes(restaurant.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-ink/40 px-6 py-10 text-center">
            <p className="font-display text-lg font-bold">Nobody's cooking that.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {searchQuery ? `No kitchens match “${searchQuery}”.` : 'No kitchens match this filter.'}
            </p>
            {(searchQuery || selectedCategory) && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                }}
              >
                Clear search
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
