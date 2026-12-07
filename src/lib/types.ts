import type {
  Condition,
  DeliveryOption,
  EducationLevel,
  OrderStatus,
} from "./constants";

/** Timestamps are serialised to ISO strings at the server boundary. */
export type ISODate = string;

export type ProductStatus = "active" | "paused" | "sold" | "removed";

export type SellerSnippet = {
  uid: string;
  username: string;
  displayName: string;
  photoURL: string | null;
  ratingAvg: number;
  ratingCount: number;
};

export type Product = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  subcategory: string | null;
  brand: string | null;
  condition: Condition;
  isNew: boolean;
  price: number;
  originalPrice: number | null;
  quantity: number;
  city: string;
  university: string | null;
  educationLevel: EducationLevel | null;
  delivery: DeliveryOption;
  shippingCost: number;
  images: string[];
  sellerId: string;
  seller: SellerSnippet;
  status: ProductStatus;
  featured: boolean;
  views: number;
  favoritesCount: number;
  createdAt: ISODate;
  updatedAt: ISODate;
};

export type PublicProfile = {
  uid: string;
  username: string;
  displayName: string;
  photoURL: string | null;
  university: string | null;
  city: string | null;
  bio: string | null;
  createdAt: ISODate;
  ratingAvg: number;
  ratingCount: number;
  salesCount: number;
  suspended?: boolean;
};

export type OrderItem = {
  productId: string;
  title: string;
  image: string | null;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  buyerId: string;
  sellerId: string;
  buyer: { displayName: string; username: string };
  seller: { displayName: string; username: string };
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  fulfillment: "envio" | "en_persona";
  paymentMethod: "offline" | "online";
  paymentStatus: "offline" | "pending" | "paid" | "refunded";
  status: OrderStatus;
  shippingAddress: string | null;
  note: string | null;
  statusHistory: { status: OrderStatus; at: ISODate; by: string }[];
  reviewed: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
};

export type Review = {
  id: string;
  orderId: string;
  sellerId: string;
  buyerId: string;
  buyer: { displayName: string; photoURL: string | null; username: string };
  seller: { displayName: string; username: string };
  rating: number;
  comment: string;
  createdAt: ISODate;
};

export type Report = {
  id: string;
  reporterId: string;
  targetType: "product" | "user";
  targetId: string;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: ISODate;
};

export type ProductFilters = {
  q?: string;
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string[];
  city?: string;
  university?: string;
  level?: string;
  type?: "nuevo" | "segunda-mano";
  minRating?: number;
  deals?: boolean;
  sort?: string;
  limit?: number;
};
