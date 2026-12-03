import { useState } from 'react';
import { XMarkIcon, CreditCardIcon, SparklesIcon, BuildingOfficeIcon, ChatBubbleLeftRightIcon, CheckCircleIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';
import { createOrder, completeOrder, savePendingPayment } from '../../services/orders';
import { useUserStore } from '../../store/useUserStore';
import type { Seller } from '../../types/book';
import toast from 'react-hot-toast';
import telegramIcon from '../../assets/telegram.webp';
import whatsappIcon from '../../assets/whatsapp_icon.png';
import instagramIcon from '../../assets/Instagram_icon.png';

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookId: string;
  bookTitle: string;
  bookPrice: number;
  bookAuthor: string;
  discountText?: string;
  seller?: Seller | null;
}

export const PurchaseModal = ({
  isOpen,
  onClose,
  bookId,
  bookTitle,
  bookPrice,
  bookAuthor,
  discountText,
  seller
}: PurchaseModalProps) => {
  const { user, updatePurchasedBooks } = useUserStore();
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'premium' | 'wallet' | 'dushanbe-city'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentInstructions, setShowPaymentInstructions] = useState(false);
  const [showBankPaymentMethods, setShowBankPaymentMethods] = useState(false);
  
  // Рақами телеграми фурушанда аз contactInfo
  const contactTelegram = seller?.contactInfo?.telegram || '@shahriyor_yunusov';
  const contactInstagram = seller?.contactInfo?.instagram;
  const contactWhatsapp = seller?.contactInfo?.whatsapp;

  // Ҳисоб кардани нархи пас аз тахфиф
  const calculateDiscountedPrice = (): number => {
    if (!discountText) return bookPrice;
    
    const discountMatch = discountText.match(/-?(\d+)%/);
    if (discountMatch) {
      const discountPercent = parseInt(discountMatch[1], 10);
      return bookPrice * (1 - discountPercent / 100);
    }
    return bookPrice;
  };

  const discountedPrice = calculateDiscountedPrice();
  const discountAmount = bookPrice - discountedPrice;
  const hasDiscount = discountAmount > 0;

  const handlePurchase = async () => {
    if (!user) {
      toast.error('Лутфан аввал ворид шавед');
      onClose();
      return;
    }

    // Санҷидани мавҷудияти user.id
    if (!user.id) {
      console.error('User ID мавҷуд нест:', user);
      toast.error('Хатогӣ: Маълумоти корбар нодуруст аст. Лутфан саҳифаро такрор кунед.');
      return;
    }

    // Агар усули пардохт "Душанбе Сити" бошад, модали таълимотиро намоиш диҳед
    if (paymentMethod === 'dushanbe-city') {
      setShowPaymentInstructions(true);
      return;
    }

    // Функсияи гирифтани номи усули пардохт
    const getPaymentMethodName = (method: string): string => {
      switch (method) {
        case 'card':
          return 'Корти банкӣ';
        case 'dushanbe-city':
          return 'Душанбе Сити';
        case 'premium':
          return 'Обунаи премиум';
        case 'wallet':
          return 'Ҳамён';
        default:
          return 'Усули пардохт';
      }
    };

    // Агар усули пардохт "Корти банкӣ" бошад, модали усулҳои пардохтро намоиш диҳед
    if (paymentMethod === 'card') {
      try {
        await savePendingPayment(
          user.id,
          bookId,
          bookTitle,
          discountedPrice,
          getPaymentMethodName(paymentMethod)
        );
        
        setShowBankPaymentMethods(true);
        return;
      } catch (error: any) {
        console.error('Error saving pending payment:', error);
        console.error('Error details:', {
          userId: user.id,
          bookId,
          bookTitle,
          amount: discountedPrice,
          paymentMethod: getPaymentMethodName(paymentMethod)
        });
        toast.error(error.message || 'Хатогӣ дар сабт кардани пардохт');
        return;
      }
    }

    setIsProcessing(true);

    try {
      // Эҷоди фармоиш бо тахфиф
      const order = await createOrder(
        user.id,
        [{ 
          bookId, 
          price: bookPrice,
          discount: hasDiscount ? discountAmount : 0
        }],
        paymentMethod
      );

      // Дар ин ҷо бояд пардохтро татбиқ кунед (payment gateway)
      // Барои намуна, ман танҳо фармоишро анҷом медиҳам
      
      // Анҷом додани фармоиш
      await completeOrder(order.id, user.id, [bookId]);

      // Навсозии рӯйхати китобҳои харидашуда
      await updatePurchasedBooks([bookId]);

      toast.success('Китоб бо муваффақият харида шуд!');
      onClose();
    } catch (error: any) {
      console.error('Error purchasing book:', error);
      toast.error(error.message || 'Хатогӣ дар харидани китоб');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenPayment = async () => {
    if (!user) {
      toast.error('Лутфан аввал ворид шавед');
      return;
    }

    // Санҷидани мавҷудияти user.id
    if (!user.id) {
      console.error('User ID мавҷуд нест:', user);
      toast.error('Хатогӣ: Маълумоти корбар нодуруст аст. Лутфан саҳифаро такрор кунед.');
      return;
    }
    
    // Функсияи гирифтани номи усули пардохт
    const getPaymentMethodName = (method: string): string => {
      switch (method) {
        case 'card':
          return 'Корти банкӣ';
        case 'dushanbe-city':
          return 'Душанбе Сити';
        case 'premium':
          return 'Обунаи премиум';
        case 'wallet':
          return 'Ҳамён';
        default:
          return 'Усули пардохт';
      }
    };
    
    try {
      await savePendingPayment(
        user.id,
        bookId,
        bookTitle,
        discountedPrice,
        getPaymentMethodName(paymentMethod)
      );
      
      // Гирифтани рақами корти Душанбе Сити-и фурушанда
      const dushanbeCityCardNumber = seller?.paymentMethods?.dushanbeCity?.numCard;
      
      if (!dushanbeCityCardNumber) {
        toast.error('Рақами корти Душанбе Сити-и фурушанда мавҷуд нест');
        return;
      }
      
      // Кушодани ссилкаи пардохт бо рақами корти фурушанда
      const paymentUrl = `http://pay.expresspay.tj/?A=${dushanbeCityCardNumber}&s=${discountedPrice.toFixed(0)}&c=&f1=133&FIELD2=${bookId}&FIELD3=${user.id}`;
      window.open(paymentUrl, '_blank');
    } catch (error: any) {
      console.error('Error saving pending payment:', error);
      console.error('Error details:', {
        userId: user.id,
        bookId,
        bookTitle,
        amount: discountedPrice,
        paymentMethod: getPaymentMethodName(paymentMethod)
      });
      toast.error(error.message || 'Хатогӣ дар сабт кардани пардохт');
    }
  };

  const handleOpenTelegram = () => {
    if (!user) return;
    
    // Номи усули пардохт
    const getPaymentMethodName = (method: string): string => {
      switch (method) {
        case 'card':
          return 'Корти банкӣ';
        case 'dushanbe-city':
          return 'Душанбе Сити';
        case 'premium':
          return 'Обунаи премиум';
        case 'wallet':
          return 'Ҳамён';
        default:
          return 'Усули пардохт';
      }
    };
    
    // Матни дархост барои дастраси ба китоб
    const message = `Салом! Ман "${user.name || 'Истифодабаранда'}" маблағи китоби "${bookTitle}"-ро бо "${getPaymentMethodName(paymentMethod)}" пардохт кардам ва мехоҳам дастраси ба онро пайдо кунам. Лутфан дастрасиро фаъол кунед.`;
    
    // Кушодани телеграм бо матни дархост
    const telegramUrl = `https://t.me/${contactTelegram.replace('@', '')}?text=${encodeURIComponent(message)}`;
    window.open(telegramUrl, '_blank');
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      // Санҷидани дастгирии Clipboard API
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        toast.success(`${label} нусхабардорӣ шуд!`);
      } else {
        // Fallback барои браузерҳои кӯҳна ё мобил
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
          const successful = document.execCommand('copy');
          if (successful) {
            toast.success(`${label} нусхабардорӣ шуд!`);
          } else {
            throw new Error('Copy command failed');
          }
        } catch (err) {
          // Агар нусхабардорӣ кор накунад, матнро дар input гузорем
          const input = document.createElement('input');
          input.value = text;
          input.style.position = 'fixed';
          input.style.left = '-999999px';
          document.body.appendChild(input);
          input.select();
          input.setSelectionRange(0, 99999);
          
          try {
            document.execCommand('copy');
            toast.success(`${label} нусхабардорӣ шуд!`);
          } catch (error) {
            toast.error('Нусхабардорӣ кор накард. Лутфан рақамро дастӣ нусхабардорӣ кунед.');
          }
          
          document.body.removeChild(input);
        }
        
        document.body.removeChild(textArea);
      }
    } catch (error) {
      console.error('Error copying text:', error);
      toast.error('Нусхабардорӣ кор накард. Лутфан рақамро дастӣ нусхабардорӣ кунед.');
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Модали усулҳои пардохти бонкӣ */}
      {showBankPaymentMethods && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-white/10">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Усулҳои пардохт</h2>
              <button
                onClick={() => setShowBankPaymentMethods(false)}
                className="p-1 rounded-full hover:bg-white/20 transition"
              >
                <XMarkIcon className="h-6 w-6 text-white" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 bg-slate-950 max-h-[70vh] overflow-y-auto payment-methods-content" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <style>{`
                .payment-methods-content::-webkit-scrollbar {
                  display: none !important;
                }
                .payment-methods-content {
                  scrollbar-width: none !important;
                  -ms-overflow-style: none !important;
                }
              `}</style>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                  <CheckCircleIcon className="h-6 w-6 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-400 mb-1">Огоҳӣ</p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Пас аз пардохт, лутфан чекро дар сомонаҳои дар поён буда фиристанед то дастраси ба китобро пайдо кунед.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-base font-semibold text-white">Пардохт бо рақами корти банкӣ:</h3>
                  
                  <div className="space-y-2">
                    {seller?.paymentMethods?.dushanbeCity?.numCard && (
                      <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-slate-300 mb-1">Душанбе Сити:</p>
                            <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.dushanbeCity.numCard}</p>
                          </div>
                          <button
                            onClick={() => handleCopyText(seller.paymentMethods!.dushanbeCity!.numCard!, 'Рақами карт')}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                            title="Нусхабардорӣ"
                          >
                            <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                          </button>
                        </div>
                      </div>
                    )}

                    {seller?.paymentMethods?.alifBank?.numCard && (
                      <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-slate-300 mb-1">Алиф бонк:</p>
                            <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.alifBank.numCard}</p>
                          </div>
                          <button
                            onClick={() => handleCopyText(seller.paymentMethods!.alifBank!.numCard!, 'Рақами карт')}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                            title="Нусхабардорӣ"
                          >
                            <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                          </button>
                        </div>
                      </div>
                    )}

                    {seller?.paymentMethods?.tBank?.numCard && (
                      <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-slate-300 mb-1">Т-Банк:</p>
                            <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.tBank.numCard}</p>
                          </div>
                          <button
                            onClick={() => handleCopyText(seller.paymentMethods!.tBank!.numCard!, 'Рақами карт')}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                            title="Нусхабардорӣ"
                          >
                            <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                          </button>
                        </div>
                      </div>
                    )}

                    {seller?.paymentMethods?.sberbank?.numCard && (
                      <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-slate-300 mb-1">Сбербанк:</p>
                            <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.sberbank.numCard}</p>
                          </div>
                          <button
                            onClick={() => handleCopyText(seller.paymentMethods!.sberbank!.numCard!, 'Рақами карт')}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                            title="Нусхабардорӣ"
                          >
                            <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                          </button>
                        </div>
                      </div>
                    )}

                    {(!seller?.paymentMethods?.dushanbeCity?.numCard && 
                      !seller?.paymentMethods?.alifBank?.numCard && 
                      !seller?.paymentMethods?.tBank?.numCard && 
                      !seller?.paymentMethods?.sberbank?.numCard) && (
                      <p className="text-sm text-slate-400">Усулҳои пардохт мавҷуд нестанд</p>
                    )}
                  </div>

                  {(seller?.paymentMethods?.dushanbeCity?.phone || 
                    seller?.paymentMethods?.alifBank?.phone || 
                    seller?.paymentMethods?.tBank?.phone || 
                    seller?.paymentMethods?.sberbank?.phone) && (
                    <div className="space-y-2 pt-2">
                      <h3 className="text-base font-semibold text-white">Пардохт бо рақами телефон:</h3>
                      
                      {seller.paymentMethods.dushanbeCity?.phone && (
                        <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-slate-300 mb-1">Душанбе Сити:</p>
                              <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.dushanbeCity.phone}</p>
                            </div>
                            <button
                              onClick={() => handleCopyText(seller.paymentMethods!.dushanbeCity!.phone!, 'Рақами телефон')}
                              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                              title="Нусхабардорӣ"
                            >
                              <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                            </button>
                          </div>
                        </div>
                      )}

                      {seller.paymentMethods.alifBank?.phone && (
                        <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-slate-300 mb-1">Алиф бонк:</p>
                              <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.alifBank.phone}</p>
                            </div>
                            <button
                              onClick={() => handleCopyText(seller.paymentMethods!.alifBank!.phone!, 'Рақами телефон')}
                              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                              title="Нусхабардорӣ"
                            >
                              <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                            </button>
                          </div>
                        </div>
                      )}

                      {seller.paymentMethods.tBank?.phone && (
                        <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-slate-300 mb-1">Т-Банк:</p>
                              <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.tBank.phone}</p>
                            </div>
                            <button
                              onClick={() => handleCopyText(seller.paymentMethods!.tBank!.phone!, 'Рақами телефон')}
                              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                              title="Нусхабардорӣ"
                            >
                              <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                            </button>
                          </div>
                        </div>
                      )}

                      {seller.paymentMethods.sberbank?.phone && (
                        <div className="p-3 bg-slate-800/50 border border-white/10 rounded-xl">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-slate-300 mb-1">Сбербанк:</p>
                              <p className="text-base font-semibold text-cyan-400">{seller.paymentMethods.sberbank.phone}</p>
                            </div>
                            <button
                              onClick={() => handleCopyText(seller.paymentMethods!.sberbank!.phone!, 'Рақами телефон')}
                              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                              title="Нусхабардорӣ"
                            >
                              <ClipboardDocumentIcon className="h-4 w-4 text-slate-300" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                 </div>
               </div>

               {/* Усулҳои фиристодани чек */}
               {(contactTelegram || contactWhatsapp || contactInstagram) && (
                 <div className="space-y-3 pt-4 border-t border-white/10">
                   <h3 className="text-base font-semibold text-white">Фиристодани чек ба:</h3>
                   
                   <div className="space-y-2">
                     {contactTelegram && (
                       <div 
                         onClick={() => {
                           const message = `Салом! Ман "${user?.name || 'Истифодабаранда'}" маблағи китоби "${bookTitle}"-ро пардохт кардам ва мехоҳам дастраси ба онро пайдо кунам. Лутфан дастрасиро фаъол кунед.`;
                           const telegramUrl = `https://t.me/${contactTelegram.replace('@', '')}?text=${encodeURIComponent(message)}`;
                           window.open(telegramUrl, '_blank');
                         }}
                         className="p-4 bg-slate-800/50 border border-white/10 rounded-xl cursor-pointer hover:bg-slate-800/70 transition"
                       >
                         <div className="flex items-center justify-between">
                           <div>
                             <p className="text-sm font-semibold text-white mb-1">Телеграм</p>
                             <p className="text-xs text-slate-400">{contactTelegram}</p>
                           </div>
                           <div className="p-2 rounded-lg bg-blue-600 flex items-center justify-center">
                             <img src={telegramIcon} alt="Telegram" className="h-5 w-5" />
                           </div>
                         </div>
                       </div>
                     )}

                     {contactWhatsapp && (
                       <div 
                         onClick={() => {
                           const message = `Салом! Ман "${user?.name || 'Истифодабаранда'}" маблағи китоби "${bookTitle}"-ро пардохт кардам ва мехоҳам дастраси ба онро пайдо кунам. Лутфан дастрасиро фаъол кунед.`;
                           const whatsappUrl = `https://wa.me/${contactWhatsapp.replace('+', '').replace(/\s/g, '')}?text=${encodeURIComponent(message)}`;
                           window.open(whatsappUrl, '_blank');
                         }}
                         className="p-4 bg-slate-800/50 border border-white/10 rounded-xl cursor-pointer hover:bg-slate-800/70 transition"
                       >
                         <div className="flex items-center justify-between">
                           <div>
                             <p className="text-sm font-semibold text-white mb-1">WhatsApp</p>
                             <p className="text-xs text-slate-400">{contactWhatsapp}</p>
                           </div>
                           <div className="p-2 rounded-lg bg-green-600 flex items-center justify-center">
                             <img src={whatsappIcon} alt="WhatsApp" className="h-5 w-5" />
                           </div>
                         </div>
                       </div>
                     )}

                     {contactInstagram && (
                       <div 
                         onClick={() => {
                           window.open(`https://instagram.com/${contactInstagram.replace('@', '')}`, '_blank');
                         }}
                         className="p-4 bg-slate-800/50 border border-white/10 rounded-xl cursor-pointer hover:bg-slate-800/70 transition"
                       >
                         <div className="flex items-center justify-between">
                           <div>
                             <p className="text-sm font-semibold text-white mb-1">Инстаграм</p>
                             <p className="text-xs text-slate-400">{contactInstagram}</p>
                           </div>
                           <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                             <img src={instagramIcon} alt="Instagram" className="h-5 w-5" />
                           </div>
                         </div>
                       </div>
                     )}
                   </div>
                 </div>
               )}

               {/* Action Buttons */}
               <div className="flex gap-3 pt-4">
                 <button
                   onClick={() => setShowBankPaymentMethods(false)}
                   className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-slate-300 font-semibold hover:bg-slate-800 transition"
                 >
                   Фаҳмидам
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Модали таълимоти пардохт */}
      {showPaymentInstructions && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-white/10">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Таълимоти пардохт</h2>
              <button
                onClick={() => setShowPaymentInstructions(false)}
                className="p-1 rounded-full hover:bg-white/20 transition"
              >
                <XMarkIcon className="h-6 w-6 text-white" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 bg-slate-950">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                  <CheckCircleIcon className="h-6 w-6 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-yellow-400 mb-1">Огоҳӣ</p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Пас аз пардохти маблағ дар барномаи Душанбе Сити, ҳатман чекро дар телеграм фиристанед то дастраси ба китобро пайдо кунед.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-white">Қадамҳо:</h3>
                  <ol className="space-y-2 text-sm text-slate-300 list-decimal list-inside">
                    <li>Тугмаи "Кушодани пардохт" -ро пахш кунед</li>
                    <li>Маблағи китобро дар барномаи Душанбе Сити пардохт кунед</li>
                    <li>Чекро дар телеграм ба мо фиристанед</li>
                    <li>Мо пас аз санҷидани чек дар қисми пурраи китоб ба шумо дастрасӣ медиҳем.</li>
                  </ol>
                </div>

                {contactTelegram && (
                  <div 
                    onClick={handleOpenTelegram}
                    className="p-4 bg-slate-800/50 border border-white/10 rounded-xl cursor-pointer hover:bg-slate-800/70 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-400 mb-1">Суроғаи телеграм барои фиристодани чек:</p>
                        <p className="text-base font-semibold text-cyan-400">{contactTelegram}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-blue-600">
                        <ChatBubbleLeftRightIcon className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowPaymentInstructions(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-slate-300 font-semibold hover:bg-slate-800 transition"
                >
                  Бекор кардан
                </button>
                <button
                  onClick={handleOpenPayment}
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold shadow-lg shadow-blue-500/50 hover:shadow-xl transition"
                >
                  Кушодани пардохт
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модали асосии харид */}
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
        <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-white/10">
          {/* Header */}
          <div className="bg-gradient-to-r from-yellow-500 to-orange-500 px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Харидани китоб</h2>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/20 transition"
            >
              <XMarkIcon className="h-6 w-6 text-white" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 bg-slate-950">
            {/* Book Info */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-white">{bookTitle}</h3>
              <p className="text-sm text-slate-400">{bookAuthor}</p>
            </div>

            {/* Price */}
            <div className="p-4 bg-slate-800/50 border border-white/10 rounded-xl space-y-3">
              {hasDiscount && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Нархи аслӣ:</span>
                  <span className="text-lg font-semibold text-slate-400 line-through">{bookPrice.toFixed(0)} Сомонӣ</span>
                </div>
              )}
              {hasDiscount && discountText && (
                <div className="flex items-center justify-between p-3 bg-purple-500/20 border border-purple-500/30 rounded-lg">
                  <span className="text-slate-300">Тахфиф:</span>
                  <span className="text-lg font-semibold text-purple-400">{discountText}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-slate-300">Маблағи пардохт:</span>
                <span className="text-2xl font-bold text-white">{discountedPrice.toFixed(0)} Сомонӣ</span>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-300">Усули пардохт:</label>
              <div className="space-y-2">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition ${
                    paymentMethod === 'card'
                      ? 'border-brand-600 bg-brand-600/20'
                      : 'border-white/10 bg-slate-800/50 hover:border-white/20'
                  }`}
                >
                  <CreditCardIcon className={`h-6 w-6 ${paymentMethod === 'card' ? 'text-brand-400' : 'text-slate-400'}`} />
                  <div className="flex-1 text-left">
                    <div className={`font-semibold ${paymentMethod === 'card' ? 'text-white' : 'text-slate-300'}`}>Корти банкӣ</div>
                    <div className="text-xs text-slate-500">Корти миллӣ, Visa, Mastercard ...</div>
                  </div>
                  {paymentMethod === 'card' && (
                    <div className="w-5 h-5 rounded-full bg-brand-600 border-4 border-slate-900"></div>
                  )}
                </button>
                <button
                  onClick={() => setPaymentMethod('dushanbe-city')}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition ${
                    paymentMethod === 'dushanbe-city'
                      ? 'border-blue-500 bg-blue-500/20'
                      : 'border-white/10 bg-slate-800/50 hover:border-white/20'
                  }`}
                >
                  <BuildingOfficeIcon className={`h-6 w-6 ${paymentMethod === 'dushanbe-city' ? 'text-blue-400' : 'text-slate-400'}`} />
                  <div className="flex-1 text-left">
                    <div className={`font-semibold ${paymentMethod === 'dushanbe-city' ? 'text-white' : 'text-slate-300'}`}>Душанбе Сити</div>
                    <div className="text-xs text-slate-500">Онлайн пардохт</div>
                  </div>
                  {paymentMethod === 'dushanbe-city' && (
                    <div className="w-5 h-5 rounded-full bg-blue-500 border-4 border-slate-900"></div>
                  )}
                </button>

                {user?.plan === 'premium' && (
                  <button
                    onClick={() => setPaymentMethod('premium')}
                    className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition ${
                      paymentMethod === 'premium'
                        ? 'border-purple-500 bg-purple-500/20'
                        : 'border-white/10 bg-slate-800/50 hover:border-white/20'
                    }`}
                  >
                    <SparklesIcon className={`h-6 w-6 ${paymentMethod === 'premium' ? 'text-purple-400' : 'text-slate-400'}`} />
                    <div className="flex-1 text-left">
                      <div className={`font-semibold ${paymentMethod === 'premium' ? 'text-white' : 'text-slate-300'}`}>Обунаи премиум</div>
                      <div className="text-xs text-slate-500">Китобҳои ройгон</div>
                    </div>
                    {paymentMethod === 'premium' && (
                      <div className="w-5 h-5 rounded-full bg-purple-500 border-4 border-slate-900"></div>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                disabled={isProcessing}
                className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-slate-300 font-semibold hover:bg-slate-800 transition disabled:opacity-50"
              >
                Бекор кардан
              </button>
              <button
                onClick={handlePurchase}
                disabled={isProcessing}
                className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold shadow-lg shadow-yellow-500/50 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Интизор шавед...' : 'Харидан'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

