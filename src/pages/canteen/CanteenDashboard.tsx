import React, { useState, useEffect } from 'react';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  IndianRupee,
  Sparkles,
  Flame,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type { CanteenOrder } from '../../types';

export const CanteenDashboard: React.FC = () => {
  const { user, institution } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';

  const [orders, setOrders] = useState<CanteenOrder[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const update = () => setOrders(campusStore.getCanteenOrders(instId));
    update();
    const unsub = campusStore.subscribe(update);
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, [instId]);

  const placedOrders = orders.filter((o) => o.status === 'PLACED');
  const preparingOrders = orders.filter((o) => o.status === 'PREPARING');
  const readyOrders = orders.filter((o) => o.status === 'READY');
  const todayRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((acc, o) => acc + o.total_amount, 0);

  const elapsedLabel = (iso: string) => {
    const diffMins = Math.max(1, Math.floor((nowMs - Date.parse(iso)) / 60000));
    return Number.isNaN(diffMins) ? 'Just now' : `${diffMins}m ago`;
  };

  const renderOrderCard = (
    order: CanteenOrder,
    actionLabel: string,
    nextStatus: CanteenOrder['status'],
    variant: 'teal' | 'primary' | 'outline' = 'teal'
  ) => (
    <div
      key={order.id}
      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-mono text-sm font-black">
          {order.token_number}
        </span>
        <span className="text-[11px] text-muted flex items-center gap-1">
          <Clock className="w-3 h-3" /> {elapsedLabel(order.created_at)}
        </span>
      </div>

      <div className="text-xs">
        <p className="font-bold text-foreground">
          {order.customer_name} • <span className="text-emerald-500 font-mono">₹{order.total_amount} PAID</span>
        </p>
        <ul className="mt-1.5 space-y-0.5 text-slate-700 dark:text-slate-300">
          {order.items.map((it) => (
            <li key={it.id} className="font-medium">
              • {it.quantity}x {it.item_name}
            </li>
          ))}
        </ul>
        {order.special_instructions && (
          <p className="mt-1.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
            Note: {order.special_instructions}
          </p>
        )}
      </div>

      <Button
        size="sm"
        variant={variant}
        className="w-full"
        onClick={() => campusStore.updateCanteenOrderStatus(order.id, nextStatus)}
      >
        {actionLabel}
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <ChefHat className="w-3.5 h-3.5" /> Live Kitchen Display System (KDS)
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Canteen Order Queue & Token Verification
          </h1>
          <p className="text-xs text-slate-200">
            Operator: <span className="font-semibold text-white">{user?.full_name || 'Vikramjeet Singh'}</span> • Real-time Token Dispatch
          </p>
        </div>
      </CollegeBackground>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted font-medium">Pending Orders</span>
              <div className="text-2xl font-extrabold text-amber-500 mt-1">{placedOrders.length}</div>
            </div>
            <UtensilsCrossed className="w-6 h-6 text-amber-500" />
          </CardContent>
        </Card>
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted font-medium">Preparing Now</span>
              <div className="text-2xl font-extrabold text-blue-500 mt-1">{preparingOrders.length}</div>
            </div>
            <Flame className="w-6 h-6 text-blue-500" />
          </CardContent>
        </Card>
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted font-medium">Ready for Pickup</span>
              <div className="text-2xl font-extrabold text-emerald-500 mt-1">{readyOrders.length}</div>
            </div>
            <Sparkles className="w-6 h-6 text-emerald-500" />
          </CardContent>
        </Card>
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted font-medium">Today's Revenue</span>
              <div className="text-2xl font-extrabold text-cyan-500 mt-1 flex items-center">
                <IndianRupee className="w-5 h-5" />
                {todayRevenue.toLocaleString()}
              </div>
            </div>
            <CheckCircle2 className="w-6 h-6 text-cyan-500" />
          </CardContent>
        </Card>
      </div>

      {/* 3-Column KDS Kanban Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardHeader className="pb-2 border-b border-slate-200 dark:border-white/10">
            <CardTitle className="text-sm font-bold text-amber-500">
              1. New Orders ({placedOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            {placedOrders.length === 0 ? (
              <p className="text-xs text-muted text-center py-6">No new orders in queue.</p>
            ) : (
              placedOrders.map((o) => renderOrderCard(o, 'Accept & Cook', 'PREPARING', 'teal'))
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardHeader className="pb-2 border-b border-slate-200 dark:border-white/10">
            <CardTitle className="text-sm font-bold text-blue-500">
              2. Preparing ({preparingOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            {preparingOrders.length === 0 ? (
              <p className="text-xs text-muted text-center py-6">Kitchen idle.</p>
            ) : (
              preparingOrders.map((o) => renderOrderCard(o, 'Mark Ready', 'READY', 'primary'))
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardHeader className="pb-2 border-b border-slate-200 dark:border-white/10">
            <CardTitle className="text-sm font-bold text-emerald-500">
              3. Ready for Pickup ({readyOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            {readyOrders.length === 0 ? (
              <p className="text-xs text-muted text-center py-6">No orders awaiting pickup.</p>
            ) : (
              readyOrders.map((o) =>
                renderOrderCard(o, 'Verify Token & Complete', 'COMPLETED', 'outline')
              )
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
