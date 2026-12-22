export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  isDemo: boolean;
  parentId?: string | null;
  _count?: {
    products: number;
  };
};

export type ProductVariant = {
  id: string;
  name: string;
  sku: string;
  pricePaise: number;
  comparePaise?: number | null;
  stockQty: number;
  isActive: boolean;
};

export type ProductImage = {
  id: string;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  brand?: string | null;
  description?: string | null;
  pricePaise: number;
  comparePaise?: number | null;
  unitLabel: string;
  stockQty: number;
  lowStockAt?: number;
  imageUrl?: string | null;
  isDemo: boolean;
  isFeatured?: boolean;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  variants?: ProductVariant[];
  images?: ProductImage[];
  reviewStats?: {
    averageRating: number | null;
    reviewCount: number;
  };
};

export type CartItem = {
  id: string;
  quantity: number;
  productId: string;
  variantId?: string | null;
  variant?: {
    id: string;
    name: string;
    sku: string;
    pricePaise: number;
    stockQty: number;
  } | null;
  product: {
    id: string;
    name: string;
    pricePaise: number;
    unitLabel?: string;
    stockQty: number;
    isDemo: boolean;
  };
};

export type Cart = {
  id: string;
  items: CartItem[];
};

export type CheckoutConfig = {
  deliveryEnabled: boolean;
  upiEnabled: boolean;
  razorpayEnabled: boolean;
  upiQrImageUrl: string | null;
  deliveryChargePaise: number | null;
  minimumOrderPaise: number;
  freeDeliveryAbovePaise: number | null;
  estimatedDeliveryText: string | null;
  pickupEnabled: boolean;
  serviceablePincodes: string[];
  payAtStoreEnabled: boolean;
};

export type OrderItem = {
  id: string;
  productId: string;
  productName: string;
  unitLabel?: string | null;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
};

export type OrderEvent = {
  id: string;
  status: string;
  note?: string | null;
  createdAt: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotalPaise: number;
  deliveryPaise: number;
  discountPaise: number;
  totalPaise: number;
  notes?: string | null;
  createdAt: string;
  items: OrderItem[];
  events?: OrderEvent[];
  refunds?: Array<{
    id: string;
    amountPaise: number;
    status: string;
    reason?: string | null;
    createdAt: string;
  }>;
};

export type StorePolicies = {
  privacyPolicyText: string | null;
  termsText: string | null;
  shippingPolicyText: string | null;
  returnPolicyText: string | null;
  refundPolicyText: string | null;
  updatedAt: string | null;
};
