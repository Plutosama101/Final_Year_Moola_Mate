
import React, { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import NigerianWallet from '@/components/NigerianWallet';
import QRScanner from '@/components/QRScanner';
import NigerianQRPayment from '@/components/NigerianQRPayment';
import FoodThumb from '@/components/FoodThumb';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAllNigerianFoods } from '@/data/nigerianFood';

const StudentDashboard = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [walletBalance, setWalletBalance] = useState(() => {
    const saved = localStorage.getItem('nigerianWallet');
    return saved ? parseInt(saved) : 5000;
  });

  const allFoods = getAllNigerianFoods();

  // Only offer filters that actually have dishes behind them.
  const categories = useMemo(
    () => ['all', ...Array.from(new Set(allFoods.map((f) => f.category)))],
    [allFoods],
  );

  const query = searchQuery.trim().toLowerCase();
  const filteredFoods = allFoods.filter((food) => {
    const matchesSearch =
      !query ||
      food.name.toLowerCase().includes(query) ||
      food.restaurant.toLowerCase().includes(query);
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handlePaymentComplete = (amount: number) => {
    const newBalance = walletBalance - amount;
    setWalletBalance(newBalance);
    localStorage.setItem('nigerianWallet', newBalance.toString());
  };

  return (
    <div className="pb-24">
      <section className="px-4 pt-5 space-y-3">
        <NigerianWallet balance={walletBalance} onBalanceChange={setWalletBalance} />
        <QRScanner walletBalance={walletBalance} onPaymentComplete={handlePaymentComplete} />
      </section>

      <section className="px-4 pt-8">
        <h2 className="text-[1.75rem] leading-[1.05] font-extrabold">
          What's <span className="highlight">cooking</span> today
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {allFoods.length} dishes from campus kitchens. Pay straight from your wallet.
        </p>

        <div className="relative mt-4">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/50 w-4 h-4" />
          <Input
            placeholder="Jollof, suya, a vendor's name…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                'shrink-0 rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-semibold transition-colors',
                selectedCategory === category ? 'bg-ink text-paper' : 'bg-card hover:bg-butter/60',
              )}
            >
              {category === 'all' ? 'Everything' : category}
            </button>
          ))}
        </div>
      </section>

      <section className="px-4 pt-5">
        {filteredFoods.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-ink/40 px-6 py-10 text-center">
            <p className="font-display text-lg font-bold">Nothing matches that.</p>
            <p className="mt-1 text-sm text-muted-foreground">Try another dish, or clear the search.</p>
          </div>
        ) : (
          <ul className="divide-y-2 divide-ink/10 rounded-2xl border-2 border-ink bg-card">
            {filteredFoods.map((food) => (
              <li key={food.id} className="flex items-center gap-3 p-3.5">
                <FoodThumb name={food.name} category={food.category} />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display font-bold leading-tight">{food.name}</h3>
                  <p className="truncate text-sm text-muted-foreground">{food.restaurant}</p>
                </div>
                <NigerianQRPayment
                  food={food}
                  walletBalance={walletBalance}
                  onBalanceChange={setWalletBalance}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default StudentDashboard;
