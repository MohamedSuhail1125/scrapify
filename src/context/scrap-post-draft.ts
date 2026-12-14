import type { ImagePickerAsset } from 'expo-image-picker';

export type PickupAddress = {
  building: string;
  street: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number | null;
  longitude: number | null;
};

export type ScrapPostDraft = {
  categories: string[];
  subcategories: string[];
  otherCategory: string;
  otherSubcategory: string;
  quantity: string;
  expectedPrice: string;
  remarks: string;
  photos: ImagePickerAsset[];
  video: ImagePickerAsset | null;
  pickupAddress?: PickupAddress;
};

// In-memory draft shared by the Post Scrap and Pickup Address routes.
// The backend will replace this temporary storage when API integration is added.
let currentScrapPostDraft: ScrapPostDraft | null = null;

export function saveScrapPostDraft(draft: ScrapPostDraft) {
  currentScrapPostDraft = draft;
}

export function getScrapPostDraft() {
  return currentScrapPostDraft;
}

export function savePickupAddress(address: PickupAddress) {
  if (currentScrapPostDraft) {
    currentScrapPostDraft = {
      ...currentScrapPostDraft,
      pickupAddress: address,
    };
  }
}

export function clearScrapPostDraft() {
  currentScrapPostDraft = null;
}
