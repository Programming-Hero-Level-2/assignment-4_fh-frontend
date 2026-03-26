'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { providerMeals } from '@/data/mock-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { AppModal } from '@/components/shared/AppModal';
import {
  FormWrapper,
  TextInputField,
  TextareaField,
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Leaf,
  Flame,
  ImageIcon,
} from 'lucide-react';
import type { MenuItem } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

type MealFormValues = {
  name: string;
  description: string;
  price: string;
  category: string;
  preparationTime: string;
  image: string;
  calories: string;
  isVeg: boolean;
  isBestSeller: boolean;
};

// ─── Meal Form Modal ───────────────────────────────────────────────────────────

function MealFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: MealFormValues) => void;
  defaultValues?: Partial<MealFormValues>;
  mode: 'create' | 'edit';
}) {
  const form = useForm<MealFormValues>({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      category: '',
      preparationTime: '',
      image: '',
      calories: '',
      isVeg: false,
      isBestSeller: false,
      ...defaultValues,
    },
  });
  const {
    setValue,
    reset,
    control,
    formState: { isSubmitting },
  } = form;

  const imageUrl = useWatch({ control, name: 'image' });
  const isVeg = useWatch({ control, name: 'isVeg' });
  const isBestSeller = useWatch({ control, name: 'isBestSeller' });

  function handleClose() {
    reset();
    onClose();
  }

  function handleFormSubmit(values: MealFormValues) {
    onSubmit(values);
    reset();
  }

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      title={mode === 'create' ? 'Add New Meal' : 'Edit Meal'}
      className="max-w-lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="meal-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding...' : 'Saving...'}
            className="bg-primary text-white rounded-lg"
          >
            {mode === 'create' ? 'Add Meal' : 'Save Changes'}
          </LoadingButton>
        </>
      }
    >
      <FormWrapper
        form={form}
        onSubmit={handleFormSubmit}
        id="meal-form"
        className="space-y-4 pt-1"
      >
        {/* Image preview */}
        <div className="relative h-36 rounded-xl border-2 border-dashed bg-muted overflow-hidden flex items-center justify-center">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-muted-foreground">
              <ImageIcon className="h-8 w-8" />
              <p className="text-xs">Image preview</p>
            </div>
          )}
        </div>

        <TextInputField
          control={control}
          name="image"
          label="Image URL"
          placeholder="https://example.com/meal.jpg"
          inputClassName="rounded-lg"
          rules={{
            required: 'Image URL is required',
            pattern: {
              value: /^https?:\/\/.+/,
              message: 'Must be a valid URL',
            },
          }}
        />

        <TextInputField
          control={control}
          name="name"
          label="Meal Name"
          placeholder="e.g. Classic Cheeseburger"
          inputClassName="rounded-lg"
          rules={{
            required: 'Name is required',
            minLength: { value: 2, message: 'At least 2 characters' },
          }}
        />

        <TextareaField
          control={control}
          name="description"
          label="Description"
          placeholder="Describe your meal..."
          rows={3}
          textareaClassName="rounded-lg resize-none"
          rules={{
            required: 'Description is required',
            minLength: { value: 10, message: 'At least 10 characters' },
          }}
        />

        <div className="grid grid-cols-2 gap-3">
          <TextInputField
            control={control}
            name="price"
            label="Price ($)"
            type="number"
            placeholder="9.99"
            inputClassName="rounded-lg"
            rules={{
              required: 'Price is required',
              validate: (v) =>
                parseFloat(v as string) > 0 || 'Price must be greater than 0',
            }}
          />
          <TextInputField
            control={control}
            name="preparationTime"
            label="Prep Time"
            placeholder="e.g. 15-20 min"
            inputClassName="rounded-lg"
            rules={{ required: 'Prep time is required' }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <TextInputField
            control={control}
            name="category"
            label="Category"
            placeholder="e.g. Burgers"
            inputClassName="rounded-lg"
            rules={{ required: 'Category is required' }}
          />
          <TextInputField
            control={control}
            name="calories"
            label="Calories (optional)"
            type="number"
            placeholder="e.g. 650"
            inputClassName="rounded-lg"
          />
        </div>

        {/* Toggles */}
        <div className="flex gap-6 pt-1">
          <div className="flex items-center gap-2">
            <Switch
              id="isVeg"
              checked={isVeg}
              onCheckedChange={(v) => setValue('isVeg', v)}
              className="data-[state=checked]:bg-green-500"
            />
            <Label
              htmlFor="isVeg"
              className="cursor-pointer flex items-center gap-1"
            >
              <Leaf className="h-3.5 w-3.5 text-green-500" /> Vegetarian
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="isBestSeller"
              checked={isBestSeller}
              onCheckedChange={(v) => setValue('isBestSeller', v)}
              className="data-[state=checked]:bg-orange-500"
            />
            <Label
              htmlFor="isBestSeller"
              className="cursor-pointer flex items-center gap-1"
            >
              <Flame className="h-3.5 w-3.5 text-orange-500" /> Best Seller
            </Label>
          </div>
        </div>
      </FormWrapper>
    </AppModal>
  );
}
// ─── Delete Confirm Dialog ─────────────────────────────────────────────────────

function DeleteConfirmDialog({
  open,
  mealName,
  onClose,
  onConfirm,
}: {
  open: boolean;
  mealName: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AppModal
      open={open}
      onClose={onClose}
      className="max-w-sm"
      title={
        <span className="flex items-center gap-2 text-destructive">
          <Trash2 className="h-4 w-4" />
          Delete Meal
        </span>
      }
      description={
        <span>
          Are you sure you want to delete <strong>{mealName}</strong>? This
          action cannot be undone.
        </span>
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} className="rounded-lg">
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className="bg-destructive text-white hover:bg-destructive/90 rounded-lg gap-1.5"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </>
      }
    />
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function ProviderMealsPage() {
  const [search, setSearch] = useState('');
  const [meals, setMeals] = useState<MenuItem[]>(providerMeals);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MenuItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function openDelete(meal: MenuItem) {
    setDeleteTarget(meal);
    setDeleteOpen(true);
  }

  function closeDelete() {
    setDeleteOpen(false);
    // Wait for the dialog close animation to finish before clearing the target
    setTimeout(() => setDeleteTarget(null), 200);
  }

  const filtered = meals.filter((m) =>
    search
      ? m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.category.toLowerCase().includes(search.toLowerCase())
      : true,
  );

  const categories = Array.from(new Set(meals.map((m) => m.category)));

  function handleCreate(values: MealFormValues) {
    const newMeal: MenuItem = {
      id: `meal-${Date.now()}`,
      restaurantId: 'provider-1',
      isPopular: false,
      name: values.name,
      description: values.description,
      price: parseFloat(values.price),
      category: values.category,
      preparationTime: values.preparationTime,
      image: values.image,
      calories: values.calories ? parseInt(values.calories) : undefined,
      isVeg: values.isVeg,
      isBestSeller: values.isBestSeller,
    };
    setMeals((prev) => [newMeal, ...prev]);
    setCreateOpen(false);
  }

  function handleEdit(values: MealFormValues) {
    if (!editTarget) return;
    setMeals((prev) =>
      prev.map((m) =>
        m.id === editTarget.id
          ? {
              ...m,
              name: values.name,
              description: values.description,
              price: parseFloat(values.price),
              category: values.category,
              preparationTime: values.preparationTime,
              image: values.image,
              calories: values.calories ? parseInt(values.calories) : undefined,
              isVeg: values.isVeg,
              isBestSeller: values.isBestSeller,
            }
          : m,
      ),
    );
    setEditTarget(null);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    setMeals((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    closeDelete();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Meals Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {meals.length} items on your menu
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl"
        >
          <Plus className="h-4 w-4" /> Add Meal
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Items', value: meals.length },
          { label: 'Categories', value: categories.length },
          { label: 'Veg Items', value: meals.filter((m) => m.isVeg).length },
          {
            label: 'Best Sellers',
            value: meals.filter((m) => m.isBestSeller).length,
          },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-xl border bg-card p-4 text-center"
          >
            <p className="text-2xl font-black text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search meals..."
          className="pl-9 h-9 rounded-xl"
        />
      </div>

      {/* Meals Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-card py-16 text-center">
          <p className="text-muted-foreground">No meals found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((meal) => (
            <div
              key={meal.id}
              className="rounded-2xl border bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Image */}
              <div className="relative h-40 bg-muted overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meal.image}
                  alt={meal.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-2 left-2 flex gap-1.5">
                  {meal.isVeg && (
                    <Badge className="bg-green-500 text-white text-[10px] gap-0.5 px-1.5 py-0.5">
                      <Leaf className="h-2.5 w-2.5" /> Veg
                    </Badge>
                  )}
                  {meal.isBestSeller && (
                    <Badge className="bg-orange-500 text-white text-[10px] gap-0.5 px-1.5 py-0.5">
                      <Flame className="h-2.5 w-2.5" /> Best Seller
                    </Badge>
                  )}
                </div>
                <div className="absolute top-2 right-2">
                  <Badge
                    variant="secondary"
                    className="text-[10px] bg-black/60 text-white border-0"
                  >
                    {meal.category}
                  </Badge>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground leading-tight">
                    {meal.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {meal.description}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-bold text-foreground">
                      ${meal.price.toFixed(2)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      ⏱ {meal.preparationTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">
                      Available
                    </span>
                    <Switch
                      defaultChecked={true}
                      className="data-[state=checked]:bg-primary scale-75"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditTarget(meal)}
                    className="flex-1 text-xs h-8 rounded-lg gap-1.5"
                  >
                    <Edit2 className="h-3 w-3" /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openDelete(meal)}
                    className="h-8 px-3 rounded-lg text-destructive hover:bg-destructive/10 border-destructive/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <MealFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />

      {/* Edit Modal */}
      <MealFormModal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSubmit={handleEdit}
        mode="edit"
        defaultValues={
          editTarget
            ? {
                name: editTarget.name,
                description: editTarget.description,
                price: String(editTarget.price),
                category: editTarget.category,
                preparationTime: editTarget.preparationTime,
                image: editTarget.image,
                calories: editTarget.calories
                  ? String(editTarget.calories)
                  : '',
                isVeg: editTarget.isVeg,
                isBestSeller: editTarget.isBestSeller,
              }
            : undefined
        }
      />

      {/* Delete Confirm */}
      <DeleteConfirmDialog
        open={deleteOpen}
        mealName={deleteTarget?.name ?? ''}
        onClose={closeDelete}
        onConfirm={handleDelete}
      />
    </div>
  );
}
