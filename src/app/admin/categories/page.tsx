'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { categories } from '@/data/mock-data';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { DeleteModal } from '@/components/shared/DeleteModal';
import { Search, Plus, ChefHat } from 'lucide-react';
import { CategoryCard } from '@/components/shared/CategoryCard';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Category } from '@/types';

// ─── Extended type with isActive ─────────────────────────────────────────────

type Cuisine = Category & {
  isActive: boolean;
  description?: string;
  emoji?: string;
};

type CuisineForm = {
  name: string;
  emoji: string;
  description: string;
};

// ─── Cuisine Form Modal ───────────────────────────────────────────────────────

function CuisineFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CuisineForm) => Promise<void>;
  defaultValues?: Partial<CuisineForm>;
  mode: 'create' | 'edit';
}) {
  const form = useForm<CuisineForm>({
    defaultValues: { name: '', emoji: '', description: '', ...defaultValues },
  });
  const {
    control,
    formState: { isSubmitting },
  } = form;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add Cuisine' : 'Edit Cuisine'}
          </DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="cuisine-form"
          className="space-y-4 py-2"
        >
          <div className="grid grid-cols-[1fr_80px] gap-3">
            <TextInputField
              control={control}
              name="name"
              label="Cuisine Name"
              placeholder="e.g. Italian"
              inputClassName="h-10 rounded-xl"
              rules={{ required: 'Required' }}
            />
            <TextInputField
              control={control}
              name="emoji"
              label="Emoji"
              placeholder="🍕"
              inputClassName="h-10 rounded-xl text-center text-lg"
            />
          </div>
          <TextareaField
            control={control}
            name="description"
            label="Description"
            placeholder="What dishes does this cuisine include?"
            rows={3}
            textareaClassName="rounded-xl resize-none"
          />
        </FormWrapper>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="cuisine-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding…' : 'Saving…'}
            className="bg-primary hover:bg-primary/90 text-white rounded-xl"
          >
            {mode === 'create' ? 'Add Cuisine' : 'Save Changes'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Toggle Confirm ─────────────────────────────────────────────────────────

function ToggleDialog({
  open,
  cuisine,
  onClose,
  onConfirm,
}: {
  open: boolean;
  cuisine: Cuisine | null;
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
  const willBeActive = !cuisine?.isActive;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {willBeActive ? 'Activate Cuisine' : 'Deactivate Cuisine'}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {willBeActive ? (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-emerald-600">activate</span>{' '}
              <span className="font-semibold text-foreground">
                {cuisine?.name}
              </span>
              ? It will become visible to all users.
            </>
          ) : (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-rose-500">deactivate</span>{' '}
              <span className="font-semibold text-foreground">
                {cuisine?.name}
              </span>
              ? It will be hidden from all users.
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
              willBeActive
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-500 hover:bg-rose-600',
            )}
          >
            {willBeActive ? 'Activate' : 'Deactivate'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminCuisinesPage() {
  const [items, setItems] = useState<Cuisine[]>(
    categories.map((c) => ({
      ...c,
      emoji: c.icon,
      isActive: true,
      description: '',
    })),
  );
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Cuisine | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Cuisine | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Cuisine | null>(null);

  const filtered = useMemo(
    () =>
      items.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())),
    [search, items],
  );

  const summary = useMemo(
    () => ({
      total: items.length,
      active: items.filter((c) => c.isActive).length,
      inactive: items.filter((c) => !c.isActive).length,
      totalRestaurants: items.reduce((acc, c) => acc + (c.itemCount ?? 0), 0),
    }),
    [items],
  );

  async function handleCreate(data: CuisineForm) {
    await new Promise((r) => setTimeout(r, 700));
    const newCuisine: Cuisine = {
      id: `cus-${Date.now()}`,
      name: data.name,
      icon: data.emoji || '🍽️',
      emoji: data.emoji || '🍽️',
      image: '',
      slug: data.name.toLowerCase().replace(/\s+/g, '-'),
      itemCount: 0,
      isActive: true,
      description: data.description,
    };
    setItems((prev) => [newCuisine, ...prev]);
    toast.success(`"${data.name}" cuisine added`);
    setCreateOpen(false);
  }

  async function handleEdit(data: CuisineForm) {
    await new Promise((r) => setTimeout(r, 700));
    setItems((prev) =>
      prev.map((c) =>
        c.id === editTarget?.id
          ? {
              ...c,
              name: data.name,
              icon: data.emoji || c.icon,
              emoji: data.emoji || c.emoji,
              description: data.description,
            }
          : c,
      ),
    );
    toast.success(`"${data.name}" updated`);
    setEditTarget(null);
  }

  function handleDelete() {
    setItems((prev) => prev.filter((c) => c.id !== deleteTarget?.id));
    toast.success(`"${deleteTarget?.name}" deleted`);
    setDeleteTarget(null);
  }

  function confirmToggle() {
    if (!toggleTarget) return;
    setItems((prev) =>
      prev.map((c) =>
        c.id === toggleTarget.id ? { ...c, isActive: !c.isActive } : c,
      ),
    );
    toast.success(
      `${toggleTarget.name} set to ${
        !toggleTarget.isActive ? 'Active' : 'Inactive'
      }`,
    );
    setToggleTarget(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cuisine Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {items.length} cuisines configured
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl"
        >
          <Plus className="h-4 w-4" /> Add Cuisine
        </Button>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-3">
        {[
          {
            label: 'Total Cuisines',
            value: summary.total,
            color: 'text-muted-foreground',
          },
          {
            label: 'Restaurants',
            value: summary.totalRestaurants,
            color: 'text-primary',
          },
          {
            label: 'Active',
            value: summary.active,
            color: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: 'Inactive',
            value: summary.inactive,
            color: 'text-rose-500',
          },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm"
          >
            <ChefHat className={`h-4 w-4 ${s.color}`} />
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
          placeholder="Search cuisines…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 rounded-xl"
        />
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((cuisine) => (
          <CategoryCard
            key={cuisine.id}
            emoji={cuisine.emoji || cuisine.icon}
            name={cuisine.name}
            description={cuisine.description}
            countBadge={`${cuisine.itemCount ?? 0} restaurants`}
            isActive={cuisine.isActive}
            onEdit={() => setEditTarget(cuisine)}
            onDelete={() => setDeleteTarget(cuisine)}
            onToggle={() => setToggleTarget(cuisine)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-12">
          No cuisines found.
        </p>
      )}

      {/* Modals */}
      <CuisineFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />
      {editTarget && (
        <CuisineFormModal
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          defaultValues={{
            name: editTarget.name,
            emoji: editTarget.emoji || editTarget.icon,
            description: editTarget.description ?? '',
          }}
          mode="edit"
        />
      )}
      <DeleteModal
        open={!!deleteTarget}
        itemName={deleteTarget?.name}
        itemType="Cuisine"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
      <ToggleDialog
        open={!!toggleTarget}
        cuisine={toggleTarget}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
      />
    </div>
  );
}
