import type { Prisma, User } from '@prisma/client';

export function serializeUser(user: User) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    profileImage: user.profileImage,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

type AmenityLink = { amenity: { id: string; name: string } };
type SellerPreview = {
  id: string;
  fullName: string;
  phone: string;
  profileImage: string | null;
  createdAt: Date;
};

type PropertyRecord = {
  price: Prisma.Decimal | number | string;
  area: Prisma.Decimal | number | string;
  amenities?: AmenityLink[];
  seller?: SellerPreview | null;
};

export function serializeProperty<T extends PropertyRecord>(
  property: T,
  options?: { includeSeller?: boolean; includeSellerPhone?: boolean; isFavorited?: boolean },
) {
  const { price, area, amenities, seller, ...rest } = property;
  return {
    ...rest,
    price: Number(price),
    area: Number(area),
    amenities: (amenities ?? []).map((item) => ({ id: item.amenity.id, name: item.amenity.name })),
    seller:
      options?.includeSeller && seller
        ? {
            id: seller.id,
            fullName: seller.fullName,
            profileImage: seller.profileImage,
            createdAt: seller.createdAt,
            ...(options.includeSellerPhone ? { phone: seller.phone } : {}),
          }
        : undefined,
    isFavorited: options?.isFavorited ?? false,
  };
}
