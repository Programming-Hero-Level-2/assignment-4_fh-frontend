export type Address = {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  addressLine: string;
  city?: string;
  area?: string;
  note?: string | null;
  isDefault?: boolean;
};

export type CreateAddressPayload = {
  fullName: string;
  email?: string;
  phone: string;
  addressLine: string;
  note?: string;
};

export type AddressResponse = {
  code: number;
  success: boolean;
  message: string;
  data: Address;
};

export type AddressListResponse = {
  code: number;
  success: boolean;
  message: string;
  data: Address[];
};
