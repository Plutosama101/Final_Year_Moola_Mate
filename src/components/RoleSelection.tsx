
import React from 'react';
import { GraduationCap, Store, ArrowRight } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';

const roles = [
  {
    id: 'student' as const,
    title: "I'm a student",
    blurb: 'Find something to eat, top up your wallet, pay the vendor by scanning their code.',
    icon: GraduationCap,
    tint: 'bg-butter',
    tilt: '-rotate-1',
    demoName: 'Ada Okafor',
  },
  {
    id: 'vendor' as const,
    title: 'I run a kitchen',
    blurb: 'See orders as they come in, print receipts, and make QR codes for your counter.',
    icon: Store,
    tint: 'bg-lilac',
    tilt: 'rotate-1',
    demoName: "Mama T's Kitchen",
  },
];

const RoleSelection = () => {
  const { setShowAuthDialog, isDemo, loginAsDemo } = useUser();

  const handleRoleSelect = (selectedRole: 'student' | 'vendor') => {
    if (isDemo) {
      loginAsDemo(selectedRole);
    } else {
      setShowAuthDialog(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 pt-6 flex items-center justify-between max-w-5xl w-full mx-auto">
        <span className="font-display text-xl font-extrabold tracking-tight">
          snappy<span className="text-tomato">eats</span>
        </span>
        {isDemo && (
          <span className="rounded-full border-2 border-ink bg-butter px-3 py-1 text-xs font-bold uppercase tracking-wider">
            Demo build
          </span>
        )}
      </header>

      <main className="flex-1 flex items-center px-6 py-12">
        <div className="w-full max-w-5xl mx-auto grid gap-12 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div>
            <p className="eyebrow">Campus food, without the cash</p>
            <h1 className="mt-3 text-[2.75rem] sm:text-6xl leading-[0.95] font-extrabold">
              Lunch is <span className="highlight">sorted</span>.
              <br />
              Just scan and pay.
            </h1>
            <p className="mt-5 max-w-md text-lg text-ink/75 leading-relaxed">
              SnappyEats puts every campus kitchen in one place and swaps the change-hunting for a
              wallet and a QR code.
            </p>
          </div>

          <div className="space-y-5">
            <p className="eyebrow">Pick a side to try it out</p>
            {roles.map(({ id, title, blurb, icon: Icon, tint, tilt, demoName }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleRoleSelect(id)}
                className={`group w-full text-left rounded-2xl border-2 border-ink p-5 shadow-sticker-lg transition-transform duration-150 hover:rotate-0 hover:-translate-y-0.5 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 focus-visible:ring-offset-paper ${tint} ${tilt}`}
              >
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-12 h-12 rounded-full border-2 border-ink bg-paper flex items-center justify-center">
                    <Icon className="w-5 h-5" strokeWidth={2.25} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-extrabold leading-tight">{title}</h2>
                    <p className="mt-1 text-sm text-ink/75 leading-relaxed">{blurb}</p>
                    {isDemo && (
                      <p className="mt-2 text-xs text-ink/60">
                        You'll be signed in as <span className="font-semibold text-ink">{demoName}</span>
                      </p>
                    )}
                  </div>
                  <ArrowRight className="shrink-0 mt-1 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>

      {isDemo && (
        <footer className="px-6 pb-6 max-w-5xl w-full mx-auto text-sm text-ink/60">
          No sign-up needed. Accounts, balances and payments here are pretend and stay in this browser.
        </footer>
      )}
    </div>
  );
};

export default RoleSelection;
