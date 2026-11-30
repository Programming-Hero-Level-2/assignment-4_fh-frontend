'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

import { FormWrapper } from '@/components/shared/form';
import {
  AddressFields,
  addressFormSchema,
  type AddressFormValues,
} from '@/components/forms/AddressFields';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Address } from '@/types/address';
import type { CheckoutAddressSectionProps } from '@/types/order';
import { getCurrentUser } from '@/services/auth';

const formatAddressLabel = (address: Address) =>
  [address.addressLine, address.area, address.city].filter(Boolean).join(', ');

export default function CheckoutAddressSection({
  primaryAddressExists,
  selectedAddress,
  tempAddress,
  primaryAddressNote,
  onPrimaryAddressNoteChange,
  onSetTempAddress,
  onClearTempAddress,
  onClearCheckoutError,
  onLoginRequired,
}: CheckoutAddressSectionProps) {
  const router = useRouter();
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);

  const addressForm = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      note: '',
    },
  });

  async function handleAddTempAddress(values: AddressFormValues) {
    const newAddress: Address = {
      id: crypto.randomUUID(),
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      addressLine: values.address,
      city: '',
      area: '',
      note: values.note || null,
      isDefault: false,
    };

    onSetTempAddress(newAddress);
    onClearCheckoutError();
    setIsAddressFormOpen(false);
    addressForm.reset();
    toast.success('Temporary address added');
  }

  function handleRemoveTempAddress() {
    onClearTempAddress();
    onClearCheckoutError();
    toast.success('Temporary address removed');
  }

  async function handleGoToProfile() {
    try {
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        onLoginRequired();
        return;
      }

      router.push('/profile');
    } catch {
      onLoginRequired();
    }
  }

  return (
    <div className="rounded-2xl border bg-card p-6 space-y-4">
      <h2 className="text-base font-semibold flex items-center gap-2">
        <MapPin className="h-4 w-4 text-primary" /> Delivery Address
      </h2>

      {selectedAddress ? (
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-foreground">
                  {selectedAddress.fullName}
                </p>
                {tempAddress ? (
                  <Badge className="bg-amber-500/10 text-amber-600 text-xs">
                    Temporary
                  </Badge>
                ) : (
                  <Badge className="bg-primary/10 text-primary text-xs">
                    Primary
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {selectedAddress.phone || 'No phone saved'}
              </p>
              {selectedAddress.email && (
                <p className="text-sm text-muted-foreground">
                  {selectedAddress.email}
                </p>
              )}
              <p className="text-sm text-muted-foreground leading-relaxed">
                {formatAddressLabel(selectedAddress)}
              </p>
              {tempAddress ? (
                selectedAddress.note && (
                  <p className="text-xs text-muted-foreground">
                    Note: {selectedAddress.note}
                  </p>
                )
              ) : (
                <div className="space-y-1 pt-1">
                  <label
                    htmlFor="primary-address-note"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Delivery Note (Primary Address)
                  </label>
                  <textarea
                    id="primary-address-note"
                    value={primaryAddressNote}
                    onChange={(event) =>
                      onPrimaryAddressNoteChange(event.target.value)
                    }
                    placeholder="Apartment, landmark, delivery instructions"
                    rows={3}
                    maxLength={300}
                    className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none ring-offset-background transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              )}
            </div>
            {tempAddress && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemoveTempAddress}
                className="shrink-0 text-destructive hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed bg-muted/30 p-6 text-center space-y-4">
          <p className="font-semibold">No primary address found</p>
          <p className="text-sm text-muted-foreground">
            Set your primary address in profile or use a one-time temporary
            address.
          </p>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={handleGoToProfile}
          >
            Go to Profile
          </Button>
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        className="w-full gap-2 rounded-xl"
        onClick={() => setIsAddressFormOpen((prev) => !prev)}
      >
        <Plus className="h-4 w-4" />
        {tempAddress ? 'Change Temporary Address' : 'Add Temporary Address'}
      </Button>

      {isAddressFormOpen && (
        <FormWrapper
          form={addressForm}
          onSubmit={handleAddTempAddress}
          id="temp-address-form"
          className="space-y-4 border rounded-2xl p-4 bg-muted/20"
        >
          <p className="text-sm font-semibold">Temporary Address (One-Time)</p>
          <AddressFields control={addressForm.control} className="grid gap-3" />
          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              form="temp-address-form"
              className="flex-1 rounded-xl bg-primary hover:bg-primary/90 text-white"
            >
              Use This Address
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setIsAddressFormOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </FormWrapper>
      )}

      {!primaryAddressExists && (
        <p className="text-xs text-muted-foreground">
          Primary address not found in profile. Temporary address will be used
          for this order only.
        </p>
      )}
    </div>
  );
}
