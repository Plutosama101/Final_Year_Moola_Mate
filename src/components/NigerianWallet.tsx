import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Wallet, Receipt } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import PaystackPayment from './PaystackPayment';
import DownloadableReceipt from './DownloadableReceipt';
import { storage } from '@/utils/storage';

interface PaymentHistory {
  id: string;
  type: 'wallet_topup' | 'food_order';
  amount: number;
  reference: string;
  timestamp: number;
  customerEmail?: string;
}

interface NigerianWalletProps {
  balance: number;
  onBalanceChange: (newBalance: number) => void;
}

const NigerianWallet = ({ balance, onBalanceChange }: NigerianWalletProps) => {
  const { toast } = useToast();
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);

  useEffect(() => {
    // Load payment history from localStorage
    const savedHistory = storage.getItem('paymentHistory');
    if (savedHistory) {
      try {
        setPaymentHistory(JSON.parse(savedHistory));
      } catch {
        setPaymentHistory([]);
      }
    }
  }, [balance]); // re-read when the balance changes, so new purchases show up

  const savePaymentHistory = (history: PaymentHistory[]) => {
    setPaymentHistory(history);
    storage.setItem('paymentHistory', JSON.stringify(history));
  };

  const handleTopUp = (amount: number) => {
    const newBalance = balance + amount;
    onBalanceChange(newBalance);
    storage.setItem('nigerianWallet', newBalance.toString());
    toast({
      title: 'Wallet Topped Up',
      description: `₦${amount.toLocaleString()} added to your wallet`,
    });
  };

  const handlePaystackSuccess = (amount: number, reference: string) => {
    const newBalance = balance + amount;
    onBalanceChange(newBalance);
    storage.setItem('nigerianWallet', newBalance.toString());

    // Add to payment history
    const newPayment: PaymentHistory = {
      id: `payment_${Date.now()}`,
      type: 'wallet_topup',
      amount,
      reference,
      timestamp: Date.now(),
    };

    const updatedHistory = [newPayment, ...paymentHistory];
    savePaymentHistory(updatedHistory);

    toast({
      title: 'Payment Successful!',
      description: `₦${amount.toLocaleString()} added to your wallet via Paystack`,
    });
  };

  const formatNaira = (amount: number) => {
    return `₦${amount.toLocaleString()}`;
  };

  return (
    <div className="space-y-4">
      <Card className="relative overflow-hidden bg-butter shadow-sticker-lg">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <span className="eyebrow text-ink/70 flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5" />
              Your wallet
            </span>
            <span className="text-xs font-medium text-ink/60">NGN</span>
          </div>
          <p className="mt-2 font-display text-[2.75rem] leading-none font-extrabold tracking-tight">
            {formatNaira(balance)}
          </p>
          <p className="mt-1.5 text-sm text-ink/70">Enough for lunch. Top up whenever.</p>

          <div className="mt-4 flex gap-2">
            {[500, 1000].map((amount) => (
              <Button
                key={amount}
                variant="outline"
                size="sm"
                onClick={() => handleTopUp(amount)}
              >
                <Plus className="h-3.5 w-3.5" />
                {formatNaira(amount)}
              </Button>
            ))}
            <div className="flex-1">
              <PaystackPayment onPaymentSuccess={handlePaystackSuccess} />
            </div>
          </div>
        </CardContent>
        {/* Sticker-style coin, purely decorative */}
        <div aria-hidden className="absolute -right-5 -top-5 w-20 h-20 rounded-full border-2 border-ink bg-tomato flex items-center justify-center rotate-12">
          <span className="font-display text-3xl font-extrabold text-paper -translate-x-1 translate-y-1">₦</span>
        </div>
      </Card>

      {/* Payment History */}
      {paymentHistory.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Receipt className="w-4 h-4" />
              <h3 className="font-display font-bold">Recent activity</h3>
            </div>
            <div className="space-y-2">
              {paymentHistory.slice(0, 5).map((payment) => (
                <div key={payment.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <div>
                    <p className="text-sm font-medium">
                      {payment.type === 'wallet_topup' ? 'Card top-up' : 'Food'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(payment.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold tabular-nums ${payment.type === 'wallet_topup' ? 'text-[hsl(var(--success))]' : 'text-ink'}`}>
                      {payment.type === 'wallet_topup' ? '+' : '−'}₦{payment.amount.toLocaleString()}
                    </span>
                    <DownloadableReceipt 
                      receipt={{
                        id: payment.id,
                        type: payment.type,
                        amount: payment.amount,
                        reference: payment.reference,
                        timestamp: payment.timestamp,
                        customerEmail: payment.customerEmail,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default NigerianWallet;
