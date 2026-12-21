export type CarCategory = 'الكل' | 'السيدان' | 'السيارات متعددة الاستخدامات SUV' | 'الهجينة HEV' | 'العائلية والفخمة';

export interface SpecGroup {
  groupNameAr: string;
  groupNameEn: string;
  items: { keyAr: string; keyEn: string; valueAr: string; valueEn: string }[];
}

export interface Car {
  id: string;
  nameAr: string;
  nameEn: string;
  brandAr: string;
  brandEn: string;
  model: string;
  category: CarCategory;
  price: number;
  pricePerMonth?: number;
  year: number;
  mileage: number; // in KM (0 for new)
  transmission: 'أوتوماتيك' | 'يدوي';
  fuelType: 'بنزين' | 'كهرباء' | 'هجين';
  bodyTypeAr: string;
  bodyTypeEn: string;
  engineAr: string;
  engineEn: string;
  drivetrainAr: string;
  drivetrainEn: string;
  locationAr: string;
  locationEn: string;
  conditionTagAr: string;
  conditionTagEn: string;
  seats: number;
  image: string;
  gallery: string[];
  featuresAr: string[];
  featuresEn: string[];
  specs: SpecGroup[];
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
  isNew?: boolean;
  descriptionAr: string;
  descriptionEn: string;
  createdAt?: string;
}

export interface FilterOptions {
  category: CarCategory;
  brand: string;
  transmission: string;
  fuelType: string;
  condition: string;
  minPrice: number;
  maxPrice: number;
  minYear: number;
  maxYear: number;
  searchQuery: string;
  sortBy: 'latest' | 'price-asc' | 'price-desc' | 'mileage-asc' | 'year-desc';
}

export interface ServiceItem {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  iconName: string;
  actionType: 'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing';
}

export interface BookingFormData {
  carId: string;
  carName: string;
  fullName: string;
  phone: string;
  email?: string;
  startDate: string;
  endDate?: string;
  pickupLocation: string;
  notes?: string;
}


export type ServiceActionType = ServiceItem['actionType'];

export interface BookingRequest {
  carId: string;
  fullName: string;
  phone: string;
  email?: string;
  startDate?: string;
  endDate?: string;
  pickupLocation: string;
  notes?: string;
}

export interface ServiceInquiryRequest {
  fullName: string;
  phone: string;
  location: string;
  actionType: ServiceActionType;
  date?: string;
  notes?: string;
}
