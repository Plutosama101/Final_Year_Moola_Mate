
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { NigerianFood } from '@/data/nigerianFood';
import { storage } from '@/utils/storage';
import { recordFoodPurchase } from '@/utils/orders';

interface NigerianQRPaymentProps {
  food: NigerianFood;
  walletBalance: number;
  onBalanceChange: (newBalance: number) => void;
}

const NigerianQRPayment = ({ food, walletBalance, onBalanceChange }: NigerianQRPaymentProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleWalletPayment = () => {
    if (walletBalance >= food.price) {
      const newBalance = walletBalance - food.price;
      onBalanceChange(newBalance);
      storage.setItem('nigerianWallet', newBalance.toString());
      recordFoodPurchase(food);

      toast({
        title: 'Payment Successful!',
        description: `₦${food.price.toLocaleString()} paid for ${food.name}`,
      });
      setIsOpen(false);
    } else {
      toast({
        title: 'Insufficient Balance',
        description: `You need ₦${(food.price - walletBalance).toLocaleString()} more to complete this purchase`,
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm"
          className="h-8 px-3 text-xs"
        >
          <QrCode className="h-4 w-4 mr-1" />
          Pay ₦{food.price.toLocaleString()}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Pay for {food.name}</DialogTitle>
        </DialogHeader>
        <div className="text-center space-y-4">
          <div className="p-4 bg-butter/50 border-2 border-ink rounded-xl">
            <h3 className="font-semibold">{food.name}</h3>
            <p className="text-sm text-muted-foreground">{food.restaurant}</p>
            <p className="font-display text-2xl font-extrabold">₦{food.price.toLocaleString()}</p>
          </div>
          
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground mb-4">
              Use QR Scanner to scan vendor's payment code or pay directly from wallet
            </p>
            
            <Button 
              onClick={handleWalletPayment}
              className="w-full"
              disabled={walletBalance < food.price}
            >
              Pay from Wallet (₦{walletBalance.toLocaleString()})
            </Button>
            
            {walletBalance < food.price && (
              <p className="text-sm text-destructive">
                Insufficient balance. Need ₦{(food.price - walletBalance).toLocaleString()} more.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NigerianQRPayment;
