
export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  area: string;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  image: string;
  dimensionsImage?: string;
  type: 'Plot' | 'Land' | 'Commercial';
  isAvailable: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
  sources?: GroundingSource[];
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}