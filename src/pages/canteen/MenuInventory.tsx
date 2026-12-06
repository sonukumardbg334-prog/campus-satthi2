import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { UtensilsCrossed, Plus, Pencil, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type { CanteenCategory, CanteenItem } from '../../types';

export const MenuInventory: React.FC = () => {
  const { user, institution } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';

  const [items, setItems] = useState<CanteenItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CanteenItem | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<CanteenCategory>('Snacks');
  const [price, setPrice] = useState('40');
  const [prepTime, setPrepTime] = useState('8');
  const [isVeg, setIsVeg] = useState(true);

  useEffect(() => {
    const update = () => setItems(campusStore.getCanteenItems(instId));
    update();
    return campusStore.subscribe(update);
  }, [instId]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setCategory('Snacks');
    setPrice('40');
    setPrepTime('8');
    setIsVeg(true);
    setModalOpen(true);
  };

  const openEdit = (item: CanteenItem) => {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setPrice(String(item.price));
    setPrepTime(String(item.prep_time_mins));
    setIsVeg(item.is_veg);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    campusStore.addOrUpdateCanteenItem({
      id: editing?.id,
      institution_id: instId,
      name,
      category,
      price: Number(price),
      prep_time_mins: Number(prepTime),
      is_veg: isVeg,
      is_available: editing ? editing.is_available : true,
    });
    toast.success(editing ? `Updated "${name}"` : `Added "${name}" to canteen menu`);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <UtensilsCrossed className="w-3.5 h-3.5" /> Canteen Inventory & Pricing
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Menu & Stock Inventory Manager
          </h1>
          <p className="text-xs text-slate-200">
            Add new dishes, adjust prices, and toggle In Stock / Sold Out status in 1 click.
          </p>
        </div>

        <Button size="sm" variant="teal" onClick={openAdd} leftIcon={<Plus className="w-4 h-4" />}>
          Add Menu Item
        </Button>
      </CollegeBackground>

      <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
        <CardHeader className="py-4 px-6 border-b border-slate-200 dark:border-white/10">
          <CardTitle className="text-base font-bold">
            Active Canteen Menu ({items.length} Items)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase font-bold">
                <tr>
                  <th className="py-3 px-4">Dish Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Prep Time</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10 font-medium">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold">{item.name}</td>
                    <td className="py-3 px-4">{item.category}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          item.is_veg
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {item.is_veg ? 'VEG' : 'NON-VEG'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-cyan-600 dark:text-cyan-400">
                      ₹{item.price}
                    </td>
                    <td className="py-3 px-4">{item.prep_time_mins} mins</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => campusStore.toggleCanteenItemAvailability(item.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                          item.is_available
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-500'
                        }`}
                      >
                        {item.is_available ? (
                          <>
                            <ToggleRight className="w-4 h-4" /> In Stock
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-4 h-4" /> Sold Out
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Dish: ${editing.name}` : 'Add New Canteen Dish'}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <Input label="Dish Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value as CanteenCategory)}>
              <option value="Snacks">Snacks</option>
              <option value="Beverages">Beverages</option>
              <option value="Meals">Meals</option>
              <option value="Combos">Combos</option>
            </Select>
            <Input label="Price (₹)" type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3 items-center">
            <Input label="Prep Time (mins)" type="number" min={1} value={prepTime} onChange={(e) => setPrepTime(e.target.value)} required />
            <label className="flex items-center gap-2 text-xs font-bold pt-4 cursor-pointer">
              <input type="checkbox" checked={isVeg} onChange={(e) => setIsVeg(e.target.checked)} />
              <span>Vegetarian Dish</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="teal">{editing ? 'Save Changes' : 'Add Dish'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
