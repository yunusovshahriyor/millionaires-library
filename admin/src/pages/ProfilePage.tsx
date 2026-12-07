import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getUserProfile, updateUserProfile, logout, type UserProfile } from '../services/auth';
import { UserIcon, BuildingOfficeIcon, CreditCardIcon, PhoneIcon, ShareIcon, ArrowRightOnRectangleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { uploadCompanyLogo, deleteFileByUrl } from '../services/storage';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'account' | 'company' | 'documents' | 'billing' | 'contact' | 'notifications'>('account');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    city: '',
    state: '',
    postcode: '',
    country: '',
  });
  const [companyForm, setCompanyForm] = useState({
    companyName: '',
    description: '',
    phone: '',
    email: '',
    website: '',
    address: '',
  });
  const [companyLogoPreview, setCompanyLogoPreview] = useState<string>('');
  const [companyLogoFile, setCompanyLogoFile] = useState<File | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    dushanbeCity: { phone: '', numCard: '' },
    alifBank: { phone: '', numCard: '' },
    eskhata: { phone: '', numCard: '' },
    tBank: { phone: '', numCard: '' },
    sberbank: { phone: '', numCard: '' },
  });
  const [isCompanySaving, setIsCompanySaving] = useState(false);
  const [isPaymentSaving, setIsPaymentSaving] = useState(false);
  const [isContactSaving, setIsContactSaving] = useState(false);
  const [contactForm, setContactForm] = useState({
    contactPhone: '',
    telegram: '',
    instagram: '',
    facebook: '',
    whatsapp: '',
  });
  const [logoPreviewUrlObject, setLogoPreviewUrlObject] = useState<string>('');

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setCompanyLogoFile(file);
      const previewUrl = URL.createObjectURL(file);
      setCompanyLogoPreview(previewUrl);
      setLogoPreviewUrlObject(previewUrl);
    }
  };

  useEffect(() => {
    return () => {
      if (logoPreviewUrlObject) {
        URL.revokeObjectURL(logoPreviewUrlObject);
      }
    };
  }, [logoPreviewUrlObject]);
  const user = getCurrentUser();

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      try {
        const profile = await getUserProfile(user.uid);
        setUserProfile(profile);
        
        // Пур кардани форма бо маълумоти корбар
        // Агар корбар ширкат бошад, маълумоти owner-ро пур мекунем
        if (profile?.userType === 'company') {
          const ownerEmail = profile?.owner?.email || user.email || '';
          if (profile.owner) {
            // Агар owner мавҷуд бошад, маълумоти онро пур мекунем
            setFormData({
              firstName: profile.owner.firstName || '',
              lastName: profile.owner.lastName || '',
              phone: profile.owner.phone || '',
              email: profile.owner?.email || user.email || '',
              city: profile.owner.city || '',
              state: profile.owner.state || '',
              postcode: profile.owner.postcode || '',
              country: profile.owner.country || '',
            });
            setCompanyForm({
              companyName: profile.displayName || '',
              description: profile.companyDescription || '',
              phone: profile.companyPhone || '',
              email: profile.companyEmail || ownerEmail,
              website: profile.companyWebsite || '',
              address: profile.companyAddress || '',
            });
            setCompanyLogoPreview(profile.companyLogoUrl || '');
          } else {
            // Агар owner мавҷуд набошад, майдонҳоро холӣ мекунем
            setFormData({
              firstName: '',
              lastName: '',
              phone: '',
              email: user.email || '',
              city: '',
              state: '',
              postcode: '',
              country: '',
            });
            setCompanyForm({
              companyName: profile?.displayName || '',
              description: profile?.companyDescription || '',
              phone: profile?.companyPhone || '',
              email: profile?.companyEmail || ownerEmail,
              website: profile?.companyWebsite || '',
              address: profile?.companyAddress || '',
            });
            setCompanyLogoPreview(profile?.companyLogoUrl || '');
          }
        } else {
          const nameParts = (profile?.displayName || '').split(' ');
          setFormData({
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || '',
            phone: profile?.phone || '',
            email: user.email || '',
            city: profile?.city || '',
            state: profile?.state || '',
            postcode: profile?.postcode || '',
            country: profile?.country || '',
          });
          setCompanyForm({
            companyName: profile?.displayName || '',
            description: profile?.companyDescription || '',
            phone: profile?.companyPhone || '',
            email: profile?.companyEmail || user.email || '',
            website: profile?.companyWebsite || '',
            address: profile?.companyAddress || '',
          });
          setCompanyLogoPreview(profile?.companyLogoUrl || '');
        }

        setPaymentForm({
          dushanbeCity: {
            phone: profile?.paymentMethods?.dushanbeCity?.phone || '',
            numCard: profile?.paymentMethods?.dushanbeCity?.numCard || '',
          },
          alifBank: {
            phone: profile?.paymentMethods?.alifBank?.phone || '',
            numCard: profile?.paymentMethods?.alifBank?.numCard || '',
          },
          eskhata: {
            phone: profile?.paymentMethods?.eskhata?.phone || '',
            numCard: profile?.paymentMethods?.eskhata?.numCard || '',
          },
          tBank: {
            phone: profile?.paymentMethods?.tBank?.phone || '',
            numCard: profile?.paymentMethods?.tBank?.numCard || '',
          },
          sberbank: {
            phone: profile?.paymentMethods?.sberbank?.phone || '',
            numCard: profile?.paymentMethods?.sberbank?.numCard || '',
          },
        });

        // Бор кардани маълумотҳои тамос
        setContactForm({
          contactPhone: profile?.companyPhone || profile?.phone || '',
          telegram: (profile as any)?.contactInfo?.telegram || '',
          instagram: (profile as any)?.contactInfo?.instagram || '',
          facebook: (profile as any)?.contactInfo?.facebook || '',
          whatsapp: (profile as any)?.contactInfo?.whatsapp || '',
        });
      } catch (error: any) {
        toast.error(error.message || 'Хатогие дар гирифтани профил');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user, navigate]);

  const handleUpdate = async () => {
    if (!user || !userProfile) {
      toast.error('Маълумоти профил дастрас нест');
      return;
    }

    // Санҷидани пур кардани ҳамаи майдонҳо
    if (!formData.firstName.trim()) {
      toast.error('Лутфан номро ворид кунед');
      return;
    }
    if (!formData.lastName.trim()) {
      toast.error('Лутфан насабро ворид кунед');
      return;
    }
    if (!formData.phone.trim()) {
      toast.error('Лутфан рақами телефонро ворид кунед');
      return;
    }
    if (!formData.city.trim()) {
      toast.error('Лутфан шаҳрро ворид кунед');
      return;
    }
    if (!formData.state.trim()) {
      toast.error('Лутфан вилоят/ноҳияро ворид кунед');
      return;
    }
    if (!formData.country.trim()) {
      toast.error('Лутфан кишварро ворид кунед');
      return;
    }

    try {
      await updateUserProfile(user.uid, {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postcode: formData.postcode.trim(),
        country: formData.country.trim(),
      });
      
      // Навсозии профил дар state
      const updatedProfile = await getUserProfile(user.uid);
      if (updatedProfile) {
        setUserProfile(updatedProfile);
      }
      
      toast.success('Маълумот бо муваффақият навсозӣ шуд');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар навсозӣ');
    }
  };

  const handleCompanyUpdate = async () => {
    if (!user || !userProfile) {
      toast.error('Маълумоти профил дастрас нест');
      return;
    }

    if (userProfile.userType !== 'company') {
      toast.error('Танҳо ширкатҳо метавонанд ин қисмро навсозӣ кунанд');
      return;
    }

    if (!companyForm.companyName.trim()) {
      toast.error('Лутфан номи ширкатро ворид кунед');
      return;
    }

    setIsCompanySaving(true);
    let logoUrl = userProfile.companyLogoUrl || '';

    try {
      if (companyLogoFile) {
        if (userProfile.companyLogoUrl) {
          try {
            await deleteFileByUrl(userProfile.companyLogoUrl);
          } catch (err) {
            console.warn('Хатогӣ дар нест кардани logo-и қаблӣ', err);
          }
        }
        logoUrl = await uploadCompanyLogo(companyLogoFile, user.uid);
      }

      await updateUserProfile(user.uid, {
        displayName: companyForm.companyName.trim(),
        companyDescription: companyForm.description.trim(),
        companyPhone: companyForm.phone.trim(),
        companyEmail: companyForm.email.trim(),
        companyWebsite: companyForm.website.trim(),
        companyAddress: companyForm.address.trim(),
        companyLogoUrl: logoUrl,
      });

      const updatedProfile = await getUserProfile(user.uid);
      if (updatedProfile) {
        setUserProfile(updatedProfile);
        setCompanyForm({
          companyName: updatedProfile.displayName || '',
          description: updatedProfile.companyDescription || '',
          phone: updatedProfile.companyPhone || '',
          email: updatedProfile.companyEmail || '',
          website: updatedProfile.companyWebsite || '',
          address: updatedProfile.companyAddress || '',
        });
        setCompanyLogoPreview(updatedProfile.companyLogoUrl || '');
        setCompanyLogoFile(null);
      }

      toast.success('Маълумоти ширкат нав шуд');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар навсозии ширкат');
    } finally {
      setIsCompanySaving(false);
    }
  };

  const handleContactUpdate = async () => {
    if (!user || !userProfile) {
      toast.error('Маълумоти профил дастрас нест');
      return;
    }

    setIsContactSaving(true);
    try {
      const contactInfo: any = {};
      
      if (contactForm.telegram.trim()) {
        contactInfo.telegram = contactForm.telegram.trim();
      }
      if (contactForm.instagram.trim()) {
        contactInfo.instagram = contactForm.instagram.trim();
      }
      if (contactForm.facebook.trim()) {
        contactInfo.facebook = contactForm.facebook.trim();
      }
      if (contactForm.whatsapp.trim()) {
        contactInfo.whatsapp = contactForm.whatsapp.trim();
      }

      const updateData: any = {
        companyPhone: contactForm.contactPhone.trim() || undefined,
      };

      if (Object.keys(contactInfo).length > 0) {
        updateData.contactInfo = contactInfo;
      }

      await updateUserProfile(user.uid, updateData);

      const updatedProfile = await getUserProfile(user.uid);
      if (updatedProfile) {
        setUserProfile(updatedProfile);
        setContactForm({
          contactPhone: updatedProfile?.companyPhone || updatedProfile?.phone || '',
          telegram: (updatedProfile as any)?.contactInfo?.telegram || '',
          instagram: (updatedProfile as any)?.contactInfo?.instagram || '',
          facebook: (updatedProfile as any)?.contactInfo?.facebook || '',
          whatsapp: (updatedProfile as any)?.contactInfo?.whatsapp || '',
        });
      }

      toast.success('Маълумотҳои тамос сабт шуданд');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар сабти маълумотҳои тамос');
    } finally {
      setIsContactSaving(false);
    }
  };

  const handlePaymentUpdate = async () => {
    if (!user || !userProfile) {
      toast.error('Маълумоти профил дастрас нест');
      return;
    }

    setIsPaymentSaving(true);
    try {
      // Тайёр кардани объекти paymentMethods бо танҳо майдонҳои пуршуда
      const paymentMethods: any = {};
      
      // Душанбе Сити
      const dushanbeCityPhone = paymentForm.dushanbeCity.phone.trim();
      const dushanbeCityCard = paymentForm.dushanbeCity.numCard.trim();
      if (dushanbeCityPhone || dushanbeCityCard) {
        paymentMethods.dushanbeCity = {};
        if (dushanbeCityPhone) paymentMethods.dushanbeCity.phone = dushanbeCityPhone;
        if (dushanbeCityCard) paymentMethods.dushanbeCity.numCard = dushanbeCityCard;
      }

      // Алиф бонк
      const alifBankPhone = paymentForm.alifBank.phone.trim();
      const alifBankCard = paymentForm.alifBank.numCard.trim();
      if (alifBankPhone || alifBankCard) {
        paymentMethods.alifBank = {};
        if (alifBankPhone) paymentMethods.alifBank.phone = alifBankPhone;
        if (alifBankCard) paymentMethods.alifBank.numCard = alifBankCard;
      }

      // Эсхата
      const eskhataPhone = paymentForm.eskhata.phone.trim();
      const eskhataCard = paymentForm.eskhata.numCard.trim();
      if (eskhataPhone || eskhataCard) {
        paymentMethods.eskhata = {};
        if (eskhataPhone) paymentMethods.eskhata.phone = eskhataPhone;
        if (eskhataCard) paymentMethods.eskhata.numCard = eskhataCard;
      }

      // Т-Банк
      const tBankPhone = paymentForm.tBank.phone.trim();
      const tBankCard = paymentForm.tBank.numCard.trim();
      if (tBankPhone || tBankCard) {
        paymentMethods.tBank = {};
        if (tBankPhone) paymentMethods.tBank.phone = tBankPhone;
        if (tBankCard) paymentMethods.tBank.numCard = tBankCard;
      }

      // Сбербанк
      const sberbankPhone = paymentForm.sberbank.phone.trim();
      const sberbankCard = paymentForm.sberbank.numCard.trim();
      if (sberbankPhone || sberbankCard) {
        paymentMethods.sberbank = {};
        if (sberbankPhone) paymentMethods.sberbank.phone = sberbankPhone;
        if (sberbankCard) paymentMethods.sberbank.numCard = sberbankCard;
      }

      await updateUserProfile(user.uid, {
        paymentMethods: Object.keys(paymentMethods).length > 0 ? paymentMethods : undefined,
      });

      const updatedProfile = await getUserProfile(user.uid);
      if (updatedProfile) {
        setUserProfile(updatedProfile);
        setPaymentForm({
          dushanbeCity: {
            phone: updatedProfile.paymentMethods?.dushanbeCity?.phone || '',
            numCard: updatedProfile.paymentMethods?.dushanbeCity?.numCard || '',
          },
          alifBank: {
            phone: updatedProfile.paymentMethods?.alifBank?.phone || '',
            numCard: updatedProfile.paymentMethods?.alifBank?.numCard || '',
          },
          eskhata: {
            phone: updatedProfile.paymentMethods?.eskhata?.phone || '',
            numCard: updatedProfile.paymentMethods?.eskhata?.numCard || '',
          },
          tBank: {
            phone: updatedProfile.paymentMethods?.tBank?.phone || '',
            numCard: updatedProfile.paymentMethods?.tBank?.numCard || '',
          },
          sberbank: {
            phone: updatedProfile.paymentMethods?.sberbank?.phone || '',
            numCard: updatedProfile.paymentMethods?.sberbank?.numCard || '',
          },
        });
      }

      toast.success('Маълумотҳои пардохт сабт шуданд');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар сабти пардохт');
    } finally {
      setIsPaymentSaving(false);
    }
  };

  const handleShare = async () => {
    if (!user || !userProfile) {
      toast.error('Маълумоти профил дастрас нест');
      return;
    }
    const profileUrl = `https://app.millionaireslibrary.com/profile/${user.uid}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Профили ${userProfile.displayName || 'фурушанда'}`,
          text: `Профили ${userProfile.displayName || 'фурушанда'}`,
          url: profileUrl,
        });
        toast.success('Ссилка бо муваффақият фиристода шуд');
      } else {
        // Агар navigator.share дастгир нашавад, ба clipboard нусхабардорӣ мекунем
        await navigator.clipboard.writeText(profileUrl);
        toast.success('Ссилка ба clipboard нусхабардорӣ шуд');
      }
    } catch (error: any) {
      // Агар корбар share-ро бекор карда бошад, хатогӣ намедиҳем
      if (error.name !== 'AbortError') {
        // Агар navigator.clipboard дастгир нашавад, бо усули дигар
        try {
          const textArea = document.createElement('textarea');
          textArea.value = profileUrl;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          toast.success('Ссилка ба clipboard нусхабардорӣ шуд');
        } catch (err) {
          toast.error('Хатогие дар нусхабардорӣ');
        }
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Бо муваффақият аз профил баромадед');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар баромадан аз профил');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mb-4"></div>
          <div className="text-lg text-slate-300">Бор шуда истодааст...</div>
        </div>
      </div>
    );
  }

  if (!user || !userProfile) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-slate-300">Профил ёфт нашуд</div>
      </div>
    );
  }

  const companyLogoDisplay =
    userProfile.userType === 'company'
      ? (companyLogoPreview || userProfile.companyLogoUrl || '')
      : user.photoURL || '';

  // Функсия барои санҷидани холӣ будани майдон
  const isFieldEmpty = (value: string) => !value || value.trim().length === 0;

  // Санҷидани майдонҳои зарури барои "Танзимоти ҳисоб"
  const hasEmptyAccountFields = 
    isFieldEmpty(formData.firstName) ||
    isFieldEmpty(formData.lastName) ||
    isFieldEmpty(formData.phone) ||
    isFieldEmpty(formData.city) ||
    isFieldEmpty(formData.state) ||
    isFieldEmpty(formData.country);

  // Санҷидани майдонҳои пардохт
  const hasEmptyPaymentFields = 
    (isFieldEmpty(paymentForm.dushanbeCity.phone) && isFieldEmpty(paymentForm.dushanbeCity.numCard)) &&
    (isFieldEmpty(paymentForm.alifBank.phone) && isFieldEmpty(paymentForm.alifBank.numCard)) &&
    (isFieldEmpty(paymentForm.eskhata.phone) && isFieldEmpty(paymentForm.eskhata.numCard)) &&
    (isFieldEmpty(paymentForm.tBank.phone) && isFieldEmpty(paymentForm.tBank.numCard)) &&
    (isFieldEmpty(paymentForm.sberbank.phone) && isFieldEmpty(paymentForm.sberbank.numCard));

  const tabs = [
    { id: 'account' as const, label: 'Танзимоти ҳисоб', icon: UserIcon },
    { id: 'company' as const, label: 'Танзимоти ширкат', icon: BuildingOfficeIcon },
    { id: 'billing' as const, label: 'Маълумотҳои пардохт', icon: CreditCardIcon },
    { id: 'contact' as const, label: 'Маълумотҳои тамос', icon: PhoneIcon },
  ];

  return (
    <>
    

      {/* Content above cover */}
      <div className="relative z-10 bg-slate-950 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Sidebar - Profile Card */}
          <div className="w-full lg:w-80 flex-shrink-0">
            <div className="bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-white/10 relative">
              {/* Share Button - Top Left */}
              <button
                onClick={handleShare}
                className="absolute top-4 left-4 p-2 rounded-full bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 transition border border-blue-500/30"
                aria-label="Баҳамдиҳӣ"
                title="Баҳамдиҳӣ"
              >
                <ShareIcon className="h-5 w-5" />
              </button>

              {/* Logout Button - Top Right */}
              <button
                onClick={handleLogout}
                className="absolute top-4 right-4 p-2 rounded-full bg-red-600/20 hover:bg-red-600/30 text-red-400 transition border border-red-500/30"
                aria-label="Баромадан"
                title="Баромадан аз профил"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
              </button>

              {/* Profile Picture */}
              <div className="flex justify-center mb-4">
                {companyLogoDisplay ? (
                  <img
                    src={companyLogoDisplay}
                    alt={userProfile.displayName}
                    className="h-32 w-32 rounded-full border-4 border-white shadow-lg object-cover"
                  />
                ) : (
                  <div className="h-32 w-32 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center border-4 border-white shadow-lg">
                    <span className="text-4xl font-bold text-white">
                      {(userProfile.displayName || user.email || 'A').charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Statistics */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                  <span className="text-lg font-bold text-orange-400">
                    {userProfile.displayName || 'Номаълум'}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                  <span className="text-lg font-bold text-green-400 truncate ml-2">{user.email || 'Номаълум'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-white">
                    {userProfile.userType === 'company' ? 'Ширкат' : 'Шахс'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <div className="bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/10">
              {/* Tabs */}
              <div className="border-b border-white/10">
                <div className="flex overflow-x-auto">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    // Санҷидани оё таб аломати хитоб дошта бошад
                    const showWarning = 
                      (tab.id === 'account' && hasEmptyAccountFields) ||
                      (tab.id === 'billing' && hasEmptyPaymentFields);
                    
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-4 font-medium text-sm whitespace-nowrap border-b-2 transition ${
                          activeTab === tab.id
                            ? 'border-blue-500 text-blue-400'
                            : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {tab.label}
                        {showWarning && (
                          <ExclamationCircleIcon className="h-4 w-4 text-amber-500" title="Маълумоти зарурӣ пур карда нашудааст" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-8">
                {activeTab === 'account' && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-6">
                      Танзимоти ҳисоб
                    </h3>
                    <form className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                            Ном
                            {isFieldEmpty(formData.firstName) && (
                              <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                            )}
                          </label>
                          <input
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                            Насаб
                            {isFieldEmpty(formData.lastName) && (
                              <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                            )}
                          </label>
                          <input
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                            Рақами телефон
                            {isFieldEmpty(formData.phone) && (
                              <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                            )}
                          </label>
                          <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="+992-000-000-000"
                            className="w-full px-4 py-2 bg-blue-900/20 border border-blue-500/30 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Суроғаи email
                          </label>
                          <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                            Шаҳр
                            {isFieldEmpty(formData.city) && (
                              <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                            )}
                          </label>
                          <input
                            type="text"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                            Вилоят/Ноҳия
                            {isFieldEmpty(formData.state) && (
                              <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                            )}
                          </label>
                          <input
                            type="text"
                            value={formData.state}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                            Кишвар
                            {isFieldEmpty(formData.country) && (
                              <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                            )}
                          </label>
                          <input
                            type="text"
                            value={formData.country}
                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                            placeholder="Тоҷикистон"
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-4">
                        <button
                          type="button"
                          onClick={handleUpdate}
                          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition font-medium shadow-lg"
                        >
                          Навсозӣ
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {activeTab === 'company' && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-6">Танзимоти ширкат</h3>
                    {userProfile.userType === 'company' ? (
                      <form className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="space-y-6">
                            <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">
                                Номи ширкат
                              </label>
                              <input
                                type="text"
                                value={companyForm.companyName}
                                onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                                placeholder="Номи ширкати шумо"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">
                                Телефон
                              </label>
                              <input
                                type="text"
                                value={companyForm.phone}
                                onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                                placeholder="+992..."
                                className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">
                                Email
                              </label>
                              <input
                                type="email"
                                value={companyForm.email}
                                onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                                placeholder="info@example.com"
                                className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">
                                Вебсайт
                              </label>
                              <input
                                type="text"
                                value={companyForm.website}
                                onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                                placeholder="https://example.com"
                                className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">
                                Суроға
                              </label>
                              <input
                                type="text"
                                value={companyForm.address}
                                onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                                placeholder="ш. Душанбе, кӯч. ..."
                                className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              />
                            </div>
                          </div>
                          <div className="space-y-6">
                            <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">
                                Тавсифи ширкат
                              </label>
                              <textarea
                                value={companyForm.description}
                                onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                                rows={6}
                                className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                                placeholder="Дар бораи фаъолият ва хизматрасониҳои ширкат нависед"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">
                                Логотипи ширкат
                              </label>
                              <div className="flex items-center gap-4">
                                <div className="h-24 w-24 rounded-full border border-white/20 overflow-hidden bg-slate-900/60 flex items-center justify-center">
                                  {companyLogoPreview ? (
                                    <img src={companyLogoPreview} alt="Company Logo" className="h-full w-full object-cover" />
                                  ) : (
                                    <span className="text-slate-500 text-xs text-center px-2">Лого интихоб кунед</span>
                                  )}
                                </div>
                                <label className="px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-sm text-slate-200 cursor-pointer hover:border-blue-500 hover:text-white transition">
                                  Логоро интихоб кунед
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleLogoChange}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end pt-4">
                          <button
                            type="button"
                            onClick={handleCompanyUpdate}
                            disabled={isCompanySaving}
                            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition font-medium shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {isCompanySaving ? 'Азнав сабт шуда истодааст...' : 'Сабти маълумоти ширкат'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="text-slate-400">Ин қисм танҳо барои ширкатҳо дастрас аст.</p>
                    )}
                  </div>
                )}

                {activeTab === 'billing' && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-6">
                      Маълумотҳои пардохт
                    </h3>
                    <div className="space-y-6">
                      {/* Душанбе Сити */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          Душанбе Сити
                          {(isFieldEmpty(paymentForm.dushanbeCity.phone) && isFieldEmpty(paymentForm.dushanbeCity.numCard)) && (
                            <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                          )}
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами телефон</label>
                            <input
                              type="tel"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="+9920000000"
                              value={paymentForm.dushanbeCity.phone}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                dushanbeCity: { ...paymentForm.dushanbeCity, phone: e.target.value }
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами корт</label>
                            <input
                              type="text"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="4444888810590640"
                              value={paymentForm.dushanbeCity.numCard}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                dushanbeCity: { ...paymentForm.dushanbeCity, numCard: e.target.value }
                              })}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Алиф бонк */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          Алиф бонк
                          {(isFieldEmpty(paymentForm.alifBank.phone) && isFieldEmpty(paymentForm.alifBank.numCard)) && (
                            <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                          )}
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами телефон</label>
                            <input
                              type="tel"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="+9920000000"
                              value={paymentForm.alifBank.phone}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                alifBank: { ...paymentForm.alifBank, phone: e.target.value }
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами корт</label>
                            <input
                              type="text"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="4444888810590640"
                              value={paymentForm.alifBank.numCard}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                alifBank: { ...paymentForm.alifBank, numCard: e.target.value }
                              })}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Эсхата */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          Эсхата
                          {(isFieldEmpty(paymentForm.eskhata.phone) && isFieldEmpty(paymentForm.eskhata.numCard)) && (
                            <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                          )}
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами телефон</label>
                            <input
                              type="tel"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="+9920000000"
                              value={paymentForm.eskhata.phone}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                eskhata: { ...paymentForm.eskhata, phone: e.target.value }
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами корт</label>
                            <input
                              type="text"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="4444888810590640"
                              value={paymentForm.eskhata.numCard}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                eskhata: { ...paymentForm.eskhata, numCard: e.target.value }
                              })}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Т-Банк */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          Т-Банк
                          {(isFieldEmpty(paymentForm.tBank.phone) && isFieldEmpty(paymentForm.tBank.numCard)) && (
                            <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                          )}
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами телефон</label>
                            <input
                              type="tel"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="+9920000000"
                              value={paymentForm.tBank.phone}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                tBank: { ...paymentForm.tBank, phone: e.target.value }
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами корт</label>
                            <input
                              type="text"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="4444888810590640"
                              value={paymentForm.tBank.numCard}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                tBank: { ...paymentForm.tBank, numCard: e.target.value }
                              })}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Сбербанк */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          Сбербанк
                          {(isFieldEmpty(paymentForm.sberbank.phone) && isFieldEmpty(paymentForm.sberbank.numCard)) && (
                            <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                          )}
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами телефон</label>
                            <input
                              type="tel"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="+9920000000"
                              value={paymentForm.sberbank.phone}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                sberbank: { ...paymentForm.sberbank, phone: e.target.value }
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">Рақами корт</label>
                            <input
                              type="text"
                              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              placeholder="4444888810590640"
                              value={paymentForm.sberbank.numCard}
                              onChange={(e) => setPaymentForm({
                                ...paymentForm,
                                sberbank: { ...paymentForm.sberbank, numCard: e.target.value }
                              })}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-end pt-4">
                        <button
                          type="button"
                          onClick={handlePaymentUpdate}
                          disabled={isPaymentSaving}
                          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition font-medium shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isPaymentSaving ? 'Сабт шуда истодааст...' : 'Сабти маълумотҳои пардохт'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'contact' && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-6">
                      Маълумотҳои тамос
                    </h3>
                    <div className="space-y-6">
                      <p className="text-slate-400 text-sm mb-6">
                        Маълумотҳои тамосро ворид кунед, то харидорон тавонанд бо шумо дар алоқа шаванд барои харидории китобҳо.
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Рақами телефон
                          </label>
                          <input
                            type="tel"
                            value={contactForm.contactPhone}
                            onChange={(e) => setContactForm({ ...contactForm, contactPhone: e.target.value })}
                            placeholder="+992-000-000-000"
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Telegram
                          </label>
                          <input
                            type="text"
                            value={contactForm.telegram}
                            onChange={(e) => setContactForm({ ...contactForm, telegram: e.target.value })}
                            placeholder="@username ё +9920000000"
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            WhatsApp
                          </label>
                          <input
                            type="tel"
                            value={contactForm.whatsapp}
                            onChange={(e) => setContactForm({ ...contactForm, whatsapp: e.target.value })}
                            placeholder="+9920000000"
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Instagram
                          </label>
                          <input
                            type="text"
                            value={contactForm.instagram}
                            onChange={(e) => setContactForm({ ...contactForm, instagram: e.target.value })}
                            placeholder="@username"
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Facebook
                          </label>
                          <input
                            type="text"
                            value={contactForm.facebook}
                            onChange={(e) => setContactForm({ ...contactForm, facebook: e.target.value })}
                            placeholder="username ё URL"
                            className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-slate-500"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-4">
                        <button
                          type="button"
                          onClick={handleContactUpdate}
                          disabled={isContactSaving}
                          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition font-medium shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isContactSaving ? 'Сабт шуда истодааст...' : 'Сабти маълумотҳои тамос'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
