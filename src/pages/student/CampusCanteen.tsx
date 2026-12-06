import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  UtensilsCrossed,
  ShoppingCart,
  Search,
  Clock,
  Plus,
  Minus,
  CheckCircle2,
  ChefHat,
  Sparkles,
  Wallet,
  Smartphone,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type { CanteenCategory, CanteenItem, CanteenOrder } from '../../types';

const CATEGORIES: Array<'All' | CanteenCategory> = ['All', 'Snacks', 'Beverages', 'Meals', 'Combos'];

export const CampusCanteen: React.FC = () => {
  const { user, institution } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';

  const [items, setItems] = useState<CanteenItem[]>([]);
  const [orders, setOrders] = useState<CanteenOrder[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<'All' | CanteenCategory>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');

  // Cart State
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [payMode, setPayMode] = useState<'UPI' | 'WALLET'>('UPI');
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    const update = () => {
      setItems(campusStore.getCanteenItems(instId));
      setOrders(campusStore.getCanteenOrders(instId, user?.id));
    };
    update();
    return campusStore.subscribe(update);
  }, [instId, user?.id]);

  const activeOrder = orders.find(
    (o) => o.status === 'PLACED' || o.status === 'PREPARING' || o.status === 'READY'
  );

  const filteredItems = items.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (vegOnly && !item.is_veg) return false;
    if (search.trim() && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const cartEntries = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = items.find((i) => i.id === id);
      return item ? { item, qty } : null;
    })
    .filter((x): x is { item: CanteenItem; qty: number } => Boolean(x));

  const cartCount = cartEntries.reduce((acc, e) => acc + e.qty, 0);
  const cartTotal = cartEntries.reduce((acc, e) => acc + e.item.price * e.qty, 0);

  const updateQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[itemId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const handleCheckout = async () => {
    if (!user || cartEntries.length === 0) return;
    setIsCheckingOut(true);
    await new Promise((r) => setTimeout(r, 500));
    campusStore.placeCanteenOrder(
      user.id,
      instId,
      cartEntries.map((e) => ({ itemId: e.item.id, quantity: e.qty })),
      instructions,
      user.full_name
    );
    setCart({});
    setInstructions('');
    setCartOpen(false);
    setIsCheckingOut(false);
    try {
      confetti({ particleCount: 65, spread: 65, origin: { y: 0.65 } });
    } catch {
      // safe fallback
    }
  };

  const stepperSteps: Array<{ key: CanteenOrder['status']; label: string }> = [
    { key: 'PLACED', label: 'Order Placed' },
    { key: 'PREPARING', label: 'Preparing' },
    { key: 'READY', label: 'Ready for Pickup' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <UtensilsCrossed className="w-3.5 h-3.5" /> Smart Campus Canteen
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Order Fresh & Track Live Pickup Token
          </h1>
          <p className="text-xs text-slate-200">
            Zero-queue digital ordering with instant UPI / Campus Wallet checkout & live kitchen token tracking.
          </p>
        </div>

        <Button
          size="md"
          variant="teal"
          onClick={() => setCartOpen(true)}
          leftIcon={<ShoppingCart className="w-4 h-4" />}
        >
          Cart ({cartCount}) • ₹{cartTotal}
        </Button>
      </CollegeBackground>

      {/* Active Order & Live Pickup Token Card */}
      {activeOrder && (
        <Card className="border-2 border-cyan-500/40 bg-slate-900/95 text-white shadow-xl">
          <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="px-4 py-3 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-center shadow-lg">
                <span className="text-[10px] uppercase tracking-wider font-bold text-white/85 block">
                  Pickup Token
                </span>
                <span className="text-2xl font-black font-mono tracking-wider text-white">
                  {activeOrder.token_number}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">
                    {activeOrder.items.map((i) => `${i.quantity}x ${i.item_name}`).join(', ')}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Paid ₹{activeOrder.total_amount} •{' '}
                  {activeOrder.special_instructions
                    ? `Note: "${activeOrder.special_instructions}"`
                    : 'Standard preparation'}
                </p>
              </div>
            </div>

            {/* Live Status Stepper */}
            <div className="flex items-center gap-2 sm:gap-4">
              {stepperSteps.map((step, idx) => {
                const currentIdx = stepperSteps.findIndex((s) => s.key === activeOrder.status);
                const done = idx <= currentIdx;
                return (
                  <div key={step.key} className="flex items-center gap-2">
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                        done
                          ? step.key === 'READY' && activeOrder.status === 'READY'
                            ? 'bg-emerald-500 text-white border-emerald-400 animate-pulse'
                            : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {step.key === 'PREPARING' ? (
                        <ChefHat className="w-3.5 h-3.5" />
                      ) : step.key === 'READY' ? (
                        <Sparkles className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>{step.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'bg-teal-brand text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
            />
            <span className="text-emerald-600 dark:text-emerald-400">Veg Only</span>
          </label>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search samosa, chai, kulcha..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const qty = cart[item.id] || 0;
          return (
            <Card
              key={item.id}
              className={`overflow-hidden border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90 flex flex-col justify-between ${
                !item.is_available ? 'opacity-65' : ''
              }`}
            >
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-36 object-cover"
                />
              ) : (
                <div className="w-full h-36 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                  <UtensilsCrossed className="w-10 h-10 text-cyan-400/60" />
                </div>
              )}

              <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border ${
                        item.is_veg
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.is_veg ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      {item.is_veg ? 'VEG' : 'NON-VEG'}
                    </span>
                    <span className="text-[11px] text-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" /> ~{item.prep_time_mins} mins
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-foreground">{item.name}</h3>
                  <span className="text-[11px] text-muted">{item.category}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10">
                  <span className="text-base font-extrabold text-cyan-600 dark:text-cyan-400 font-mono">
                    ₹{item.price}
                  </span>

                  {!item.is_available ? (
                    <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 text-xs font-bold">
                      Sold Out
                    </span>
                  ) : qty === 0 ? (
                    <Button
                      size="sm"
                      variant="teal"
                      onClick={() => updateQty(item.id, 1)}
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add
                    </Button>
                  ) : (
                    <div className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-lg px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-extrabold font-mono w-4 text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                        aria-label={`Increase ${item.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Slide-Over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setCartOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-white/15 flex flex-col text-slate-900 dark:text-white">
              <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-teal-brand" /> Your Canteen Cart ({cartCount})
                </h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {cartEntries.length === 0 ? (
                  <p className="text-xs text-muted text-center py-12">
                    Your cart is empty. Add items from the canteen menu!
                  </p>
                ) : (
                  <>
                    {cartEntries.map(({ item, qty }) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-muted">₹{item.price} x {qty} = ₹{item.price * qty}</p>
                        </div>
                        <div className="inline-flex items-center gap-2">
                          <button type="button" onClick={() => updateQty(item.id, -1)} className="p-1 rounded border border-slate-300 dark:border-slate-600">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono font-bold">{qty}</span>
                          <button type="button" onClick={() => updateQty(item.id, 1)} className="p-1 rounded border border-slate-300 dark:border-slate-600">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="space-y-1.5 pt-2">
                      <label className="text-xs font-bold block">Special Cooking Instructions</label>
                      <textarea
                        rows={2}
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="e.g. Less spicy, extra chutney, no ice..."
                        className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPayMode('UPI')}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                          payMode === 'UPI' ? 'border-teal-brand bg-teal-500/15 text-teal-500' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" /> Instant UPI
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayMode('WALLET')}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                          payMode === 'WALLET' ? 'border-teal-brand bg-teal-500/15 text-teal-500' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        <Wallet className="w-3.5 h-3.5" /> Campus Wallet
                      </button>
                    </div>
                  </>
                )}
              </div>

              {cartEntries.length > 0 && (
                <div className="p-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-sm font-extrabold">
                    <span>Total Payable</span>
                    <span className="font-mono text-cyan-500">₹{cartTotal}</span>
                  </div>
                  <Button
                    type="button"
                    variant="teal"
                    className="w-full"
                    isLoading={isCheckingOut}
                    onClick={() => void handleCheckout()}
                  >
                    Pay ₹{cartTotal} & Generate Token
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
