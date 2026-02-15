
import { Property } from './types';

/**
 * INITIAL WHATSAPP CONFIGURATION
 */
export const INITIAL_WHATSAPP_NUMBER = "919876543210"; 

/**
 * INITIAL OFFICE & CONTACT DETAILS
 */
export const INITIAL_OFFICE_DETAILS = {
  companyName: "EstateVision AI",
  logo: "", // Base64 or URL for the company logo
  address: "123 Real Estate Plaza, MG Road, Bangalore, Karnataka - 560001",
  phone: "+91 98765 43210",
  email: "contact@estatevision.ai",
  officeHours: "Mon - Sat: 9:00 AM - 7:00 PM"
};

/**
 * INITIAL DATA
 * These properties are loaded by default. 
 */
export const INITIAL_PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Golden Horizon Acres',
    description: 'Beautiful level plot perfect for a luxury residential villa. Located in the fast-growing northern suburbs.',
    price: 4500000,
    area: '5000 sq.ft',
    location: 'North Hill, Bangalore',
    coordinates: { lat: 13.0851, lng: 77.5550 },
    image: 'https://picsum.photos/seed/plot1/800/600',
    type: 'Plot',
    isAvailable: true,
  },
  {
    id: '2',
    title: 'Emerald Valley Farmland',
    description: 'Fertile land suitable for organic farming or eco-resort development. Features a natural spring.',
    price: 12500000,
    area: '2.5 Acres',
    location: 'Valley View, Mysore Road',
    coordinates: { lat: 12.9141, lng: 77.4852 },
    image: 'https://picsum.photos/seed/land1/800/600',
    type: 'Land',
    isAvailable: true,
  }
];
