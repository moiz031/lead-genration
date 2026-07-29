export interface Lead {
  name: string;
  phone: string;
  website: string;
  websiteStatus: "No Website" | "Broken Website" | "Basic Landing Page";
  websiteExplanation: string;
  rating: number;
  reviewsCount: number;
  address: string;
  mapsUrl?: string;
  socials: {
    facebook?: string;
    instagram?: string;
    other?: string;
  };
}

export interface OutreachPitch {
  english: string;
  romanUrdu: string;
}

export interface SearchConfig {
  niche: string;
  city: string;
  minReviews: number;
  limit?: number;
}
