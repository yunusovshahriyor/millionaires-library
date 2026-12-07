import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User, updateProfile } from 'firebase/auth';
import { auth, firebaseReady, realtimeDb } from '../lib/firebase';
import { ref, set, get } from 'firebase/database';

export interface OwnerInfo {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
}

export interface PaymentMethodInfo {
  phone?: string;
  numCard?: string;
}

export interface PaymentMethods {
  dushanbeCity?: PaymentMethodInfo;
  alifBank?: PaymentMethodInfo;
  eskhata?: PaymentMethodInfo;
  tBank?: PaymentMethodInfo;
  sberbank?: PaymentMethodInfo;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  companyName?: string;
  userType: 'individual' | 'company';
  status?: string; // Вазъияти корбар (масалан: 'seller')
  createdAt: string;
  updatedAt: string;
  // Маълумоти иловагӣ барои ширкатҳо
  phone?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  // Маълумоти owner (идоракунандаи ширкат)
  owner?: OwnerInfo;
  // Маълумоти пардохт
  paymentMethods?: PaymentMethods;
  // Маълумоти компания
  companyDescription?: string;
  companyPhone?: string;
  companyEmail?: string;
  companyWebsite?: string;
  companyAddress?: string;
  companyLogoUrl?: string;
}

export interface SellerProfile {
  id: string;
  email: string;
  displayName: string;
  companyName?: string;
  userType: 'individual' | 'company';
  status?: string; // Вазъияти корбар (масалан: 'seller')
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  totalBooks: number;
  totalSales: number;
  // Маълумоти иловагӣ барои синхронизатсия бо Users
  companyDescription?: string;
  companyPhone?: string;
  companyEmail?: string;
  companyWebsite?: string;
  companyAddress?: string;
  companyLogoUrl?: string;
  phone?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  owner?: OwnerInfo;
  paymentMethods?: PaymentMethods;
}

export const register = async (
  email: string,
  password: string,
  displayName: string,
  userType: 'individual' | 'company',
  companyName?: string
): Promise<User> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Эҷоди корбар дар Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Навсозии профили корбар
    await updateProfile(user, {
      displayName: displayName,
    });

    // Эҷоди профили корбар дар Realtime Database
    if (realtimeDb) {
      // Эҷоди объекти профили корбар бо companyName танҳо дар сурате, ки мавҷуд бошад
      const userProfileData: any = {
        id: user.uid,
        email: user.email || email,
        displayName: displayName,
        userType: userType,
        status: 'seller', // Барои ҳамаи корбарони нав аз қисми админ
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Илова кардани companyName танҳо дар сурате, ки undefined набошад
      if (companyName && companyName.trim() !== '') {
        userProfileData.companyName = companyName;
      }

      const userRef = ref(realtimeDb, `Users/${user.uid}`);
      await set(userRef, userProfileData);

      // Илова кардани фурушанда дар майдони Sellers
      // Ҳамаи корбароне, ки дар admin-panel бақайд мешаванд, фурушандагон мебошанд
        const sellerProfileData: any = {
          id: user.uid,
          email: user.email || email,
          displayName: displayName,
          userType: userType,
          status: 'seller', // Барои ҳамаи корбарони нав аз қисми админ
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: true,
          totalBooks: 0,
          totalSales: 0,
        };

      // Илова кардани companyName танҳо барои корбарони company
        if (companyName && companyName.trim() !== '') {
          sellerProfileData.companyName = companyName;
        }

        const sellerRef = ref(realtimeDb, `Sellers/${user.uid}`);
        await set(sellerRef, sellerProfileData);
    }

    return user;
  } catch (error: any) {
    throw new Error(`Хатогие дар қайд: ${error.message}`);
  }
};

export const login = async (email: string, password: string): Promise<User> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) {
    throw new Error(`Хатогие дар воридшавӣ: ${error.message}`);
  }
};

export const logout = async (): Promise<void> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    await signOut(auth);
  } catch (error: any) {
    throw new Error(`Хатогие дар баромад: ${error.message}`);
  }
};

export const getCurrentUser = (): User | null => {
  if (!auth) return null;
  return auth.currentUser;
};

export const onAuthChange = (callback: (user: User | null) => void) => {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const userRef = ref(realtimeDb, `Users/${userId}`);
    const snapshot = await get(userRef);
    if (!snapshot.exists()) {
      return null;
    }
    return snapshot.val() as UserProfile;
  } catch (error: any) {
    console.error('Хатогие дар гирифтани профили корбар:', error);
    return null;
  }
};

// Функсияи санҷидани статуси админ
export const isAdmin = async (userId: string): Promise<boolean> => {
  if (!firebaseReady || !realtimeDb) {
    return false;
  }

  try {
    const userRef = ref(realtimeDb, `Users/${userId}`);
    const snapshot = await get(userRef);
    if (!snapshot.exists()) {
      return false;
    }
    const userProfile = snapshot.val() as UserProfile;
    // Санҷидани статуси админ бо case-insensitive
    const status = userProfile.status?.toLowerCase() || '';
    return status === 'admin';
  } catch (error: any) {
    console.error('Хатогие дар санҷидани статуси админ:', error);
    return false;
  }
};

// Функсияи навсозии профили корбар
export const updateUserProfile = async (
  userId: string,
  profileData: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    displayName?: string;
    paymentMethods?: PaymentMethods;
    companyDescription?: string;
    companyPhone?: string;
    companyEmail?: string;
    companyWebsite?: string;
    companyAddress?: string;
    companyLogoUrl?: string;
    contactInfo?: {
      telegram?: string;
      instagram?: string;
      facebook?: string;
      whatsapp?: string;
    };
  }
): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const userRef = ref(realtimeDb, `Users/${userId}`);
    const snapshot = await get(userRef);
    
    if (!snapshot.exists()) {
      throw new Error('Профили корбар ёфт нашуд');
    }

    const currentProfile = snapshot.val() as UserProfile;
    
    // Навсозии маълумотҳо
    const updatedData: Partial<UserProfile> = {
      ...currentProfile,
      updatedAt: new Date().toISOString(),
    };

    // Агар корбар ширкат бошад, маълумотҳоро дар owner сабт мекунем
    if (currentProfile.userType === 'company') {
      const ownerFieldsProvided =
        profileData.firstName !== undefined ||
        profileData.lastName !== undefined ||
        profileData.phone !== undefined ||
        profileData.city !== undefined ||
        profileData.state !== undefined ||
        profileData.postcode !== undefined ||
        profileData.country !== undefined;

      if (ownerFieldsProvided) {
        const ownerInfo: OwnerInfo = {
          firstName: profileData.firstName ?? currentProfile.owner?.firstName ?? '',
          lastName: profileData.lastName ?? currentProfile.owner?.lastName ?? '',
          phone: profileData.phone ?? currentProfile.owner?.phone ?? '',
          email: currentProfile.email,
          city: profileData.city ?? currentProfile.owner?.city ?? '',
          state: profileData.state ?? currentProfile.owner?.state ?? '',
          postcode: profileData.postcode ?? currentProfile.owner?.postcode ?? '',
          country: profileData.country ?? currentProfile.owner?.country ?? '',
        };
        updatedData.owner = ownerInfo;
      }
    } else {
      // Агар корбар шахс бошад, маълумотҳоро мустақиман сабт мекунем
      if (profileData.firstName !== undefined) {
        updatedData.displayName = profileData.firstName + (profileData.lastName ? ` ${profileData.lastName}` : '');
      }
      
      // Илова кардани маълумоти иловагӣ
      if (profileData.phone) updatedData.phone = profileData.phone;
      if (profileData.city) updatedData.city = profileData.city;
      if (profileData.state) updatedData.state = profileData.state;
      if (profileData.postcode) updatedData.postcode = profileData.postcode;
      if (profileData.country) updatedData.country = profileData.country;
    }

    if (profileData.displayName !== undefined) {
      updatedData.displayName = profileData.displayName;
    }

    if (profileData.paymentMethods !== undefined) {
    if (profileData.paymentMethods) {
        // Навсозии маълумоти пардохт - танҳо майдонҳои пуршударо навсозӣ мекунем
        const currentPaymentMethods = currentProfile.paymentMethods || {};
        const newPaymentMethods: any = { ...currentPaymentMethods };
        
        // Навсозии ҳар як бонк
        Object.keys(profileData.paymentMethods).forEach((bankKey) => {
          const bankData = profileData.paymentMethods![bankKey as keyof PaymentMethods];
          if (bankData && (bankData.phone || bankData.numCard)) {
            newPaymentMethods[bankKey] = {};
            if (bankData.phone) newPaymentMethods[bankKey].phone = bankData.phone;
            if (bankData.numCard) newPaymentMethods[bankKey].numCard = bankData.numCard;
          } else if (bankData) {
            // Агар объект мавҷуд бошад вале холӣ бошад, онро нест мекунем
            delete newPaymentMethods[bankKey];
          }
        });
        
        updatedData.paymentMethods = Object.keys(newPaymentMethods).length > 0 ? newPaymentMethods : undefined;
      } else {
        // Агар profileData.paymentMethods null ё false бошад, маълумотро нест мекунем
        updatedData.paymentMethods = undefined;
      }
    }

    if (profileData.companyDescription !== undefined) {
      updatedData.companyDescription = profileData.companyDescription;
    }
    if (profileData.companyPhone !== undefined) {
      updatedData.companyPhone = profileData.companyPhone;
    }
    if (profileData.companyEmail !== undefined) {
      updatedData.companyEmail = profileData.companyEmail;
    }
    if (profileData.companyWebsite !== undefined) {
      updatedData.companyWebsite = profileData.companyWebsite;
    }
    if (profileData.companyAddress !== undefined) {
      updatedData.companyAddress = profileData.companyAddress;
    }
    if (profileData.companyLogoUrl !== undefined) {
      updatedData.companyLogoUrl = profileData.companyLogoUrl;
    }

    if (profileData.contactInfo !== undefined) {
      (updatedData as any).contactInfo = profileData.contactInfo;
    }

    // Навсозии маълумотҳо дар Users
    await set(userRef, updatedData);

    // Навсозии маълумотҳо дар Sellers
    const sellerRef = ref(realtimeDb, `Sellers/${userId}`);
    const sellerSnapshot = await get(sellerRef);
    
    if (sellerSnapshot.exists()) {
      const currentSeller = sellerSnapshot.val() as SellerProfile;
      const updatedSellerData: Partial<SellerProfile> = {
        ...currentSeller,
        updatedAt: new Date().toISOString(),
      };

      // Навсозии displayName
      if (profileData.displayName !== undefined) {
        updatedSellerData.displayName = profileData.displayName;
      } else if (profileData.firstName !== undefined || profileData.lastName !== undefined) {
        // Агар firstName ё lastName навсозӣ карда шавад
        if (currentProfile.userType === 'individual') {
          const firstName = profileData.firstName ?? currentProfile.displayName?.split(' ')[0] ?? '';
          const lastName = profileData.lastName ?? currentProfile.displayName?.split(' ').slice(1).join(' ') ?? '';
          updatedSellerData.displayName = `${firstName} ${lastName}`.trim();
        } else if (currentProfile.userType === 'company') {
          // Барои ширкат, displayName аз companyName гирифта мешавад
          updatedSellerData.displayName = updatedData.displayName || currentProfile.displayName;
        }
      } else if (updatedData.displayName) {
        // Агар displayName дар updatedData навсозӣ карда шавад
        updatedSellerData.displayName = updatedData.displayName;
      }

      // Навсозии companyName барои ширкатҳо
      if (currentProfile.userType === 'company') {
        if (profileData.displayName !== undefined) {
          updatedSellerData.companyName = profileData.displayName;
        } else if (updatedData.displayName) {
          updatedSellerData.companyName = updatedData.displayName;
        }
        // Навсозии маълумоти ширкат дар Sellers (агар дар Users навсозӣ карда шавад)
        if (updatedData.companyDescription !== undefined) {
          // Ин маълумот дар SellerProfile мавҷуд нест, аммо мо метавонем онро дар displayName ё companyName нигоҳ дорем
        }
      }

      // Навсозии email (агар тағйир ёфта бошад)
      if (updatedData.email) {
        updatedSellerData.email = updatedData.email;
      }

      // Навсозии userType (агар тағйир ёфта бошад)
      if (updatedData.userType) {
        updatedSellerData.userType = updatedData.userType;
      }

      // Навсозии contactInfo
      if (profileData.contactInfo !== undefined) {
        (updatedSellerData as any).contactInfo = profileData.contactInfo;
      }

      // Навсозии status (агар тағйир ёфта бошад)
      if (updatedData.status) {
        updatedSellerData.status = updatedData.status;
      }

      // Навсозии маълумоти ширкат
      if (updatedData.companyDescription !== undefined) {
        updatedSellerData.companyDescription = updatedData.companyDescription;
      }
      if (updatedData.companyPhone !== undefined) {
        updatedSellerData.companyPhone = updatedData.companyPhone;
      }
      if (updatedData.companyEmail !== undefined) {
        updatedSellerData.companyEmail = updatedData.companyEmail;
      }
      if (updatedData.companyWebsite !== undefined) {
        updatedSellerData.companyWebsite = updatedData.companyWebsite;
      }
      if (updatedData.companyAddress !== undefined) {
        updatedSellerData.companyAddress = updatedData.companyAddress;
      }
      if (updatedData.companyLogoUrl !== undefined) {
        updatedSellerData.companyLogoUrl = updatedData.companyLogoUrl;
      }

      // Навсозии contactInfo
      if (profileData.contactInfo !== undefined) {
        (updatedSellerData as any).contactInfo = profileData.contactInfo;
      }

      // Навсозии маълумоти шахсӣ
      if (updatedData.phone !== undefined) {
        updatedSellerData.phone = updatedData.phone;
      }
      if (updatedData.city !== undefined) {
        updatedSellerData.city = updatedData.city;
      }
      if (updatedData.state !== undefined) {
        updatedSellerData.state = updatedData.state;
      }
      if (updatedData.postcode !== undefined) {
        updatedSellerData.postcode = updatedData.postcode;
      }
      if (updatedData.country !== undefined) {
        updatedSellerData.country = updatedData.country;
      }

      // Навсозии owner (барои ширкатҳо)
      if (updatedData.owner !== undefined) {
        updatedSellerData.owner = updatedData.owner;
      }

      // Навсозии paymentMethods
      if (updatedData.paymentMethods !== undefined) {
        updatedSellerData.paymentMethods = updatedData.paymentMethods;
      }

      await set(sellerRef, updatedSellerData);
    }
  } catch (error: any) {
    throw new Error(`Хатогие дар навсозии профил: ${error.message}`);
  }
};

// Функсияи санҷидани пуррагии профил
export const isProfileComplete = (profile: UserProfile | null): boolean => {
  if (!profile) return false;

  // Барои корбарони individual
  if (profile.userType === 'individual') {
    const nameParts = (profile.displayName || '').split(' ');
    const hasFirstName = nameParts[0]?.trim().length > 0;
    const hasLastName = nameParts.slice(1).join(' ').trim().length > 0;
    
    return !!(
      hasFirstName &&
      hasLastName &&
      profile.phone &&
      profile.phone.trim().length > 0 &&
      profile.city &&
      profile.city.trim().length > 0 &&
      profile.state &&
      profile.state.trim().length > 0 &&
      profile.country &&
      profile.country.trim().length > 0
    );
  }

  // Барои корбарони company
  if (profile.userType === 'company') {
    if (!profile.owner) return false;
    
    return !!(
      profile.owner.firstName &&
      profile.owner.firstName.trim().length > 0 &&
      profile.owner.lastName &&
      profile.owner.lastName.trim().length > 0 &&
      profile.owner.phone &&
      profile.owner.phone.trim().length > 0 &&
      profile.owner.city &&
      profile.owner.city.trim().length > 0 &&
      profile.owner.state &&
      profile.owner.state.trim().length > 0 &&
      profile.owner.country &&
      profile.owner.country.trim().length > 0
    );
  }

  return false;
};


