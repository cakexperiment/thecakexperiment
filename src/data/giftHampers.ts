import type { GiftHamperConfig } from '../types';

export interface HamperOption extends GiftHamperConfig {
  features?: string[];
}

export const DEFAULT_GIFT_HAMPER: HamperOption = {
  id: 'signature',
  name: 'Artisan Keepsake Gift Hamper',
  badge: 'Signature Celebration Box',
  tagline: 'Custom keepsake boxes crafted to order with personalized ribbon, calligraphy notes, and WhatsApp studio confirmation.',
  price: 1599,
  originalPrice: 1999,
  image: '/images/gift-hamper-poster.jpg',
  description:
    'Ornate floral keepsake box with 6–9 handcrafted nut chocolates, 1 jar French butter cookies & 1 jar royal savoury mixture — tailored to your occasion and delivered with handwritten notes.',
  includes: [
    '6–9 Handcrafted Nut Chocolates',
    '1 Jar French Butter Cookies',
    '1 Jar Royal Savoury Mixture',
    'Ornate Floral Keepsake Box',
    'Personalized Handwritten Card',
    'Satin Ribbon Gift Presentation'
  ],
  features: ['100% Handcrafted', 'Eggless & Freshly Made', 'Customizable Requirements', 'Pan-India Express Shipping'],
  whatsappNumber: '917397436722'
};

export const GIFT_HAMPERS: HamperOption[] = [DEFAULT_GIFT_HAMPER];

export const OCCASION_OPTIONS = [
  'Birthday Celebration',
  'Anniversary Milestone',
  'Festival & Festive Gifting',
  'Corporate & Client Appreciation',
  'Wedding & Engagement Favor',
  'Housewarming / New Beginnings',
  'Token of Love & Appreciation / Just Because'
];

export const RIBBON_OPTIONS = [
  { id: 'gold', name: 'Royal Gold & Ivory Ribbon', color: '#D4AF37' },
  { id: 'emerald', name: 'Regal Emerald Teal Ribbon', color: '#1A535C' },
  { id: 'burgundy', name: 'Crimson Burgundy Ribbon', color: '#A95768' }
];

export const STUDIO_WHATSAPP_NUMBER = '917397436722';
