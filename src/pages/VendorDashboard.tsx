import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';
import PrintableReceipt from '@/components/PrintableReceipt';
import QRCodeGenerator from '@/pages/QRCodeGenerator';
import { cn } from '@/lib/utils';

interface Order {
  id: string;
  customerName: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered';
  timestamp: number;
}

const minutesAgo = (m: number) => Date.now() - m * 60_000;

const sampleOrders: Order[] = [
  {
    id: 'ORD-1042',
    customerName: 'Tunde Adeyemi',
    items: [
      { id: '1', name: 'Jollof Rice + Chicken', price: 800, quantity: 2 },
      { id: '2', name: 'Chapman', price: 400, quantity: 1 },
    ],
    total: 2000,
    status: 'pending',
    timestamp: minutesAgo(3),
  },
  {
    id: 'ORD-1041',
    customerName: 'Chiamaka Obi',
    items: [{ id: '3', name: 'Pounded Yam + Egusi', price: 1000, quantity: 1 }],
    total: 1000,
    status: 'preparing',
    timestamp: minutesAgo(11),
  },
  {
    id: 'ORD-1040',
    customerName: 'Ibrahim Musa',
    items: [
      { id: '4', name: 'Beef Suya', price: 700, quantity: 1 },
      { id: '5', name: 'Fried Plantain', price: 300, quantity: 2 },
    ],
    total: 1300,
    status: 'ready',
    timestamp: minutesAgo(18),
  },
  {
    id: 'ORD-1039',
    customerName: 'Funke Bello',
    items: [{ id: '1', name: 'Jollof Rice + Chicken', price: 800, quantity: 1 }],
    total: 800,
    status: 'delivered',
    timestamp: minutesAgo(42),
  },
  {
    id: 'ORD-1038',
    customerName: 'David Okon',
    items: [
      { id: '6', name: 'Moi Moi', price: 350, quantity: 2 },
      { id: '1', name: 'Jollof Rice + Chicken', price: 800, quantity: 1 },
    ],
    total: 1500,
    status: 'delivered',
    timestamp: minutesAgo(65),
  },
];

const statusStyle: Record<Order['status'], { label: string; className: string }> = {
  pending: { label: 'New', className: 'bg-tomato text-white' },
  confirmed: { label: 'Confirmed', className: 'bg-sky' },
  preparing: { label: 'Cooking', className: 'bg-butter' },
  ready: { label: 'Ready', className: 'bg-mint' },
  delivered: { label: 'Collected', className: 'bg-card text-ink/60' },
};

const nextStep: Partial<Record<Order['status'], { to: Order['status']; label: string }>> = {
  pending: { to: 'confirmed', label: 'Accept' },
  confirmed: { to: 'preparing', label: 'Start cooking' },
  preparing: { to: 'ready', label: 'Mark ready' },
  ready: { to: 'delivered', label: 'Collected' },
};

const naira = (n: number) => `₦${n.toLocaleString()}`;

const timeAgo = (ts: number) => {
  const m = Math.round((Date.now() - ts) / 60_000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  return `${Math.floor(m / 60)} hr ago`;
};

const StatusPill = ({ status }: { status: Order['status'] }) => (
  <span className={cn('rounded-full border-[1.5px] border-ink px-2.5 py-0.5 text-xs font-bold', statusStyle[status].className)}>
    {statusStyle[status].label}
  </span>
);

const VendorDashboard = () => {
  const { user, logout, isDemo } = useUser();
  const [orders, setOrders] = useState<Order[]>(sampleOrders);
  const [activeTab, setActiveTab] = useState('overview');

  const vendorName = user?.user_metadata?.name || 'Your kitchen';

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)));
  };

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const openOrders = orders.filter((o) => o.status !== 'delivered');
  const newOrders = orders.filter((o) => o.status === 'pending').length;

  // Best sellers, worked out from the orders above.
  const itemTotals = Object.values(
    orders.flatMap((o) => o.items).reduce<Record<string, { name: string; qty: number; revenue: number }>>((acc, item) => {
      acc[item.name] ??= { name: item.name, qty: 0, revenue: 0 };
      acc[item.name].qty += item.quantity;
      acc[item.name].revenue += item.price * item.quantity;
      return acc;
    }, {}),
  ).sort((a, b) => b.revenue - a.revenue);
  const topRevenue = itemTotals[0]?.revenue || 1;

  const vendorInfo = {
    name: vendorName,
    id: user?.id || 'vendor_001',
    address: 'University Campus',
  };

  const OrderRow = ({ order, detailed = false }: { order: Order; detailed?: boolean }) => {
    const step = nextStep[order.status];
    return (
      <li className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display font-bold leading-tight">{order.customerName}</p>
            <p className="text-xs text-muted-foreground">
              {order.id} · {timeAgo(order.timestamp)}
            </p>
          </div>
          <StatusPill status={order.status} />
        </div>

        {detailed && (
          <ul className="mt-3 space-y-1 text-sm">
            {order.items.map((item) => (
              <li key={item.id + item.name} className="flex justify-between">
                <span>
                  <span className="font-semibold">{item.quantity}×</span> {item.name}
                </span>
                <span className="tabular-nums">{naira(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="font-display text-lg font-extrabold tabular-nums">{naira(order.total)}</p>
          <div className="flex items-center gap-2">
            <PrintableReceipt
              receiptId={order.id}
              customerName={order.customerName}
              items={order.items}
              total={order.total}
              timestamp={order.timestamp}
              vendorName={vendorName}
            />
            {step && (
              <Button size="sm" variant={order.status === 'pending' ? 'accent' : 'default'} onClick={() => updateOrderStatus(order.id, step.to)}>
                {step.label}
              </Button>
            )}
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className="min-h-screen">
      <header className="border-b-2 border-ink bg-paper/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 w-10 h-10 rounded-full border-2 border-ink bg-lilac font-display font-extrabold flex items-center justify-center">
              {vendorName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="eyebrow flex items-center gap-1.5">
                Vendor
                {isDemo && <span className="rounded-full border-[1.5px] border-ink bg-butter px-1.5 py-px text-[10px] text-ink">Demo</span>}
              </p>
              <h1 className="truncate text-lg font-extrabold leading-tight">{vendorName}</h1>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Today</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="qr-generator">QR</TabsTrigger>
            <TabsTrigger value="analytics">Sales</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            <h2 className="text-[1.75rem] leading-[1.05] font-extrabold">
              {newOrders > 0 ? (
                <>
                  <span className="highlight">{newOrders} new</span> {newOrders === 1 ? 'order' : 'orders'} waiting
                </>
              ) : (
                <>All caught up. Nice.</>
              )}
            </h2>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Taken today', value: naira(totalRevenue), tint: 'bg-butter' },
                { label: 'Still open', value: openOrders.length, tint: 'bg-sky' },
                { label: 'Orders', value: orders.length, tint: 'bg-mint' },
              ].map(({ label, value, tint }) => (
                <div key={label} className={cn('rounded-2xl border-2 border-ink p-3 sm:p-4', tint)}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/70">{label}</p>
                  <p className="mt-1 font-display text-xl sm:text-2xl font-extrabold tabular-nums">{value}</p>
                </div>
              ))}
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <h3 className="text-lg font-extrabold">On the counter</h3>
                <button type="button" className="text-sm font-semibold underline underline-offset-4 decoration-2" onClick={() => setActiveTab('orders')}>
                  See all
                </button>
              </div>
              {openOrders.length === 0 ? (
                <p className="rounded-2xl border-2 border-dashed border-ink/40 p-6 text-center text-sm text-muted-foreground">
                  Nothing open right now.
                </p>
              ) : (
                <ul className="divide-y-2 divide-ink/10 rounded-2xl border-2 border-ink bg-card">
                  {openOrders.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </ul>
              )}
            </div>
          </TabsContent>

          <TabsContent value="orders" className="mt-6">
            <ul className="divide-y-2 divide-ink/10 rounded-2xl border-2 border-ink bg-card">
              {orders.map((order) => (
                <OrderRow key={order.id} order={order} detailed />
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="qr-generator" className="mt-6">
            <QRCodeGenerator vendorInfo={vendorInfo} />
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>What's selling</CardTitle>
                <p className="text-sm text-muted-foreground">By takings, across today's {orders.length} orders.</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {itemTotals.map((item) => (
                    <li key={item.name}>
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold">{item.name}</span>
                        <span className="tabular-nums text-muted-foreground">
                          {item.qty} sold · <span className="font-semibold text-ink">{naira(item.revenue)}</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-3 rounded-full border-[1.5px] border-ink bg-paper overflow-hidden">
                        <div className="h-full bg-tomato" style={{ width: `${(item.revenue / topRevenue) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default VendorDashboard;
