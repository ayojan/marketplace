export type UserRole = 'customer' | 'vendor' | 'admin';

export interface User {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  role: UserRole;
  avatar_url?: string | null;
}

export interface ServiceCategory {
  id: number;
  name: string;
  slug?: string;
}

export interface Vendor {
  id: number;
  business_name: string;
  description?: string;
  location?: string;
  category?: string;
  service_category?: string;
  primary_category?: { id: number; name: string; slug?: string } | null;
  average_rating?: number | string;
  reviews_count?: number;
  total_reviews?: number;
  verified?: boolean;
  is_verified?: boolean;
  avatar_url?: string | null;
  cover_image_url?: string | null;
  profile_image_url?: string | null;
  image?: string | null;
  services_count?: number;
  phone?: string;
  website?: string;
}

export interface ServiceImage {
  id: number;
  url: string;
  is_primary?: boolean;
  title?: string;
}

export interface Service {
  id: number;
  title?: string;
  name?: string;
  description?: string;
  price?: number | string;
  base_price?: number | string;
  pricing_type?: string;
  category?: string;
  location?: string;
  vendor_id?: number;
  vendor_name?: string;
  average_rating?: number;
  images?: ServiceImage[];
  primary_image_url?: string | null;
}

export interface PortfolioItem {
  id: number;
  title: string;
  description?: string;
  category?: string;
  featured?: boolean;
  cover_image_url?: string | null;
  primary_image_url?: string | null;
  images?: { id: number; url: string }[];
}

export interface Review {
  id: number;
  rating: number;
  comment?: string;
  title?: string;
  reviewer_name?: string;
  user_name?: string;
  vendor_response?: string;
  created_at?: string;
}

export interface BookingMessage {
  id: number;
  body?: string;
  content?: string;
  message?: string;
  sender_name?: string;
  sender_id?: number;
  user_id?: number;
  created_at?: string;
}

export interface Booking {
  id: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected' | string;
  event_date?: string;
  booking_date?: string;
  event_type?: string;
  start_time?: string;
  end_time?: string;
  event_location?: string;
  notes?: string;
  total_amount?: number | string;
  service_id?: number;
  vendor_id?: number;
  service?: Service;
  vendor?: Vendor;
  service_name?: string;
  vendor_name?: string;
  customer_name?: string;
  created_at?: string;
}

export interface AvailabilitySlot {
  id: number;
  date?: string;
  start_time?: string;
  end_time?: string;
  is_available?: boolean;
  status?: string;
  notes?: string;
}

export interface ChecklistItem {
  id: number;
  title: string;
  completed: boolean;
  category?: string;
  due_date?: string;
}

export interface FavoriteItem {
  id: number;
  vendor_id?: number;
  vendor?: Vendor;
}

export interface InAppNotification {
  id: number;
  title?: string;
  message?: string;
  body?: string;
  read?: boolean;
  read_at?: string | null;
  created_at?: string;
}

export interface AuthResponse {
  token?: string;
  access_token?: string;
  user?: User;
  message?: string;
}
