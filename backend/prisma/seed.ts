import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
  const seller = await prisma.user.upsert({
    where: { email: 'seller@karanthproperties.com' },
    update: {},
    create: { fullName: 'Karanth Seller', email: 'seller@karanthproperties.com', phone: '9876543210', password: await hashPassword('Seller@123'), role: 'SELLER' },
  });

  await prisma.property.upsert({
    where: { id: 'seed-property-one' },
    update: {},
    create: {
      id: 'seed-property-one', sellerId: seller.id, title: 'Modern Garden Apartment', description: 'A beautifully presented modern apartment with spacious living areas and excellent city access.', propertyType: 'Apartment', listingType: 'SALE', price: 12500000, bedrooms: 3, bathrooms: 3, balconies: 2, area: 1650, areaUnit: 'SQFT', country: 'India', state: 'Karnataka', city: 'Bengaluru', locality: 'Indiranagar', address: '12th Main, Indiranagar', pincode: '560038', furnishingStatus: 'SEMI_FURNISHED', parking: true, status: 'AVAILABLE',
      images: { create: { imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85', publicId: 'seed-garden-apartment', isPrimary: true } },
    },
  });
}

main().finally(() => prisma.$disconnect());
