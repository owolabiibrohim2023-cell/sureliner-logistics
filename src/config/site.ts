export const siteConfig = {
  name: 'Sureliner Logistics',
  shortName: 'Sureliner',
  tagline: 'Reliable. Fast. Secure.',
  slogan: 'RELIABLE. FAST. SECURE.',
  brandMessage: 'YOUR PARCEL, OUR PRIORITY.',
  description:
    'From Nigeria to the world, we make international shipping, cargo delivery and logistics simpler, safer and more convenient.',
  address: {
    line1: 'Millenium Building, opposite NNPC Tower',
    line2: 'Central Business District',
    city: 'Abuja',
    state: 'Federal Capital Territory',
    postalCode: '900103',
    country: 'Nigeria',
    full: 'Millenium Building, opposite NNPC Tower, Central Business District, Abuja 900103, Federal Capital Territory, Nigeria',
  },
  phone: '0813 420 2759',
  phoneTel: '+2348134202759',
  email: 'surelinerco@gmail.com',
  whatsapp: 'https://wa.me/2348134202759',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sureliner+Logistics+Millenium+Building+opposite+NNPC+Tower+Central+Business+District+Abuja',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Sureliner+Logistics+Millenium+Building+opposite+NNPC+Tower+Central+Business+District+Abuja&output=embed',
  businessHours: [
    { day: 'Monday – Friday', hours: '8:00 AM – 6:00 PM' }, // Confirm with business
    { day: 'Saturday', hours: '9:00 AM – 4:00 PM' }, // Confirm with business
    { day: 'Sunday', hours: 'Closed' }, // Confirm with business
  ],
  social: {
    facebook: '#', // Add official account when confirmed
    instagram: '#', // Add official account when confirmed
    x: '#', // Add official account when confirmed
  },
} as const;

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Track Shipment', href: '/track-shipment' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Contact Us', href: '/contact' },
] as const;
