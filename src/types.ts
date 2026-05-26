export interface Product {
  id: string;
  name: string;
  category: "woodcarving" | "3d_mostacilla"; /* Tallado en Madera o Impresión 3D con Mostacilla */
  subCategory: "mask" | "animal" | "sculpture" | "vessel";
  description: string;
  longDescription: string;
  spritualMeaning: string; /* Significado espiritual ancestral */
  material: string; /* Sauce, Madera de Urbe, PLA Biodegradable, Mostacilla Checa de Vidrio, etc. */
  price: number; /* In COP */
  image: string; /* Aesthetic placeholder using SVG and nice patterns */
  rating: number;
  artisan: string; /* Sibundoy artisan who created this, e.g. "Taita Benjamín Jacanamijoy" */
  familyGroup: string; /* e.g. "Familia Jacanamijoy Kamëntsá" */
  dimensions: string; /* e.g. "35 cm x 20 cm x 15 cm" */
  weight: string; /* e.g. "800g" */
  isUnique: boolean;
  stock: number;
}

export interface FavoriteItem {
  productId: string;
}

export interface ShippingAddress {
  id: string;
  fullName: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  streetAddress: string;
  zipCode: string;
  isDefault: boolean;
}

export type TrackStatus = "received" | "preparing" | "shipped_regional" | "in_transit_national" | "in_customs" | "delivered";

export interface OrderLog {
  status: TrackStatus;
  date: string;
  time: string;
  location: string;
  description: string;
}

export interface Order {
  id: string;
  date: string;
  items: {
    product: Product;
    quantity: number;
  }[];
  shippingAddress: ShippingAddress;
  shippingMethod: "national_ground" | "national_air" | "international_standard" | "international_express";
  shippingCost: number;
  totalCost: number;
  paymentMethod: "nequi" | "credit_card" | "pse" | "paypal" | "efecty";
  trackingCode: string;
  trackingLogs: OrderLog[];
  currentStatus: TrackStatus;
  estimatedDeliveryDate: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  content: string;
  timestamp: string;
  productId?: string;
  productName?: string;
}
