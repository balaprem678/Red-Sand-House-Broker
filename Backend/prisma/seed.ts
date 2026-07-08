import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed dummy data...');

  // 1. Clear existing data (optional, but good for a fresh start during development)
  console.log('Cleaning up existing data...');
  await prisma.inquiry.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users
  console.log('Creating users...');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const user1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: hashedPassword,
      phone: '9876543210',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      password: hashedPassword,
      phone: '9123456789',
    },
  });

  // 3. Create Properties
  console.log('Creating properties...');
const property1 = await prisma.property.create({
  data: {
    title: "2 BHK Apartment in Madhapur",
    description: "Modern apartment near IT corridor with excellent amenities.",
    property_type: "apartment",
    listing_type: "sale",
    price: 6500000,
    bedrooms: 2,
    bathrooms: 2,
    area_sqft: 1250,
    city: "Hyderabad",
    locality: "Madhapur",
    address: "Madhapur, Hyderabad",
    latitude: 17.4483,
    longitude: 78.3915,
    amenities: ["Lift", "Gym", "Parking", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688"],
    is_active: true,
    views_count: 120,
    userId: user1.id,
  },
});

const property2 = await prisma.property.create({
  data: {
    title: "3 BHK Apartment in Gachibowli",
    description: "Premium gated community apartment with world-class facilities.",
    property_type: "apartment",
    listing_type: "sale",
    price: 9800000,
    bedrooms: 3,
    bathrooms: 3,
    area_sqft: 1750,
    city: "Hyderabad",
    locality: "Gachibowli",
    address: "Gachibowli, Hyderabad",
    latitude: 17.4401,
    longitude: 78.3489,
    amenities: ["Gym", "Swimming Pool", "Security", "Lift"],
    images: ["https://images.unsplash.com/photo-1494526585095-c41746248156"],
    is_active: true,
    views_count: 150,
    userId: user2.id,
  },
});

const property3 = await prisma.property.create({
  data: {
    title: "3 BHK Apartment in Uppal",
    description: "Spacious apartment in Uppal with easy access to all amenities.",
    property_type: "apartment",
    listing_type: "sale",
    price: 7200000,
    bedrooms: 3,
    bathrooms: 2,
    area_sqft: 1450,
    city: "Hyderabad",
    locality: "Uppal",
    address: "Uppal, Hyderabad",
    latitude: 17.4054,
    longitude: 78.5572,
    amenities: ["Lift", "Parking", "Power Backup", "Security"],
    images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"],
    is_active: true,
    views_count: 90,
    userId: user1.id,
  },
});

const property4 = await prisma.property.create({
  data: {
    title: "2 BHK Apartment in Nallagandla",
    description: "Modern apartment with all amenities suitable for small families.",
    property_type: "apartment",
    listing_type: "rent",
    price: 35000,
    bedrooms: 2,
    bathrooms: 2,
    area_sqft: 1150,
    city: "Hyderabad",
    locality: "Nallagandla",
    address: "Nallagandla, Hyderabad",
    latitude: 17.4812,
    longitude: 78.3231,
    amenities: ["Gym", "Swimming Pool", "Security", "Parking"],
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267"],
    is_active: true,
    views_count: 75,
    userId: user2.id,
  },
});

const property5 = await prisma.property.create({
  data: {
    title: "Luxury 4 BHK Apartment in Kondapur",
    description: "Premium apartment in Kondapur with luxurious amenities and security.",
    property_type: "apartment",
    listing_type: "sale",
    price: 11200000,
    bedrooms: 4,
    bathrooms: 4,
    area_sqft: 2100,
    city: "Hyderabad",
    locality: "Kondapur",
    address: "Kondapur, Hyderabad",
    latitude: 17.4728,
    longitude: 78.3456,
    amenities: ["Gym", "Swimming Pool", "Lift", "Security", "Power Backup", "Club House"],
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750"],
    is_active: true,
    views_count: 180,
    userId: user1.id,
  },
});

const property6 = await prisma.property.create({
  data: {
    title: "Luxury Apartment in Nanakramguda",
    description: "High-end apartment with panoramic city views and premium amenities.",
    property_type: "apartment",
    listing_type: "sale",
    price: 13500000,
    bedrooms: 3,
    bathrooms: 3,
    area_sqft: 1900,
    city: "Hyderabad",
    locality: "Nanakramguda",
    address: "Nanakramguda, Hyderabad",
    latitude: 17.4538,
    longitude: 78.3628,
    amenities: ["Gym", "Swimming Pool", "Lift", "Security", "Parking", "Jacuzzi"],
    images: ["https://images.unsplash.com/photo-1560185893-a55cbc8c57e8"],
    is_active: true,
    views_count: 200,
    userId: user2.id,
  },
});

const property7 = await prisma.property.create({
  data: {
    title: "Luxury Villa in Jubilee Hills",
    description: "Independent luxury villa with private swimming pool and garden.",
    property_type: "villa",
    listing_type: "sale",
    price: 45000000,
    bedrooms: 5,
    bathrooms: 5,
    area_sqft: 5200,
    city: "Hyderabad",
    locality: "Jubilee Hills",
    address: "Road No 45, Jubilee Hills, Hyderabad",
    latitude: 17.4310,
    longitude: 78.4080,
    amenities: ["Pool", "Garden", "Security", "Gym", "Parking"],
    images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"],
    is_active: true,
    views_count: 300,
    userId: user1.id,
  },
});

const property8 = await prisma.property.create({
  data: {
    title: "Villa for Rent in Kompally",
    description: "Spacious family villa available for rent with garden and parking.",
    property_type: "villa",
    listing_type: "rent",
    price: 90000,
    bedrooms: 4,
    bathrooms: 4,
    area_sqft: 3400,
    city: "Hyderabad",
    locality: "Kompally",
    address: "Kompally, Hyderabad",
    latitude: 17.5420,
    longitude: 78.4840,
    amenities: ["Garden", "Parking", "Power Backup", "Security"],
    images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c"],
    is_active: true,
    views_count: 210,
    userId: user2.id,
  },
});

const property9 = await prisma.property.create({
  data: {
    title: "Modern Villa in Kompally",
    description: "Contemporary villa with modern amenities and spacious interiors.",
    property_type: "villa",
    listing_type: "sale",
    price: 32000000,
    bedrooms: 4,
    bathrooms: 4,
    area_sqft: 3800,
    city: "Hyderabad",
    locality: "Kompally",
    address: "Kompally, Hyderabad",
    latitude: 17.5440,
    longitude: 78.4820,
    amenities: ["Garden", "Parking", "Security", "Power Backup", "Club House"],
    images: ["https://images.unsplash.com/photo-1592595896616-c37162298647"],
    is_active: true,
    views_count: 170,
    userId: user1.id,
  },
});

const property10 = await prisma.property.create({
  data: {
    title: "Premium Villa in Banjara Hills",
    description: "Luxury villa in prime location with all high-end amenities.",
    property_type: "villa",
    listing_type: "sale",
    price: 52000000,
    bedrooms: 6,
    bathrooms: 6,
    area_sqft: 6000,
    city: "Hyderabad",
    locality: "Banjara Hills",
    address: "Road No 12, Banjara Hills, Hyderabad",
    latitude: 17.4150,
    longitude: 78.4450,
    amenities: ["Pool", "Garden", "Security", "Gym", "Private Theater"],
    images: ["https://images.unsplash.com/photo-1613490493576-7fde63acd811"],
    is_active: true,
    views_count: 350,
    userId: user2.id,
  },
});

const property11 = await prisma.property.create({
  data: {
    title: "Premium Villa in Financial District",
    description: "Luxury villa located in Hyderabad's Financial District with pool.",
    property_type: "villa",
    listing_type: "sale",
    price: 48000000,
    bedrooms: 5,
    bathrooms: 5,
    area_sqft: 4900,
    city: "Hyderabad",
    locality: "Financial District",
    address: "Financial District, Hyderabad",
    latitude: 17.4350,
    longitude: 78.3550,
    amenities: ["Pool", "Garden", "Security", "Gym", "Parking"],
    images: ["https://images.unsplash.com/photo-1580587771525-78b9dba3b914"],
    is_active: true,
    views_count: 280,
    userId: user1.id,
  },
});

const property12 = await prisma.property.create({
  data: {
    title: "Luxury Villa with Pool in Mokila",
    description: "Premium villa with swimming pool in Mokila's gated community.",
    property_type: "villa",
    listing_type: "sale",
    price: 56000000,
    bedrooms: 5,
    bathrooms: 6,
    area_sqft: 5800,
    city: "Hyderabad",
    locality: "Mokila",
    address: "Mokila, Hyderabad",
    latitude: 17.3820,
    longitude: 78.2850,
    amenities: ["Pool", "Garden", "Club House", "Security", "Gym", "Tennis Court"],
    images: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"],
    is_active: true,
    views_count: 195,
    userId: user2.id,
  },
});

const property13 = await prisma.property.create({
  data: {
    title: "Independent House in Kukatpally",
    description: "Ready to move house in Kukatpally with all basic amenities.",
    property_type: "house",
    listing_type: "sale",
    price: 12500000,
    bedrooms: 3,
    bathrooms: 3,
    area_sqft: 2200,
    city: "Hyderabad",
    locality: "Kukatpally",
    address: "KPHB Colony, Kukatpally, Hyderabad",
    latitude: 17.4930,
    longitude: 78.3990,
    amenities: ["Parking", "Terrace", "Security"],
    images: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994"],
    is_active: true,
    views_count: 95,
    userId: user1.id,
  },
});

const property14 = await prisma.property.create({
  data: {
    title: "House for Rent in Miyapur",
    description: "Affordable independent house available for rent in Miyapur.",
    property_type: "house",
    listing_type: "rent",
    price: 30000,
    bedrooms: 2,
    bathrooms: 2,
    area_sqft: 1500,
    city: "Hyderabad",
    locality: "Miyapur",
    address: "Miyapur, Hyderabad",
    latitude: 17.4960,
    longitude: 78.3560,
    amenities: ["Parking", "Security"],
    images: ["https://images.unsplash.com/photo-1570129477492-45c003edd2be"],
    is_active: true,
    views_count: 65,
    userId: user2.id,
  },
});

const property15 = await prisma.property.create({
  data: {
    title: "Duplex House in Miyapur",
    description: "Spacious duplex house with modern interiors in Miyapur.",
    property_type: "house",
    listing_type: "sale",
    price: 18500000,
    bedrooms: 4,
    bathrooms: 4,
    area_sqft: 2800,
    city: "Hyderabad",
    locality: "Miyapur",
    address: "Miyapur, Hyderabad",
    latitude: 17.4980,
    longitude: 78.3540,
    amenities: ["Parking", "Garden", "Terrace", "Security"],
    images: ["https://images.unsplash.com/photo-1576941089067-2de3c901e126"],
    is_active: true,
    views_count: 110,
    userId: user1.id,
  },
});

const property16 = await prisma.property.create({
  data: {
    title: "Independent House in Manikonda",
    description: "Beautiful independent house in growing locality of Manikonda.",
    property_type: "house",
    listing_type: "sale",
    price: 16500000,
    bedrooms: 4,
    bathrooms: 3,
    area_sqft: 2400,
    city: "Hyderabad",
    locality: "Manikonda",
    address: "Manikonda, Hyderabad",
    latitude: 17.4135,
    longitude: 78.3830,
    amenities: ["Parking", "Garden", "Security", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83"],
    is_active: true,
    views_count: 130,
    userId: user2.id,
  },
});

const property17 = await prisma.property.create({
  data: {
    title: "Family House in LB Nagar",
    description: "Spacious family house in LB Nagar with all amenities.",
    property_type: "house",
    listing_type: "sale",
    price: 9500000,
    bedrooms: 3,
    bathrooms: 2,
    area_sqft: 1900,
    city: "Hyderabad",
    locality: "LB Nagar",
    address: "LB Nagar, Hyderabad",
    latitude: 17.3476,
    longitude: 78.5608,
    amenities: ["Parking", "Security", "Terrace"],
    images: ["https://images.unsplash.com/photo-1564013799919-ab600027ffc6"],
    is_active: true,
    views_count: 85,
    userId: user1.id,
  },
});

const property18 = await prisma.property.create({
  data: {
    title: "Independent Duplex House in Alwal",
    description: "Premium duplex house in Alwal with excellent ventilation.",
    property_type: "house",
    listing_type: "sale",
    price: 14500000,
    bedrooms: 4,
    bathrooms: 4,
    area_sqft: 2600,
    city: "Hyderabad",
    locality: "Alwal",
    address: "Alwal, Hyderabad",
    latitude: 17.5036,
    longitude: 78.5503,
    amenities: ["Parking", "Garden", "Security", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1574362848149-11496d93a7c7"],
    is_active: true,
    views_count: 140,
    userId: user2.id,
  },
});

const property19 = await prisma.property.create({
  data: {
    title: "Residential Plot in Shamshabad",
    description: "HMDA approved residential plot in Shamshabad near airport.",
    property_type: "plot",
    listing_type: "sale",
    price: 5500000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 2400,
    city: "Hyderabad",
    locality: "Shamshabad",
    address: "Shamshabad, Hyderabad",
    latitude: 17.2550,
    longitude: 78.3990,
    amenities: ["Road Access"],
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef"],
    is_active: true,
    views_count: 70,
    userId: user1.id,
  },
});

const property20 = await prisma.property.create({
  data: {
    title: "Corner Plot in Adibatla",
    description: "Prime corner plot ideal for investment in Adibatla.",
    property_type: "plot",
    listing_type: "sale",
    price: 4200000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 1800,
    city: "Hyderabad",
    locality: "Adibatla",
    address: "Adibatla, Hyderabad",
    latitude: 17.2350,
    longitude: 78.5410,
    amenities: ["Road Access", "Electricity"],
    images: ["https://images.unsplash.com/photo-1441974231531-c6227db76b6e"],
    is_active: true,
    views_count: 55,
    userId: user2.id,
  },
});

const property21 = await prisma.property.create({
  data: {
    title: "Residential Plot in Tellapur",
    description: "Premium residential plot in Tellapur with all approvals.",
    property_type: "plot",
    listing_type: "sale",
    price: 7800000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 3600,
    city: "Hyderabad",
    locality: "Tellapur",
    address: "Tellapur, Hyderabad",
    latitude: 17.4840,
    longitude: 78.2960,
    amenities: ["Road Access", "Electricity", "Water Connection"],
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef"],
    is_active: true,
    views_count: 60,
    userId: user1.id,
  },
});

const property22 = await prisma.property.create({
  data: {
    title: "Open Plot in Patancheru",
    description: "Open plot available in Patancheru for residential construction.",
    property_type: "plot",
    listing_type: "sale",
    price: 3800000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 1500,
    city: "Hyderabad",
    locality: "Patancheru",
    address: "Patancheru, Hyderabad",
    latitude: 17.5300,
    longitude: 78.2630,
    amenities: ["Road Access"],
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef"],
    is_active: true,
    views_count: 45,
    userId: user2.id,
  },
});

const property23 = await prisma.property.create({
  data: {
    title: "Residential Plot in Bachupally",
    description: "Well-located residential plot in Bachupally with all facilities.",
    property_type: "plot",
    listing_type: "sale",
    price: 6300000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 3000,
    city: "Hyderabad",
    locality: "Bachupally",
    address: "Bachupally, Hyderabad",
    latitude: 17.5450,
    longitude: 78.3830,
    amenities: ["Road Access", "Electricity", "Water"],
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef"],
    is_active: true,
    views_count: 80,
    userId: user1.id,
  },
});

const property24 = await prisma.property.create({
  data: {
    title: "Commercial Office Space in HITEC City",
    description: "Grade A commercial office space in Hyderabad's IT hub.",
    property_type: "commercial",
    listing_type: "rent",
    price: 180000,
    bedrooms: 0,
    bathrooms: 2,
    area_sqft: 4200,
    city: "Hyderabad",
    locality: "HITEC City",
    address: "Cyber Towers, HITEC City, Hyderabad",
    latitude: 17.4435,
    longitude: 78.3772,
    amenities: ["Lift", "Power Backup", "Parking", "Central AC"],
    images: ["https://images.unsplash.com/photo-1497366754035-f200968a6e72"],
    is_active: true,
    views_count: 260,
    userId: user1.id,
  },
});

const property25 = await prisma.property.create({
  data: {
    title: "Retail Shop in Banjara Hills",
    description: "Prime retail shop in Banjara Hills with high footfall.",
    property_type: "commercial",
    listing_type: "sale",
    price: 24000000,
    bedrooms: 0,
    bathrooms: 1,
    area_sqft: 1800,
    city: "Hyderabad",
    locality: "Banjara Hills",
    address: "Road No 12, Banjara Hills, Hyderabad",
    latitude: 17.4120,
    longitude: 78.4480,
    amenities: ["Parking", "Security", "Signage"],
    images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"],
    is_active: true,
    views_count: 310,
    userId: user2.id,
  },
});

const property26 = await prisma.property.create({
  data: {
    title: "Commercial Building in Begumpet",
    description: "Commercial building in prime location of Begumpet.",
    property_type: "commercial",
    listing_type: "sale",
    price: 45000000,
    bedrooms: 0,
    bathrooms: 6,
    area_sqft: 8500,
    city: "Hyderabad",
    locality: "Begumpet",
    address: "Begumpet, Hyderabad",
    latitude: 17.4360,
    longitude: 78.4750,
    amenities: ["Lift", "Parking", "Security", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1497366216548-37526070297c"],
    is_active: true,
    views_count: 160,
    userId: user1.id,
  },
});

const property27 = await prisma.property.create({
  data: {
    title: "Commercial Showroom in Ameerpet",
    description: "Retail showroom space available in busy Ameerpet market.",
    property_type: "commercial",
    listing_type: "rent",
    price: 95000,
    bedrooms: 0,
    bathrooms: 2,
    area_sqft: 2200,
    city: "Hyderabad",
    locality: "Ameerpet",
    address: "Ameerpet, Hyderabad",
    latitude: 17.4350,
    longitude: 78.4460,
    amenities: ["Parking", "Security", "Signage", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"],
    is_active: true,
    views_count: 140,
    userId: user2.id,
  },
});

const property28 = await prisma.property.create({
  data: {
    title: "Office Space in Madhapur",
    description: "Prime office space available in Madhapur IT corridor.",
    property_type: "commercial",
    listing_type: "sale",
    price: 32000000,
    bedrooms: 0,
    bathrooms: 4,
    area_sqft: 5800,
    city: "Hyderabad",
    locality: "Madhapur",
    address: "Madhapur, Hyderabad",
    latitude: 17.4483,
    longitude: 78.3915,
    amenities: ["Lift", "Power Backup", "Parking", "Cafeteria"],
    images: ["https://images.unsplash.com/photo-1497366754035-f200968a6e72"],
    is_active: true,
    views_count: 230,
    userId: user1.id,
  },
});

const property29 = await prisma.property.create({
  data: {
    title: "Commercial Retail Space in Secunderabad",
    description: "Premium retail space in Secunderabad's commercial district.",
    property_type: "commercial",
    listing_type: "sale",
    price: 38000000,
    bedrooms: 0,
    bathrooms: 3,
    area_sqft: 4500,
    city: "Hyderabad",
    locality: "Secunderabad",
    address: "Secunderabad, Hyderabad",
    latitude: 17.4399,
    longitude: 78.4983,
    amenities: ["Parking", "Security", "Signage", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"],
    is_active: true,
    views_count: 190,
    userId: user2.id,
  },
});

const property30 = await prisma.property.create({
  data: {
    title: "Luxury 5 BHK Apartment in Banjara Hills",
    description: "Ultra-luxury apartment in Banjara Hills with panoramic views.",
    property_type: "apartment",
    listing_type: "sale",
    price: 28000000,
    bedrooms: 5,
    bathrooms: 5,
    area_sqft: 3200,
    city: "Hyderabad",
    locality: "Banjara Hills",
    address: "Road No 10, Banjara Hills, Hyderabad",
    latitude: 17.4140,
    longitude: 78.4420,
    amenities: ["Gym", "Swimming Pool", "Lift", "Security", "Power Backup", "Jacuzzi", "Club House"],
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750"],
    is_active: true,
    views_count: 250,
    userId: user1.id,
  },
});
const property31 = await prisma.property.create({
  data: {
    title: "Residential Plot in Tellapur",
    description: "Premium residential plot in Tellapur with all approvals.",
    property_type: "plot",
    listing_type: "sale",
    price: 7800000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 3600,
    city: "Hyderabad",
    locality: "Tellapur",
    address: "Tellapur, Hyderabad",
    latitude: 17.4840,
    longitude: 78.2960,
    amenities: ["Road Access", "Electricity", "Water Connection"],
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef"],
    is_active: true,
    views_count: 60,
    userId: user1.id,
  },
});

const property32 = await prisma.property.create({
  data: {
    title: "Open Plot in Patancheru",
    description: "Open plot available in Patancheru for residential construction.",
    property_type: "plot",
    listing_type: "sale",
    price: 3800000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 1500,
    city: "Hyderabad",
    locality: "Patancheru",
    address: "Patancheru, Hyderabad",
    latitude: 17.5300,
    longitude: 78.2630,
    amenities: ["Road Access"],
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef"],
    is_active: true,
    views_count: 45,
    userId: user2.id,
  },
});

const property33 = await prisma.property.create({
  data: {
    title: "Residential Plot in Bachupally",
    description: "Well-located residential plot in Bachupally with all facilities.",
    property_type: "plot",
    listing_type: "sale",
    price: 6300000,
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: 3000,
    city: "Hyderabad",
    locality: "Bachupally",
    address: "Bachupally, Hyderabad",
    latitude: 17.5450,
    longitude: 78.3830,
    amenities: ["Road Access", "Electricity", "Water"],
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef"],
    is_active: true,
    views_count: 80,
    userId: user1.id,
  },
});

const property34 = await prisma.property.create({
  data: {
    title: "Commercial Office Space in HITEC City",
    description: "Grade A commercial office space in Hyderabad's IT hub.",
    property_type: "commercial",
    listing_type: "rent",
    price: 180000,
    bedrooms: 0,
    bathrooms: 2,
    area_sqft: 4200,
    city: "Hyderabad",
    locality: "HITEC City",
    address: "Cyber Towers, HITEC City, Hyderabad",
    latitude: 17.4435,
    longitude: 78.3772,
    amenities: ["Lift", "Power Backup", "Parking", "Central AC"],
    images: ["https://images.unsplash.com/photo-1497366754035-f200968a6e72"],
    is_active: true,
    views_count: 260,
    userId: user1.id,
  },
});

const property35 = await prisma.property.create({
  data: {
    title: "Retail Shop in Banjara Hills",
    description: "Prime retail shop in Banjara Hills with high footfall.",
    property_type: "commercial",
    listing_type: "sale",
    price: 24000000,
    bedrooms: 0,
    bathrooms: 1,
    area_sqft: 1800,
    city: "Hyderabad",
    locality: "Banjara Hills",
    address: "Road No 12, Banjara Hills, Hyderabad",
    latitude: 17.4120,
    longitude: 78.4480,
    amenities: ["Parking", "Security", "Signage"],
    images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"],
    is_active: true,
    views_count: 310,
    userId: user2.id,
  },
});

const property36 = await prisma.property.create({
  data: {
    title: "Commercial Building in Begumpet",
    description: "Commercial building in prime location of Begumpet.",
    property_type: "commercial",
    listing_type: "sale",
    price: 45000000,
    bedrooms: 0,
    bathrooms: 6,
    area_sqft: 8500,
    city: "Hyderabad",
    locality: "Begumpet",
    address: "Begumpet, Hyderabad",
    latitude: 17.4360,
    longitude: 78.4750,
    amenities: ["Lift", "Parking", "Security", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1497366216548-37526070297c"],
    is_active: true,
    views_count: 160,
    userId: user1.id,
  },
});

const property37 = await prisma.property.create({
  data: {
    title: "Commercial Showroom in Ameerpet",
    description: "Retail showroom space available in busy Ameerpet market.",
    property_type: "commercial",
    listing_type: "rent",
    price: 95000,
    bedrooms: 0,
    bathrooms: 2,
    area_sqft: 2200,
    city: "Hyderabad",
    locality: "Ameerpet",
    address: "Ameerpet, Hyderabad",
    latitude: 17.4350,
    longitude: 78.4460,
    amenities: ["Parking", "Security", "Signage", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"],
    is_active: true,
    views_count: 140,
    userId: user2.id,
  },
});

const property38 = await prisma.property.create({
  data: {
    title: "Office Space in Madhapur",
    description: "Prime office space available in Madhapur IT corridor.",
    property_type: "commercial",
    listing_type: "sale",
    price: 32000000,
    bedrooms: 0,
    bathrooms: 4,
    area_sqft: 5800,
    city: "Hyderabad",
    locality: "Madhapur",
    address: "Madhapur, Hyderabad",
    latitude: 17.4483,
    longitude: 78.3915,
    amenities: ["Lift", "Power Backup", "Parking", "Cafeteria"],
    images: ["https://images.unsplash.com/photo-1497366754035-f200968a6e72"],
    is_active: true,
    views_count: 230,
    userId: user1.id,
  },
});

const property39 = await prisma.property.create({
  data: {
    title: "Commercial Retail Space in Secunderabad",
    description: "Premium retail space in Secunderabad's commercial district.",
    property_type: "commercial",
    listing_type: "sale",
    price: 38000000,
    bedrooms: 0,
    bathrooms: 3,
    area_sqft: 4500,
    city: "Hyderabad",
    locality: "Secunderabad",
    address: "Secunderabad, Hyderabad",
    latitude: 17.4399,
    longitude: 78.4983,
    amenities: ["Parking", "Security", "Signage", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"],
    is_active: true,
    views_count: 190,
    userId: user2.id,
  },
});

const property40 = await prisma.property.create({
  data: {
    title: "Luxury 5 BHK Apartment in Banjara Hills",
    description: "Ultra-luxury apartment in Banjara Hills with panoramic views.",
    property_type: "apartment",
    listing_type: "sale",
    price: 28000000,
    bedrooms: 5,
    bathrooms: 5,
    area_sqft: 3200,
    city: "Hyderabad",
    locality: "Banjara Hills",
    address: "Road No 10, Banjara Hills, Hyderabad",
    latitude: 17.4140,
    longitude: 78.4420,
    amenities: ["Gym", "Swimming Pool", "Lift", "Security", "Power Backup", "Jacuzzi", "Club House"],
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750"],
    is_active: true,
    views_count: 250,
    userId: user1.id,
  },
});

  // 4. Create Inquiries
  console.log('Creating inquiries...');
  await prisma.inquiry.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice.j@example.com',
      phone: '9876500001',
      message: 'I am interested in this apartment. Can we schedule a visit?',
      propertyId: property1.id,
    },
  });

  await prisma.inquiry.create({
    data: {
      name: 'Bob Williams',
      email: 'bob.w@example.com',
      phone: '9876500002',
      message: 'Is the price negotiable?',
      propertyId: property2.id,
      userId: user1.id, // User 1 inquiring about User 2's property
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
