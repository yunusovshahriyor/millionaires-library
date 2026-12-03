import { XMarkIcon } from '@heroicons/react/24/outline';

interface PurchasePromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchase: () => void;
  bookTitle: string;
  bookPrice: number;
}

export const PurchasePromptModal = ({
  isOpen,
  onClose,
  onPurchase,
  bookTitle,
  bookPrice
}: PurchasePromptModalProps) => {

  if (!isOpen) return null;

  const handleClose = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  const handlePurchase = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onPurchase();
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent | React.TouchEvent) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={handleBackdropClick}
      onTouchStart={handleBackdropClick}
      style={{ touchAction: 'manipulation' }}
    >
      <div 
        className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-white/10"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        style={{ touchAction: 'manipulation' }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-cyan-500 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Китобро харед</h2>
          <button
            onClick={handleClose}
            onTouchEnd={handleClose}
            className="p-1 rounded-full hover:bg-white/20 active:bg-white/30 transition"
            style={{ touchAction: 'manipulation' }}
          >
            <XMarkIcon className="h-6 w-6 text-white pointer-events-none" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 bg-slate-950">
          {/* Message */}
          <div className="space-y-3 text-center">
            <div className="text-6xl">📚</div>
            <h3 className="text-lg font-semibold text-white">
              Шумо 10% китобро хондед
            </h3>
            <p className="text-sm text-slate-400">
              Барои идома додани хониш, лутфан китобро харед
            </p>
          </div>

          {/* Book Info */}
          <div className="p-4 bg-slate-800/50 border border-white/10 rounded-xl">
            <h4 className="text-base font-semibold text-white mb-1">{bookTitle}</h4>
            <div className="flex items-center justify-between mt-3">
              <span className="text-slate-400">Нарх:</span>
              <span className="text-xl font-bold text-white">{bookPrice.toFixed(0)} Сомонӣ</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleClose}
              onTouchEnd={handleClose}
              className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-slate-300 font-semibold hover:bg-slate-800 active:bg-slate-700 transition"
              style={{ touchAction: 'manipulation' }}
            >
              Бозгашт
            </button>
            <button
              onClick={handlePurchase}
              onTouchEnd={handlePurchase}
              className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold shadow-lg shadow-yellow-500/50 hover:shadow-xl active:opacity-90 transition"
              style={{ touchAction: 'manipulation' }}
            >
              Харидан
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

