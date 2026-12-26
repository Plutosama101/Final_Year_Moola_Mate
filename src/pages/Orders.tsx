
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clock, CheckCircle, Package, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { storage } from '@/utils/storage';

interface Order {
  id: string;
  restaurantName: string;
  items: string[];
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered';
  estimatedTime: number;
  timestamp: number;
}

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Load orders from storage
    const savedOrders = storage.getItem('userOrders');
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch {
        setOrders([]);
      }
    }
  }, []);

  const activeOrders = orders.filter(order => 
    ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status)
  );
  
  const pastOrders = orders.filter(order => order.status === 'delivered');

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-ink" />;
      case 'confirmed': return <CheckCircle className="w-4 h-4 text-ink" />;
      case 'preparing': return <Package className="w-4 h-4 text-ink" />;
      case 'ready': return <CheckCircle className="w-4 h-4 text-ink" />;
      case 'delivered': return <Truck className="w-4 h-4 text-muted-foreground" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-tomato text-white';
      case 'confirmed': return 'bg-sky text-ink';
      case 'preparing': return 'bg-butter text-ink';
      case 'ready': return 'bg-mint text-ink';
      case 'delivered': return 'bg-card text-ink/70';
      default: return 'bg-card text-ink';
    }
  };

  const OrderCard = ({ order }: { order: Order }) => (
    <div className="bg-card rounded-2xl border-2 border-ink p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-display text-lg font-bold leading-tight">{order.restaurantName}</h3>
          <p className="text-sm text-muted-foreground">Order #{order.id.slice(-6)}</p>
        </div>
        <Badge className={getStatusColor(order.status)}>
          {getStatusIcon(order.status)}
          <span className="ml-1 capitalize">{order.status}</span>
        </Badge>
      </div>
      
      <div className="space-y-1 mb-3">
        {order.items.map((item, index) => (
          <p key={index} className="text-sm text-ink/80">• {item}</p>
        ))}
      </div>
      
      <div className="flex items-center justify-between pt-3 border-t-2 border-ink/10">
        <div className="text-sm text-muted-foreground">
          {new Date(order.timestamp).toLocaleDateString()}
        </div>
        <div className="font-semibold text-ink">
          ₦{order.total.toLocaleString()}
        </div>
      </div>
      
      {order.status !== 'delivered' && (
        <div className="mt-3 pt-3 border-t-2 border-ink/10">
          <div className="flex items-center space-x-2 text-sm font-semibold text-ink">
            <Clock className="w-4 h-4" />
            <span>Estimated: {order.estimatedTime} mins</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="pb-24">
      <div className="px-4 pt-6">
        <h1 className="text-[1.75rem] leading-[1.05] font-extrabold">
          Your <span className="highlight">orders</span>
        </h1>
        <p className="mt-1 mb-5 text-sm text-muted-foreground">Anything you pay for from your wallet lands here.</p>
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-5">
            <TabsTrigger value="active">
              Active ({activeOrders.length})
            </TabsTrigger>
            <TabsTrigger value="past">
              Past
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="active" className="space-y-4">
            {activeOrders.length > 0 ? (
              <>
                <div className="space-y-4">
                  {activeOrders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-10 px-6 rounded-2xl border-2 border-dashed border-ink/40">
                <h3 className="font-display text-lg font-bold mb-1">Nothing cooking yet</h3>
                <p className="text-ink/80 mb-4">Pay for a dish from the home screen and it will show up here.</p>
                <Button onClick={() => navigate('/')}>
                  Find something to eat
                </Button>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="past" className="space-y-4">
            {pastOrders.length > 0 ? (
              pastOrders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))
            ) : (
              <div className="text-center py-10 px-6 rounded-2xl border-2 border-dashed border-ink/40">
                <h3 className="font-display text-lg font-bold mb-1">No past orders</h3>
                <p className="text-ink/80">Finished orders end up here.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Orders;
