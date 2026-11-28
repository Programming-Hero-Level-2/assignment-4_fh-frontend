'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { categories } from '@/data/mock-data';
import {
  createRestaurant,
  deleteRestaurant,
  getAdminRestaurants,
  updateRestaurant,
} from '@/services/restaurant';

const CUISINE_OPTIONS = categories.map((c) => c.name);
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  FormWrapper,
  TextInputField,
  TextareaField,
  MultiSelectField,
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { DeleteModal } from '@/components/shared/DeleteModal';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Star,
  Store,
  MapPin,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Restaurant } from '@/types';
import { RestaurantsSkeleton } from './_components/RestaurantsSkeleton';

// ─── Extended type with local isOpen state ────────────────────────────────────

type RestaurantItem = Restaurant & {
  isOpen: boolean;
  priceRange: 'budget' | 'mid' | 'premium';
  categories?: string[];
  featured?: boolean;
};

type RestaurantForm = {
  name: string;
  address: string;
  cuisine: string[];
  deliveryTime: string;
  deliveryFee: string;
  minOrder: string;
  priceRange: string;
};

// ─── Toggle Confirm ─────────────────────────────────────────────────────────

function ToggleDialog({
  open,
  restaurant,
  onClose,
  onConfirm,
}: {
  open: boolean;
  restaurant: RestaurantItem | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [loading, setLoading] = useState(false);
  async function handleConfirm() {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    setLoading(false);
    onConfirm();
  }
  const willBeOpen = !restaurant?.isOpen;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {willBeOpen ? 'Open Restaurant' : 'Close Restaurant'}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {willBeOpen ? (
            <>
              Are you sure you want to mark{' '}
              <span className="font-semibold text-foreground">
                {restaurant?.name}
              </span>{' '}
              as <span className="font-semibold text-emerald-600">Open</span>?
              It will accept new orders.
            </>
          ) : (
            <>
              Are you sure you want to mark{' '}
              <span className="font-semibold text-foreground">
                {restaurant?.name}
              </span>{' '}
              as <span className="font-semibold text-rose-500">Closed</span>? It
              will stop accepting orders.
            </>
          )}
        </p>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            loading={loading}
            loadingText="Updating…"
            onClick={handleConfirm}
            className={cn(
              'rounded-xl text-white',
              willBeOpen
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-500 hover:bg-rose-600',
            )}
          >
            {willBeOpen ? 'Mark as Open' : 'Mark as Closed'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Restaurant Form Modal ────────────────────────────────────────────────────

function RestaurantFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: RestaurantForm) => Promise<void>;
  defaultValues?: Partial<RestaurantForm>;
  mode: 'create' | 'edit';
}) {
  const form = useForm<RestaurantForm>({
    defaultValues: {
      name: '',
      address: '',
      cuisine: [],
      deliveryTime: '30-45 min',
      deliveryFee: '0',
      minOrder: '0',
      priceRange: 'mid',
      ...defaultValues,
    },
  });
  const {
    control,
    formState: { isSubmitting },
    watch,
    setValue,
  } = form;
  const selectedRange = watch('priceRange');

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add Restaurant' : 'Edit Restaurant'}
          </DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="restaurant-form"
          className="space-y-4 py-2"
        >
          <TextInputField
            control={control}
            name="name"
            label="Restaurant Name"
            placeholder="e.g. The Burger House"
            inputClassName="h-10 rounded-xl"
            rules={{ required: 'Required' }}
          />
          <TextareaField
            control={control}
            name="address"
            label="Address"
            placeholder="123 Main St, City"
            rows={2}
            textareaClassName="rounded-xl resize-none"
          />
          <MultiSelectField
            control={control}
            name="cuisine"
            label="Cuisines"
            placeholder="Select cuisines…"
            options={CUISINE_OPTIONS}
          />
          <div className="grid grid-cols-3 gap-3">
            <TextInputField
              control={control}
              name="deliveryTime"
              label="Delivery Time"
              placeholder="30-45 min"
              inputClassName="h-10 rounded-xl"
            />
            <TextInputField
              control={control}
              name="deliveryFee"
              label="Delivery Fee ($)"
              type="number"
              placeholder="0"
              inputClassName="h-10 rounded-xl"
            />
            <TextInputField
              control={control}
              name="minOrder"
              label="Min Order ($)"
              type="number"
              placeholder="0"
              inputClassName="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Price Range</p>
            <div className="flex gap-2">
              {[
                { value: 'budget', label: '$ Budget' },
                { value: 'mid', label: '$$ Mid' },
                { value: 'premium', label: '$$$ Premium' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue('priceRange', opt.value)}
                  className={cn(
                    'flex-1 rounded-xl border px-3 py-2 text-xs font-medium transition-all',
                    selectedRange === opt.value
                      ? 'bg-primary/10 text-primary border-primary'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </FormWrapper>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="restaurant-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding…' : 'Saving…'}
            className="bg-primary hover:bg-primary/90 text-white rounded-xl"
          >
            {mode === 'create' ? 'Add Restaurant' : 'Save Changes'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminRestaurantsPage() {
  const [items, setItems] = useState<RestaurantItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<RestaurantItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RestaurantItem | null>(null);
  const [toggleTarget, setToggleTarget] = useState<RestaurantItem | null>(null);

  const loadRestaurants = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getAdminRestaurants();
      if (!result.success) {
        toast.error(result.message || 'Failed to load restaurants');
        return null;
      }
      return result.restaurants;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      const list = await loadRestaurants();
      if (!cancelled && list) setItems(list);
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [loadRestaurants]);

  const filtered = useMemo(
    () =>
      items.filter((r) => {
        const q = search.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.address?.toLowerCase().includes(q) ||
          r.cuisine?.some((c) => c.toLowerCase().includes(q))
        );
      }),
    [search, items],
  );

  const summary = useMemo(
    () => ({
      total: items.length,
      open: items.filter((r) => r.isOpen).length,
      closed: items.filter((r) => !r.isOpen).length,
    }),
    [items],
  );

  async function handleCreate(data: RestaurantForm) {
    const result = await createRestaurant(data);
    if (!result.success) {
      toast.error(result.message || `Failed to add "${data.name}"`);
      return;
    }
    toast.success(`"${data.name}" added`);
    setCreateOpen(false);
    const list = await loadRestaurants();
    if (list) setItems(list);
  }

  async function handleEdit(data: RestaurantForm) {
    const id = editTarget?.id;
    if (!id) return;

    const result = await updateRestaurant(id, data);
    if (!result.success) {
      toast.error(result.message || `Failed to update "${data.name}"`);
      return;
    }
    toast.success(`"${data.name}" updated`);
    setEditTarget(null);
    const list = await loadRestaurants();
    if (list) setItems(list);
  }

  async function handleDelete() {
    const target = deleteTarget;
    if (!target) return;

    const result = await deleteRestaurant(target.id);
    if (!result.success) {
      toast.error(result.message || `Failed to delete "${target.name}"`);
      return;
    }
    toast.success(`"${target.name}" deleted`);
    setDeleteTarget(null);
    const list = await loadRestaurants();
    if (list) setItems(list);
  }

  function confirmToggle() {
    if (!toggleTarget) return;
    setItems((prev) =>
      prev.map((r) =>
        r.id === toggleTarget.id ? { ...r, isOpen: !r.isOpen } : r,
      ),
    );
    toast.success(
      `${toggleTarget.name} is now ${!toggleTarget.isOpen ? 'Open' : 'Closed'}`,
    );
    setToggleTarget(null);
  }

  const priceLabel = { budget: '$', mid: '$$', premium: '$$$' };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Restaurant Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {items.length} restaurants
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl"
        >
          <Plus className="h-4 w-4" /> Add Restaurant
        </Button>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-3">
        {[
          {
            label: 'Total',
            value: summary.total,
            icon: Store,
            color: 'text-muted-foreground',
          },
          {
            label: 'Open',
            value: summary.open,
            icon: Store,
            color: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: 'Closed',
            value: summary.closed,
            icon: Store,
            color: 'text-rose-500',
          },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm"
          >
            <s.icon className={`h-4 w-4 ${s.color}`} />
            <span className={`text-sm font-semibold ${s.color}`}>
              {s.value}
            </span>
            <span className="text-xs text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search restaurants…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 rounded-xl"
        />
      </div>

      {/* Card grid */}
      {isLoading ? (
        <RestaurantsSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((restaurant) => (
          <div
            key={restaurant.id}
            className="group rounded-2xl border bg-card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow relative"
          >
            {/* Hover actions */}
            <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setEditTarget(restaurant)}
                className="h-7 w-7 rounded-lg bg-background border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setDeleteTarget(restaurant)}
                className="h-7 w-7 rounded-lg bg-background border flex items-center justify-center text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Top row */}
            <div className="flex items-start gap-3">
              <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0 pr-14">
                <p className="font-semibold leading-tight truncate">
                  {restaurant.name}
                </p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span
                    className={cn(
                      'text-xs font-medium px-2 py-0.5 rounded-full',
                      restaurant.isOpen
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {restaurant.isOpen ? 'Open' : 'Closed'}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">
                    {priceLabel[restaurant.priceRange] ?? '$'}
                  </span>
                </div>
              </div>
            </div>

            {/* Cuisine tags */}
            {restaurant.cuisine.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {restaurant.cuisine.slice(0, 3).map((c) => (
                  <span
                    key={c}
                    className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium"
                  >
                    {c}
                  </span>
                ))}
                {restaurant.cuisine.length > 3 && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    +{restaurant.cuisine.length - 3}
                  </span>
                )}
              </div>
            )}

            {/* Address */}
            {restaurant.address && (
              <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span className="line-clamp-1">{restaurant.address}</span>
              </div>
            )}

            {/* Stats row */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 border-t">
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                <span className="font-medium text-foreground">
                  {restaurant.rating.toFixed(1)}
                </span>
                <span>({restaurant.reviewCount})</span>
              </div>
              <span>{restaurant.deliveryTime}</span>
              <span>${restaurant.deliveryFee} delivery</span>
            </div>

            {/* Open/Close toggle */}
            <div className="flex items-center justify-between pt-1 border-t">
              <span className="text-xs text-muted-foreground">
                {restaurant.isOpen
                  ? 'Accepting orders'
                  : 'Not accepting orders'}
              </span>
              <Switch
                checked={restaurant.isOpen}
                onCheckedChange={() => setToggleTarget(restaurant)}
                className="data-[state=checked]:bg-emerald-500"
              />
            </div>
          </div>
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-12">
          No restaurants found.
        </p>
      )}

      {/* Modals */}
      <RestaurantFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />
      {editTarget && (
        <RestaurantFormModal
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          defaultValues={{
            name: editTarget.name,
            address: editTarget.address ?? '',
            cuisine: editTarget.cuisine,
            deliveryTime: editTarget.deliveryTime,
            deliveryFee: String(editTarget.deliveryFee),
            minOrder: String(editTarget.minOrder),
            priceRange: editTarget.priceRange,
          }}
          mode="edit"
        />
      )}
      <DeleteModal
        open={!!deleteTarget}
        itemName={deleteTarget?.name}
        itemType="Restaurant"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
      <ToggleDialog
        open={!!toggleTarget}
        restaurant={toggleTarget}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
      />
    </div>
  );
}
