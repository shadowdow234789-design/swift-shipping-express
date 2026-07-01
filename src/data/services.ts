export interface ShippingService {
  id: string
  title: string
  client: string
  img: string
  tagline: string
  description: string[]
  features: string[]
  price: string
  priceNote: string
  transitTime: string
  coverage: string
  capacity: string
}

export const services: ShippingService[] = [
  {
    id: '01',
    title: 'Ocean Freight',
    client: 'FCL & LCL',
    img: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1600&h=900&fit=crop&q=80',
    tagline: 'Reliable container shipping across every major trade lane.',
    description: [
      'Our Ocean Freight service connects over 120 countries through partnerships with premier global carriers. Whether you need a full container load (FCL) or less-than-container load (LCL), we optimize routing, consolidate cargo, and manage every port clearance.',
      'From factory floor to final warehouse, our ocean team tracks each shipment in real time, negotiates the best vessel schedules, and handles all documentation — including Bills of Lading, customs declarations, and cargo insurance.',
    ],
    features: [
      'FCL and LCL shipping to 120+ countries',
      'Real-time container tracking & vessel monitoring',
      'Port-to-port and door-to-door delivery',
      'Customs documentation & clearance support',
      'Temperature-controlled reefers available',
      'Cargo insurance up to $2M per shipment',
    ],
    price: '$320',
    priceNote: 'per cubic meter, port-to-port',
    transitTime: '12-35 days',
    coverage: '120+ countries',
    capacity: '20ft / 40ft / 45ft containers',
  },
  {
    id: '02',
    title: 'Air Freight',
    client: 'Express & Standard',
    img: 'https://images.unsplash.com/photo-1436491865332-7a61a109db05?w=1600&h=900&fit=crop&q=80',
    tagline: 'Next-flight-out speed with white-glove handling.',
    description: [
      'When time is the priority, our Air Freight division delivers. With access to cargo space on over 80 airlines and dedicated charter options, we move your goods from any airport to any airport — often within 24-48 hours.',
      'Every air shipment is assigned a dedicated operations agent who monitors flight schedules, handles customs pre-clearance, and coordinates the final-mile ground transport. We specialize in time-critical cargo: electronics, pharmaceuticals, automotive parts, and perishables.',
    ],
    features: [
      'Next-flight-out and deferred options',
      'Access to 80+ airline cargo networks',
      'Door-to-airport and door-to-door service',
      'Dangerous goods (DG) certified handling',
      'Temperature-controlled pharma transport',
      'Real-time tracking with SMS alerts',
    ],
    price: '$4.80',
    priceNote: 'per kg, airport-to-airport',
    transitTime: '1-5 days',
    coverage: '200+ airports',
    capacity: 'Up to 20,000 kg per consignment',
  },
  {
    id: '03',
    title: 'Ground Transport',
    client: 'FTL & LTL',
    img: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1600&h=900&fit=crop&q=80',
    tagline: 'Full-truckload and less-than-truckload across North America.',
    description: [
      'Our Ground Transport network covers the entire continental United States, Canada, and Mexico with a vetted fleet of over 4,000 carriers. From a single pallet to a full 53-foot trailer, we match your freight to the right vehicle at the right price.',
      'Every route is optimized using our proprietary dispatch engine that factors in traffic, weather, weight restrictions, and delivery windows. Drivers are ELD-compliant, fully insured, and rated on every delivery.',
    ],
    features: [
      'FTL and LTL services across US, Canada, Mexico',
      'Network of 4,000+ vetted carriers',
      'Flatbed, reefer, dry van, and step-deck options',
      'GPS tracking with 15-minute updates',
      'Cross-border freight expertise (USMCA)',
      'Same-day and next-day delivery available',
    ],
    price: '$1.85',
    priceNote: 'per mile, FTL average',
    transitTime: '1-7 days',
    coverage: 'US, Canada, Mexico',
    capacity: 'Up to 45,000 lbs per truck',
  },
  {
    id: '04',
    title: 'Warehousing',
    client: 'Storage & Fulfillment',
    img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1600&h=900&fit=crop&q=80',
    tagline: 'Secure storage, inventory management, and order fulfillment.',
    description: [
      'With over 2 million square feet of bonded and non-bonded warehouse space across 12 strategic locations, we provide flexible storage solutions that scale with your business — from short-term overflow to long-term distribution centers.',
      'Our WMS (Warehouse Management System) integrates directly with your ERP or e-commerce platform for real-time inventory visibility, automated reorder alerts, and same-day pick-and-pack fulfillment.',
    ],
    features: [
      '2M+ sq ft across 12 strategic locations',
      'Bonded and temperature-controlled storage',
      'Pick, pack, and ship fulfillment',
      'Real-time WMS with ERP integrations',
      'Kitting, labeling, and repackaging services',
      'CCTV security, fire suppression, pest control',
    ],
    price: '$8.50',
    priceNote: 'per pallet, per month',
    transitTime: 'Same-day fulfillment',
    coverage: '12 US metro hubs',
    capacity: '2M+ sq ft total',
  },
  {
    id: '05',
    title: 'Customs Brokerage',
    client: 'Clearance & Compliance',
    img: 'https://images.unsplash.com/photo-1565891741441-64926e441838?w=1600&h=900&fit=crop&q=80',
    tagline: 'Licensed customs brokers ensuring smooth border crossings.',
    description: [
      'Navigating customs regulations is complex — one error can cost days and thousands in demurrage. Our licensed customs brokers handle every classification, valuation, and document requirement so your cargo clears fast, every time.',
      'We are C-TPAT certified and maintain direct EDI links with CBP, CBSA, and customs authorities in over 40 countries. From HS code classification to duty drawback claims, our compliance team keeps your supply chain moving.',
    ],
    features: [
      'Licensed customs brokers (US, CA, EU)',
      'HS code classification & valuation',
      'C-TPAT certified & EDI-linked to CBP',
      'Duty drawback & FTZ consultation',
      'Import/export license assistance',
      'Compliance auditing & risk assessment',
    ],
    price: '$125',
    priceNote: 'per entry, standard clearance',
    transitTime: '2-24 hours clearance',
    coverage: '40+ customs territories',
    capacity: 'Unlimited entries per month',
  },
  {
    id: '06',
    title: 'Express Courier',
    client: 'Door-to-Door',
    img: 'https://images.unsplash.com/photo-1616401784845-180882a9c43c?w=1600&h=900&fit=crop&q=80',
    tagline: 'Same-day and next-day door-to-door delivery worldwide.',
    description: [
      'Our Express Courier service is built for businesses that promise speed. From urgent documents to high-value parcels, we offer same-day local delivery, next-day national service, and 2-3 day international express — all with full tracking and signature confirmation.',
      'Each courier package is handled with premium care: shock-resistant packaging, temperature control when needed, and a dedicated customer service line for every shipment. We also offer white-glove delivery for fragile and high-value items.',
    ],
    features: [
      'Same-day, next-day, and 2-3 day options',
      'Full GPS tracking & signature capture',
      'Insurance up to $50,000 per parcel',
      'White-glove fragile item handling',
      'Scheduled recurring pickups available',
      'Dedicated account manager for VIP clients',
    ],
    price: '$18',
    priceNote: 'per parcel, national next-day',
    transitTime: 'Same day to 3 days',
    coverage: '220+ countries',
    capacity: 'Up to 150 lbs per parcel',
  },
]
