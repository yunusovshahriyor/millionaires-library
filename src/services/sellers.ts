import { ref, get } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import type { Seller } from '../types/book';

const SELLERS_PATH = 'Sellers';

export const fetchSellerById = async (sellerId: string): Promise<Seller | null> => {
  if (!firebaseReady || !realtimeDb || !sellerId) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, `${SELLERS_PATH}/${sellerId}`));
    
    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.val() as Record<string, unknown>;
    
    // Маппинги paymentMethods
    const paymentMethods = data.paymentMethods as Record<string, unknown> | undefined;
    let mappedPaymentMethods: Seller['paymentMethods'] | undefined;
    if (paymentMethods) {
      mappedPaymentMethods = {};
      if (paymentMethods.dushanbeCity) {
        const dc = paymentMethods.dushanbeCity as Record<string, unknown>;
        mappedPaymentMethods.dushanbeCity = {
          numCard: (dc.numCard as string) || undefined,
          phone: (dc.phone as string) || undefined
        };
      }
      if (paymentMethods.alifBank) {
        const ab = paymentMethods.alifBank as Record<string, unknown>;
        mappedPaymentMethods.alifBank = {
          numCard: (ab.numCard as string) || undefined,
          phone: (ab.phone as string) || undefined
        };
      }
      if (paymentMethods.tBank) {
        const tb = paymentMethods.tBank as Record<string, unknown>;
        mappedPaymentMethods.tBank = {
          numCard: (tb.numCard as string) || undefined,
          phone: (tb.phone as string) || undefined
        };
      }
      if (paymentMethods.sberbank) {
        const sb = paymentMethods.sberbank as Record<string, unknown>;
        mappedPaymentMethods.sberbank = {
          numCard: (sb.numCard as string) || undefined,
          phone: (sb.phone as string) || undefined
        };
      }
    }

    // Маппинги contactInfo
    const contactInfo = data.contactInfo as Record<string, unknown> | undefined;
    let mappedContactInfo: Seller['contactInfo'] | undefined;
    if (contactInfo) {
      mappedContactInfo = {
        telegram: (contactInfo.telegram as string) || undefined,
        instagram: (contactInfo.instagram as string) || undefined,
        whatsapp: (contactInfo.whatsapp as string) || undefined
      };
    }
    
    return {
      id: sellerId,
      displayName: (data.displayName as string) || undefined,
      companyName: (data.companyName as string) || undefined,
      email: (data.email as string) || undefined,
      companyEmail: (data.companyEmail as string) || undefined,
      companyPhone: (data.companyPhone as string) || undefined,
      companyWebsite: (data.companyWebsite as string) || undefined,
      companyLogoUrl: (data.companyLogoUrl as string) || undefined,
      companyDescription: (data.companyDescription as string) || undefined,
      companyAddress: (data.companyAddress as string) || undefined,
      totalBooks: typeof data.totalBooks === 'number' ? data.totalBooks : undefined,
      totalSales: typeof data.totalSales === 'number' ? data.totalSales : undefined,
      status: (data.status as string) || undefined,
      userType: (data.userType as string) || undefined,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      createdAt: (data.createdAt as string) || undefined,
      updatedAt: (data.updatedAt as string) || undefined,
      paymentMethods: mappedPaymentMethods,
      contactInfo: mappedContactInfo
    };
  } catch (error) {
    console.error('Error fetching seller:', error);
    return null;
  }
};

export const fetchAllSellers = async (): Promise<Seller[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const snapshot = await get(ref(realtimeDb, SELLERS_PATH));
    
    if (!snapshot.exists()) {
      return [];
    }

    const sellers = snapshot.val() as Record<string, Record<string, unknown>>;
    
    return Object.entries(sellers)
      .map(([id, data]) => {
        // Маппинги paymentMethods
        const paymentMethods = data.paymentMethods as Record<string, unknown> | undefined;
        let mappedPaymentMethods: Seller['paymentMethods'] | undefined;
        if (paymentMethods) {
          mappedPaymentMethods = {};
          if (paymentMethods.dushanbeCity) {
            const dc = paymentMethods.dushanbeCity as Record<string, unknown>;
            mappedPaymentMethods.dushanbeCity = {
              numCard: (dc.numCard as string) || undefined,
              phone: (dc.phone as string) || undefined
            };
          }
          if (paymentMethods.alifBank) {
            const ab = paymentMethods.alifBank as Record<string, unknown>;
            mappedPaymentMethods.alifBank = {
              numCard: (ab.numCard as string) || undefined,
              phone: (ab.phone as string) || undefined
            };
          }
          if (paymentMethods.tBank) {
            const tb = paymentMethods.tBank as Record<string, unknown>;
            mappedPaymentMethods.tBank = {
              numCard: (tb.numCard as string) || undefined,
              phone: (tb.phone as string) || undefined
            };
          }
          if (paymentMethods.sberbank) {
            const sb = paymentMethods.sberbank as Record<string, unknown>;
            mappedPaymentMethods.sberbank = {
              numCard: (sb.numCard as string) || undefined,
              phone: (sb.phone as string) || undefined
            };
          }
        }

        // Маппинги contactInfo
        const contactInfo = data.contactInfo as Record<string, unknown> | undefined;
        let mappedContactInfo: Seller['contactInfo'] | undefined;
        if (contactInfo) {
          mappedContactInfo = {
            telegram: (contactInfo.telegram as string) || undefined,
            instagram: (contactInfo.instagram as string) || undefined,
            whatsapp: (contactInfo.whatsapp as string) || undefined
          };
        }

        return {
          id,
          displayName: (data.displayName as string) || undefined,
          companyName: (data.companyName as string) || undefined,
          email: (data.email as string) || undefined,
          companyEmail: (data.companyEmail as string) || undefined,
          companyPhone: (data.companyPhone as string) || undefined,
          companyWebsite: (data.companyWebsite as string) || undefined,
          companyLogoUrl: (data.companyLogoUrl as string) || undefined,
          companyDescription: (data.companyDescription as string) || undefined,
          companyAddress: (data.companyAddress as string) || undefined,
          totalBooks: typeof data.totalBooks === 'number' ? data.totalBooks : undefined,
          totalSales: typeof data.totalSales === 'number' ? data.totalSales : undefined,
          status: (data.status as string) || undefined,
          userType: (data.userType as string) || undefined,
          isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
          createdAt: (data.createdAt as string) || undefined,
          updatedAt: (data.updatedAt as string) || undefined,
          paymentMethods: mappedPaymentMethods,
          contactInfo: mappedContactInfo
        };
      })
      .filter((seller) => seller.isActive !== false);
  } catch (error) {
    console.error('Error fetching all sellers:', error);
    return [];
  }
};

