'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { CategoryCard } from '@/components/shared/CategoryCard';
import { Plus, Search, Tag, UtensilsCrossed } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────────────────

type Category = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  itemCount: number;
  isActive: boolean;
};

type CategoryForm = {
  name: string;
  description: string;
  emoji: string;
};

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'c1',
    name: 'Burgers',
    description: 'Smash burgers, classic & special',
    emoji: '🍔',
    itemCount: 6,
    isActive: true,
  },
  {
    id: 'c2',
    name: 'Sides',
    description: 'Fries, onion rings and more',
    emoji: '🍟',
    itemCount: 4,
    isActive: true,
  },
  {
    id: 'c3',
    name: 'Drinks',
    description: 'Cold beverages & shakes',
    emoji: '🥤',
    itemCount: 5,
    isActive: true,
  },
  {
    id: 'c4',
    name: 'Desserts',
    description: 'Sweet treats to finish',
    emoji: '🍰',
    itemCount: 3,
    isActive: false,
  },
  {
    id: 'c5',
    name: 'Veggie',
    description: 'Plant-based meal options',
    emoji: '🥗',
    itemCount: 2,
    isActive: true,
  },
];

// ─── Category Form Modal ──────────────────────────────────────────────────────

function CategoryFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CategoryForm) => Promise<void>;
  defaultValues?: Partial<CategoryForm>;
  mode: 'create' | 'edit';
}) {
  const form = useForm<CategoryForm>({
    defaultValues: { name: '', description: '', emoji: '', ...defaultValues },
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
            {mode === 'create' ? 'Add Category' : 'Edit Category'}
          </DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="category-form"
          className="space-y-4 py-2"
        >
          <div className="grid grid-cols-[80px_1fr] gap-3">
            <TextInputField
              control={control}
              name="emoji"
              label="Emoji"
              placeholder="🍔"
              inputClassName="h-10 rounded-xl text-center text-lg"
            />
            <TextInputField
              control={control}
              name="name"
              label="Category Name"
              placeholder="e.g. Burgers"
              inputClassName="h-10 rounded-xl"
              rules={{
                required: 'Name is required',
                minLength: { value: 2, message: 'Min 2 characters' },
              }}
            />
          </div>
          <TextareaField
            control={control}
            name="description"
            label="Description"
            placeholder="Short description of this category..."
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
            form="category-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding...' : 'Saving...'}
            className="bg-primary hover:bg-primary/90 text-white rounded-xl"
          >
            {mode === 'create' ? 'Add Category' : 'Save Changes'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Toggle Confirm Dialog ────────────────────────────────────────────────────

function ToggleDialog({
  open,
  category,
  onClose,
  onConfirm,
}: {
  open: boolean;
  category: Category | null;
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

  const willBeActive = !category?.isActive;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {willBeActive ? 'Activate Category' : 'Deactivate Category'}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {willBeActive ? (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-emerald-600">activate</span>{' '}
              <span className="font-semibold text-foreground">
                {category?.name}
              </span>
              ? It will become visible on your menu.
            </>
          ) : (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-rose-500">deactivate</span>{' '}
              <span className="font-semibold text-foreground">
                {category?.name}
              </span>
              ? It will be hidden from your menu.
            </>
          )}
        </p>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            loading={loading}
            loadingText="Updating..."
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

export default function ProviderCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Category | null>(null);

  const filtered = useMemo(
    () =>
      categories.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [categories, search],
  );

  const summary = useMemo(
    () => ({
      total: categories.length,
      totalMeals: categories.reduce((s, c) => s + c.itemCount, 0),
      active: categories.filter((c) => c.isActive).length,
      inactive: categories.filter((c) => !c.isActive).length,
    }),
    [categories],
  );

  async function handleCreate(data: CategoryForm) {
    await new Promise((r) => setTimeout(r, 700));
    setCategories((prev) => [
      ...prev,
      {
        id: 'c' + Date.now(),
        name: data.name,
        description: data.description,
        emoji: data.emoji || '🍽️',
        itemCount: 0,
        isActive: true,
      },
    ]);
    toast.success(`"${data.name}" category added`);
    setCreateOpen(false);
  }

  async function handleEdit(data: CategoryForm) {
    await new Promise((r) => setTimeout(r, 700));
    setCategories((prev) =>
      prev.map((c) =>
        c.id === editTarget?.id
          ? {
              ...c,
              name: data.name,
              description: data.description,
              emoji: data.emoji || c.emoji,
            }
          : c,
      ),
    );
    toast.success(`"${data.name}" updated`);
    setEditTarget(null);
  }

  function handleDelete() {
    setCategories((prev) => prev.filter((c) => c.id !== deleteTarget?.id));
    toast.success(`"${deleteTarget?.name}" deleted`);
    setDeleteTarget(null);
  }

  function confirmToggle() {
    if (!toggleTarget) return;
    setCategories((prev) =>
      prev.map((c) =>
        c.id === toggleTarget.id ? { ...c, isActive: !c.isActive } : c,
      ),
    );
    toast.success(
      `"${toggleTarget.name}" set to ${!toggleTarget.isActive ? 'Active' : 'Inactive'}`,
    );
    setToggleTarget(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Meal Categories
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Organise your menu by grouping meals into categories
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-3">
        {[
          {
            icon: <Tag className="h-4 w-4 text-muted-foreground" />,
            value: summary.total,
            label: 'Categories',
            cls: 'text-muted-foreground',
          },
          {
            icon: <UtensilsCrossed className="h-4 w-4 text-primary" />,
            value: summary.totalMeals,
            label: 'Total Meals',
            cls: 'text-primary',
          },
          {
            icon: (
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
            ),
            value: summary.active,
            label: 'Active',
            cls: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            icon: (
              <span className="h-2 w-2 rounded-full bg-muted-foreground inline-block" />
            ),
            value: summary.inactive,
            label: 'Inactive',
            cls: 'text-rose-500',
          },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm"
          >
            {s.icon}
            <span className={`text-sm font-semibold ${s.cls}`}>{s.value}</span>
            <span className="text-xs text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 rounded-xl"
        />
      </div>

      {/* Category grid */}
      {categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card py-20 text-center">
          <Tag className="h-10 w-10 text-muted-foreground mb-4" />
          <p className="font-semibold text-foreground">No categories yet</p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Add your first category to start organising your menu
          </p>
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-primary text-white rounded-xl gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((cat) => (
              <CategoryCard
                key={cat.id}
                emoji={cat.emoji}
                name={cat.name}
                description={cat.description}
                countBadge={`${cat.itemCount} ${cat.itemCount === 1 ? 'meal' : 'meals'}`}
                isActive={cat.isActive}
                activeLabel="Visible on menu"
                inactiveLabel="Hidden from menu"
                onEdit={() => setEditTarget(cat)}
                onDelete={() => setDeleteTarget(cat)}
                onToggle={() => setToggleTarget(cat)}
              />
            ))}
          </div>
          {filtered.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-12">
              No categories found.
            </p>
          )}
        </>
      )}

      {/* Modals */}
      <CategoryFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      {editTarget && (
        <CategoryFormModal
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          defaultValues={{
            name: editTarget.name,
            description: editTarget.description,
            emoji: editTarget.emoji,
          }}
          mode="edit"
        />
      )}

      <DeleteModal
        open={!!deleteTarget}
        itemName={deleteTarget?.name}
        itemType="Category"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <ToggleDialog
        open={!!toggleTarget}
        category={toggleTarget}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
      />
    </div>
  );
}
