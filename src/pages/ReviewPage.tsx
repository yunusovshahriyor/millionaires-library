import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { getTelegramUser } from '../services/telegramAuth';
import { ref, push, get, query, orderByChild, limitToLast, update, remove } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import toast from 'react-hot-toast';
import { useConfirm } from '../components/ConfirmDialog';
import { 
  ArrowLeftIcon,
  StarIcon, 
  HandThumbUpIcon, 
  HandThumbDownIcon,
  ChatBubbleLeftRightIcon,
  PencilIcon,
  TrashIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  EllipsisVerticalIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

interface Reply {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  comment: string;
  createdAt: string;
}

interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  positiveAspects: string;
  negativeAspects: string;
  rating: number;
  createdAt: string;
  likes?: number;
  dislikes?: number;
  likedBy?: string[];
  dislikedBy?: string[];
  replies?: Record<string, Reply>;
}

export const ReviewPage = () => {
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { user } = useUserStore();
  const [positiveAspects, setPositiveAspects] = useState('');
  const [negativeAspects, setNegativeAspects] = useState('');
  const [rating, setRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editingPositiveAspects, setEditingPositiveAspects] = useState('');
  const [editingNegativeAspects, setEditingNegativeAspects] = useState('');
  const [editingRating, setEditingRating] = useState(0);
  const [isUpdatingReview, setIsUpdatingReview] = useState(false);
  const [replyingToReviewId, setReplyingToReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [contextMenuReviewId, setContextMenuReviewId] = useState<string | null>(null);

  // Санҷидани он, ки оё корбар дар Telegram Mini App аст
  const isTelegramWebApp = !!getTelegramUser();

  // Инициализатсияи Telegram WebApp BackButton ва Header - танҳо барои Telegram Mini App
  useEffect(() => {
    // Таъин кардани title-и саҳифа барои Telegram Mini App (Telegram title-и header-ро аз document.title мегирад)
    const originalTitle = document.title;
    
    if (isTelegramWebApp && window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      
      // Тағйир додани title-и саҳифа (Telegram инро барои header истифода мебарад)
      // Мо title-ро дарҳол ва пас аз ready() таъин мекунем, то кафолат диҳем
      document.title = 'Шарҳ гузоштан';
      
      // Омода кардани Telegram WebApp
      tg.ready();
      
      // Тағйир додани title пас аз ready() (барои кафолат)
      setTimeout(() => {
        document.title = 'Шарҳ гузоштан';
      }, 100);
      
      // Намоиш додани BackButton
      tg.BackButton.show();
      
      // Тағйир додани ранги header
      tg.setHeaderColor('#0f172a'); // slate-950
      
      // Функсияи клик барои BackButton
      const handleBackClick = () => {
        navigate(-1);
      };
      tg.BackButton.onClick(handleBackClick);
      
      // Пок кардани event listener ва бозгардонидани title-и аслӣ ҳангоми unmount
      return () => {
        tg.BackButton.offClick(handleBackClick);
        tg.BackButton.hide();
        document.title = originalTitle;
      };
    } else {
      // Барои версияҳои дигар (на Telegram Mini App) низ title-ро тағйир медиҳем
      document.title = 'Шарҳ гузоштан';
      
      return () => {
        document.title = originalTitle;
      };
    }
  }, [navigate, isTelegramWebApp]);

  // Гирифтани шарҳҳои қадим
  useEffect(() => {
    const loadReviews = async () => {
      if (!firebaseReady || !realtimeDb) {
        setIsLoadingReviews(false);
        return;
      }

      try {
        const reviewsRef = ref(realtimeDb, 'Reviews/reviewsPlatform');
        const reviewsQuery = query(reviewsRef, orderByChild('createdAt'), limitToLast(50));
        const snapshot = await get(reviewsQuery);

        if (snapshot.exists()) {
          const reviewsData = snapshot.val();
          const reviewsList: Review[] = Object.keys(reviewsData)
            .map((key) => ({
              id: key,
              userId: reviewsData[key].userId || '',
              userName: reviewsData[key].userName || 'Корбари номаълум',
              userAvatar: reviewsData[key].userAvatar || '',
              positiveAspects: reviewsData[key].positiveAspects || '',
              negativeAspects: reviewsData[key].negativeAspects || '',
              rating: reviewsData[key].rating || 0,
              createdAt: reviewsData[key].createdAt || new Date().toISOString(),
              likes: reviewsData[key].likes || 0,
              dislikes: reviewsData[key].dislikes || 0,
              likedBy: reviewsData[key].likedBy || [],
              dislikedBy: reviewsData[key].dislikedBy || [],
              replies: reviewsData[key].replies || {}
            }))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

          setReviews(reviewsList);
        }
      } catch (error) {
        console.error('Error loading reviews:', error);
      } finally {
        setIsLoadingReviews(false);
      }
    };

    loadReviews();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Барои гузоштани шарҳ, лутфан ворид шавед');
      navigate('/login');
      return;
    }

    if (!positiveAspects.trim() && !negativeAspects.trim()) {
      toast.error('Лутфан ҳадди ақал як фикр нависед');
      return;
    }

    if (rating === 0) {
      toast.error('Лутфан рейтингро интихоб кунед');
      return;
    }

    if (!firebaseReady || !realtimeDb) {
      toast.error('Firebase омода нест');
      return;
    }

    setIsSubmitting(true);
    try {
      const reviewsRef = ref(realtimeDb, 'Reviews/reviewsPlatform');
      const newReview = {
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar || '',
        positiveAspects: positiveAspects.trim(),
        negativeAspects: negativeAspects.trim(),
        rating: rating,
        createdAt: new Date().toISOString(),
        likes: 0,
        dislikes: 0,
        likedBy: [],
        dislikedBy: [],
        replies: {}
      };

      await push(reviewsRef, newReview);
      toast.success('Шарҳи шумо бо муваффақият фиристода шуд!');

      // Пок кардани форма ва пинҳон кардани он
      setPositiveAspects('');
      setNegativeAspects('');
      setRating(0);
      setShowReviewForm(false);

      // Навсозии рӯйхати шарҳҳо
      const reviewsQuery = query(reviewsRef, orderByChild('createdAt'), limitToLast(50));
      const snapshot = await get(reviewsQuery);
      if (snapshot.exists()) {
        const reviewsData = snapshot.val();
        const reviewsList: Review[] = Object.keys(reviewsData)
          .map((key) => ({
            id: key,
            userId: reviewsData[key].userId || '',
            userName: reviewsData[key].userName || 'Корбари номаълум',
            userAvatar: reviewsData[key].userAvatar || '',
            positiveAspects: reviewsData[key].positiveAspects || '',
            negativeAspects: reviewsData[key].negativeAspects || '',
            rating: reviewsData[key].rating || 0,
            createdAt: reviewsData[key].createdAt || new Date().toISOString(),
            likes: reviewsData[key].likes || 0,
            dislikes: reviewsData[key].dislikes || 0,
            likedBy: reviewsData[key].likedBy || [],
            dislikedBy: reviewsData[key].dislikedBy || [],
            replies: reviewsData[key].replies || {}
          }))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(reviewsList);
      }
    } catch (error: any) {
      console.error('Error submitting review:', error);
      toast.error(error.message || 'Хатогӣ дар фиристодани шарҳ');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Лайк кардани шарҳ
  const handleLikeReview = async (reviewId: string) => {
    if (!user) {
      toast.error('Барои лайк кардан, лутфан ворид шавед');
      navigate('/login');
      return;
    }

    if (!firebaseReady || !realtimeDb) {
      toast.error('Firebase омода нест');
      return;
    }

    try {
      const reviewRef = ref(realtimeDb, `Reviews/reviewsPlatform/${reviewId}`);
      const snapshot = await get(reviewRef);
      
      if (!snapshot.exists()) {
        toast.error('Шарҳ ёфт нашуд');
        return;
      }

      const reviewData = snapshot.val() as Review;
      const likedBy = reviewData.likedBy || [];
      const dislikedBy = reviewData.dislikedBy || [];
      const currentLikes = reviewData.likes || 0;
      const currentDislikes = reviewData.dislikes || 0;

      let newLikedBy = [...likedBy];
      let newDislikedBy = [...dislikedBy];
      let newLikes = currentLikes;
      let newDislikes = currentDislikes;

      if (likedBy.includes(user.id)) {
        // Лайкро бармедорад
        newLikedBy = likedBy.filter(id => id !== user.id);
        newLikes = Math.max(0, currentLikes - 1);
      } else {
        // Лайкро илова мекунад
        if (dislikedBy.includes(user.id)) {
          newDislikedBy = dislikedBy.filter(id => id !== user.id);
          newDislikes = Math.max(0, currentDislikes - 1);
        }
        newLikedBy = [...newLikedBy, user.id];
        newLikes = currentLikes + 1;
      }

      await update(reviewRef, {
        likes: newLikes,
        dislikes: newDislikes,
        likedBy: newLikedBy,
        dislikedBy: newDislikedBy
      });

      // Навсозии рӯйхати шарҳҳо
      const reviewsRef = ref(realtimeDb, 'Reviews/reviewsPlatform');
      const reviewsQuery = query(reviewsRef, orderByChild('createdAt'), limitToLast(50));
      const reviewsSnapshot = await get(reviewsQuery);
      if (reviewsSnapshot.exists()) {
        const reviewsData = reviewsSnapshot.val();
        const reviewsList: Review[] = Object.keys(reviewsData)
          .map((key) => ({
            id: key,
            userId: reviewsData[key].userId || '',
            userName: reviewsData[key].userName || 'Корбари номаълум',
            userAvatar: reviewsData[key].userAvatar || '',
            positiveAspects: reviewsData[key].positiveAspects || '',
            negativeAspects: reviewsData[key].negativeAspects || '',
            rating: reviewsData[key].rating || 0,
            createdAt: reviewsData[key].createdAt || new Date().toISOString(),
            likes: reviewsData[key].likes || 0,
            dislikes: reviewsData[key].dislikes || 0,
            likedBy: reviewsData[key].likedBy || [],
            dislikedBy: reviewsData[key].dislikedBy || [],
            replies: reviewsData[key].replies || {}
          }))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(reviewsList);
      }
    } catch (error: any) {
      console.error('Error liking review:', error);
      toast.error(error.message || 'Хатогӣ дар лайк кардан');
    }
  };

  // Дизлайк кардани шарҳ
  const handleDislikeReview = async (reviewId: string) => {
    if (!user) {
      toast.error('Барои дизлайк кардан, лутфан ворид шавед');
      navigate('/login');
      return;
    }

    if (!firebaseReady || !realtimeDb) {
      toast.error('Firebase омода нест');
      return;
    }

    try {
      const reviewRef = ref(realtimeDb, `Reviews/reviewsPlatform/${reviewId}`);
      const snapshot = await get(reviewRef);
      
      if (!snapshot.exists()) {
        toast.error('Шарҳ ёфт нашуд');
        return;
      }

      const reviewData = snapshot.val() as Review;
      const likedBy = reviewData.likedBy || [];
      const dislikedBy = reviewData.dislikedBy || [];
      const currentLikes = reviewData.likes || 0;
      const currentDislikes = reviewData.dislikes || 0;

      let newLikedBy = [...likedBy];
      let newDislikedBy = [...dislikedBy];
      let newLikes = currentLikes;
      let newDislikes = currentDislikes;

      if (dislikedBy.includes(user.id)) {
        // Дизлайкро бармедорад
        newDislikedBy = dislikedBy.filter(id => id !== user.id);
        newDislikes = Math.max(0, currentDislikes - 1);
      } else {
        // Дизлайкро илова мекунад
        if (likedBy.includes(user.id)) {
          newLikedBy = likedBy.filter(id => id !== user.id);
          newLikes = Math.max(0, currentLikes - 1);
        }
        newDislikedBy = [...newDislikedBy, user.id];
        newDislikes = currentDislikes + 1;
      }

      await update(reviewRef, {
        likes: newLikes,
        dislikes: newDislikes,
        likedBy: newLikedBy,
        dislikedBy: newDislikedBy
      });

      // Навсозии рӯйхати шарҳҳо
      const reviewsRef = ref(realtimeDb, 'Reviews/reviewsPlatform');
      const reviewsQuery = query(reviewsRef, orderByChild('createdAt'), limitToLast(50));
      const reviewsSnapshot = await get(reviewsQuery);
      if (reviewsSnapshot.exists()) {
        const reviewsData = reviewsSnapshot.val();
        const reviewsList: Review[] = Object.keys(reviewsData)
          .map((key) => ({
            id: key,
            userId: reviewsData[key].userId || '',
            userName: reviewsData[key].userName || 'Корбари номаълум',
            userAvatar: reviewsData[key].userAvatar || '',
            positiveAspects: reviewsData[key].positiveAspects || '',
            negativeAspects: reviewsData[key].negativeAspects || '',
            rating: reviewsData[key].rating || 0,
            createdAt: reviewsData[key].createdAt || new Date().toISOString(),
            likes: reviewsData[key].likes || 0,
            dislikes: reviewsData[key].dislikes || 0,
            likedBy: reviewsData[key].likedBy || [],
            dislikedBy: reviewsData[key].dislikedBy || [],
            replies: reviewsData[key].replies || {}
          }))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(reviewsList);
      }
    } catch (error: any) {
      console.error('Error disliking review:', error);
      toast.error(error.message || 'Хатогӣ дар дизлайк кардан');
    }
  };

  // Оғози таҳрири шарҳ
  const handleStartEditReview = (review: Review) => {
    setEditingReviewId(review.id);
    setEditingPositiveAspects(review.positiveAspects);
    setEditingNegativeAspects(review.negativeAspects);
    setEditingRating(review.rating);
  };

  // Бекор кардани таҳрир
  const handleCancelEditReview = () => {
    setEditingReviewId(null);
    setEditingPositiveAspects('');
    setEditingNegativeAspects('');
    setEditingRating(0);
  };

  // Навсозии шарҳ
  const handleUpdateReview = async () => {
    if (!user || !editingReviewId) {
      return;
    }

    if (!editingPositiveAspects.trim() && !editingNegativeAspects.trim()) {
      toast.error('Лутфан ҳадди ақал як фикр нависед');
      return;
    }

    if (editingRating === 0) {
      toast.error('Лутфан рейтингро интихоб кунед');
      return;
    }

    if (!firebaseReady || !realtimeDb) {
      toast.error('Firebase омода нест');
      return;
    }

    setIsUpdatingReview(true);
    try {
      const reviewRef = ref(realtimeDb, `Reviews/reviewsPlatform/${editingReviewId}`);
      const snapshot = await get(reviewRef);
      
      if (!snapshot.exists()) {
        toast.error('Шарҳ ёфт нашуд');
        return;
      }

      const reviewData = snapshot.val() as Review;
      if (reviewData.userId !== user.id) {
        toast.error('Шумо метавонед танҳо шарҳи худро таҳрир кунед');
        return;
      }

      await update(reviewRef, {
        positiveAspects: editingPositiveAspects.trim(),
        negativeAspects: editingNegativeAspects.trim(),
        rating: editingRating
      });

      toast.success('Шарҳ бо муваффақият навсозӣ шуд!');
      handleCancelEditReview();

      // Навсозии рӯйхати шарҳҳо
      const reviewsRef = ref(realtimeDb, 'Reviews/reviewsPlatform');
      const reviewsQuery = query(reviewsRef, orderByChild('createdAt'), limitToLast(50));
      const reviewsSnapshot = await get(reviewsQuery);
      if (reviewsSnapshot.exists()) {
        const reviewsData = reviewsSnapshot.val();
        const reviewsList: Review[] = Object.keys(reviewsData)
          .map((key) => ({
            id: key,
            userId: reviewsData[key].userId || '',
            userName: reviewsData[key].userName || 'Корбари номаълум',
            userAvatar: reviewsData[key].userAvatar || '',
            positiveAspects: reviewsData[key].positiveAspects || '',
            negativeAspects: reviewsData[key].negativeAspects || '',
            rating: reviewsData[key].rating || 0,
            createdAt: reviewsData[key].createdAt || new Date().toISOString(),
            likes: reviewsData[key].likes || 0,
            dislikes: reviewsData[key].dislikes || 0,
            likedBy: reviewsData[key].likedBy || [],
            dislikedBy: reviewsData[key].dislikedBy || [],
            replies: reviewsData[key].replies || {}
          }))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(reviewsList);
      }
    } catch (error: any) {
      console.error('Error updating review:', error);
      toast.error(error.message || 'Хатогӣ дар навсозии шарҳ');
    } finally {
      setIsUpdatingReview(false);
    }
  };

  // Нест кардани шарҳ
  const handleDeleteReview = async (reviewId: string) => {
    if (!user) {
      toast.error('Барои нест кардани шарҳ, лутфан ворид шавед');
      navigate('/login');
      return;
    }

    if (!firebaseReady || !realtimeDb) {
      toast.error('Firebase омода нест');
      return;
    }

    const confirmed = await confirm({
      title: 'Нест кардани шарҳ',
      message: 'Оё шумо мутмаин ҳастед, ки мехоҳед ин шарҳро нест кунед?',
      confirmText: 'Нест кардан',
      cancelText: 'Бекор кардан',
      variant: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      const reviewRef = ref(realtimeDb, `Reviews/reviewsPlatform/${reviewId}`);
      const snapshot = await get(reviewRef);
      
      if (!snapshot.exists()) {
        toast.error('Шарҳ ёфт нашуд');
        return;
      }

      const reviewData = snapshot.val() as Review;
      if (reviewData.userId !== user.id) {
        toast.error('Шумо метавонед танҳо шарҳи худро нест кунед');
        return;
      }

      await remove(reviewRef);
      toast.success('Шарҳ бо муваффақият нест карда шуд!');

      if (editingReviewId === reviewId) {
        handleCancelEditReview();
      }

      // Навсозии рӯйхати шарҳҳо
      const reviewsRef = ref(realtimeDb, 'Reviews/reviewsPlatform');
      const reviewsQuery = query(reviewsRef, orderByChild('createdAt'), limitToLast(50));
      const reviewsSnapshot = await get(reviewsQuery);
      if (reviewsSnapshot.exists()) {
        const reviewsData = reviewsSnapshot.val();
        const reviewsList: Review[] = Object.keys(reviewsData)
          .map((key) => ({
            id: key,
            userId: reviewsData[key].userId || '',
            userName: reviewsData[key].userName || 'Корбари номаълум',
            userAvatar: reviewsData[key].userAvatar || '',
            positiveAspects: reviewsData[key].positiveAspects || '',
            negativeAspects: reviewsData[key].negativeAspects || '',
            rating: reviewsData[key].rating || 0,
            createdAt: reviewsData[key].createdAt || new Date().toISOString(),
            likes: reviewsData[key].likes || 0,
            dislikes: reviewsData[key].dislikes || 0,
            likedBy: reviewsData[key].likedBy || [],
            dislikedBy: reviewsData[key].dislikedBy || [],
            replies: reviewsData[key].replies || {}
          }))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(reviewsList);
      } else {
        setReviews([]);
      }
    } catch (error: any) {
      console.error('Error deleting review:', error);
      toast.error(error.message || 'Хатогӣ дар нест кардани шарҳ');
    }
  };

  // Фиристодани ҷавоб
  const handleSubmitReply = async (reviewId: string) => {
    if (!user) {
      toast.error('Барои ҷавоб додан, лутфан ворид шавед');
      navigate('/login');
      return;
    }

    if (!replyText.trim()) {
      toast.error('Лутфан матни ҷавобро нависед');
      return;
    }

    if (!firebaseReady || !realtimeDb) {
      toast.error('Firebase омода нест');
      return;
    }

    setIsSubmittingReply(true);
    try {
      const reviewRef = ref(realtimeDb, `Reviews/reviewsPlatform/${reviewId}`);
      const snapshot = await get(reviewRef);
      
      if (!snapshot.exists()) {
        toast.error('Шарҳ ёфт нашуд');
        return;
      }

      const repliesRef = ref(realtimeDb, `Reviews/reviewsPlatform/${reviewId}/replies`);
      const newReplyRef = push(repliesRef);
      const replyId = newReplyRef.key || '';

      const newReply: Reply = {
        id: replyId,
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar || '',
        comment: replyText.trim(),
        createdAt: new Date().toISOString()
      };

      await update(newReplyRef, newReply);
      toast.success('Ҷавоб бо муваффақият фиристода шуд!');
      setReplyText('');
      setReplyingToReviewId(null);

      // Навсозии рӯйхати шарҳҳо
      const reviewsRef = ref(realtimeDb, 'Reviews/reviewsPlatform');
      const reviewsQuery = query(reviewsRef, orderByChild('createdAt'), limitToLast(50));
      const reviewsSnapshot = await get(reviewsQuery);
      if (reviewsSnapshot.exists()) {
        const reviewsData = reviewsSnapshot.val();
        const reviewsList: Review[] = Object.keys(reviewsData)
          .map((key) => ({
            id: key,
            userId: reviewsData[key].userId || '',
            userName: reviewsData[key].userName || 'Корбари номаълум',
            userAvatar: reviewsData[key].userAvatar || '',
            positiveAspects: reviewsData[key].positiveAspects || '',
            negativeAspects: reviewsData[key].negativeAspects || '',
            rating: reviewsData[key].rating || 0,
            createdAt: reviewsData[key].createdAt || new Date().toISOString(),
            likes: reviewsData[key].likes || 0,
            dislikes: reviewsData[key].dislikes || 0,
            likedBy: reviewsData[key].likedBy || [],
            dislikedBy: reviewsData[key].dislikedBy || [],
            replies: reviewsData[key].replies || {}
          }))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(reviewsList);
      }
    } catch (error: any) {
      console.error('Error submitting reply:', error);
      toast.error(error.message || 'Хатогӣ дар фиристодани ҷавоб');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white pb-20 md:pb-0">
      {/* Header - танҳо барои версияҳои дигар (на Telegram Mini App) */}
      {!isTelegramWebApp && (
        <div className="border-b border-white/10 bg-slate-950/80 backdrop-blur-lg sticky top-0 z-10 telegram-header">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-lg hover:bg-white/10 transition"
              >
                <ArrowLeftIcon className="h-6 w-6 text-white" />
              </button>
              <h1 className="text-lg md:text-xl font-semibold text-white">Шарҳ гузоштан</h1>
            </div>
            {user && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="md:hidden p-2 rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 transition"
              >
                <PlusIcon className="h-6 w-6 text-white" />
              </button>
            )}
            {user && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition"
              >
                <PlusIcon className="h-5 w-5" />
                <span>Навиштани шарҳ</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-12">
        {/* Сарлавҳаи саҳифа - танҳо барои Telegram Mini App */}
        {isTelegramWebApp && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">Шарҳ гузоштан</h1>
          </div>
        )}
        {/* Form - Танҳо агар showReviewForm === true бошад */}
        {user && showReviewForm && (
          <form onSubmit={handleSubmit} className="mb-8">
            <div className="rounded-2xl border border-white/20 bg-slate-800/50 p-6 md:p-8 mb-6">
              <h2 className="text-xl md:text-2xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Фикри худро дар бораи платформа иброз кунед
              </h2>

              {/* Rating */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Рейтинг *
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      {star <= rating ? (
                        <StarIconSolid className="h-8 w-8 text-yellow-400" />
                      ) : (
                        <StarIcon className="h-8 w-8 text-slate-400" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Positive Aspects */}
              <div className="mb-6">
                <label htmlFor="positive" className="block text-sm font-medium text-slate-300 mb-2">
                  Ҷиҳатҳои мусбат
                </label>
                <textarea
                  id="positive"
                  value={positiveAspects}
                  onChange={(e) => setPositiveAspects(e.target.value)}
                  placeholder="Чӣ чизҳо дар платформа ба шумо маъқул аст? (масалан: китобҳои бисёр, интерфейси зебо, садои хуш...)"
                  rows={4}
                  className="w-full rounded-xl border border-white/20 bg-slate-900/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                />
              </div>

              {/* Negative Aspects */}
              <div className="mb-6">
                <label htmlFor="negative" className="block text-sm font-medium text-slate-300 mb-2">
                  Ҷиҳатҳои манфӣ
                </label>
                <textarea
                  id="negative"
                  value={negativeAspects}
                  onChange={(e) => setNegativeAspects(e.target.value)}
                  placeholder="Чӣ чизҳоро тағйир додан лозим аст? (масалан: суръати боргирӣ, функсияҳои иловагӣ...)"
                  rows={4}
                  className="w-full rounded-xl border border-white/20 bg-slate-900/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 px-6 py-3 text-white font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Фиристода истодааст...' : 'Фиристодани шарҳ'}
              </button>
            </div>
          </form>
        )}

        {/* Паёми воридшавӣ - Танҳо агар корбар ворид нашуда бошад */}
        {!user && (
          <div className="rounded-2xl border border-white/20 bg-slate-800/50 p-6 md:p-8 mb-6 text-center">
            <p className="text-slate-400 mb-4">Барои гузоштани шарҳ, лутфан ворид шавед</p>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-semibold hover:from-purple-600 hover:to-cyan-600 transition"
            >
              Воридшавӣ
            </button>
          </div>
        )}

        {/* Reviews List */}
        <div className="md:rounded-2xl md:border md:border-white/20 md:bg-slate-800/50 md:p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Шарҳҳои корбарон
            </h2>
            {user && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="md:hidden p-2 rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 transition"
              >
                <PlusIcon className="h-5 w-5 text-white" />
              </button>
            )}
            {user && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition"
              >
                <PlusIcon className="h-5 w-5" />
                <span>Навиштани шарҳ</span>
              </button>
            )}
          </div>

          {isLoadingReviews ? (
            <div className="text-center py-8">
              <p className="text-slate-400">Боргирӣ...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400">Ҳанӯз шарҳе нест</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => {
                const isOwnReview = review.userId === user?.id;
                const isEditing = editingReviewId === review.id;
                const isReplying = replyingToReviewId === review.id;
                const replies = review.replies ? Object.values(review.replies) : [];

                return (
                  <div
                    key={review.id}
                    className="rounded-xl border border-white/10 bg-slate-900/50 p-4 md:p-6"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                        {review.userAvatar ? (
                          <img
                            src={review.userAvatar}
                            alt={review.userName}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-bold text-white">
                            {review.userName.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-white">{review.userName}</h3>
                        </div>
                        <div className="flex gap-1 mb-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <StarIconSolid
                              key={star}
                              className={`h-4 w-4 ${
                                star <= review.rating ? 'text-yellow-400' : 'text-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-slate-400">
                          {new Date(review.createdAt).toLocaleDateString('tg-TJ', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                      {isOwnReview && !isEditing && (
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setContextMenuReviewId(contextMenuReviewId === review.id ? null : review.id);
                            }}
                            className="p-2 rounded-lg hover:bg-white/10 transition"
                            title="Меню"
                          >
                            <EllipsisVerticalIcon className="h-5 w-5 text-slate-400" />
                          </button>
                          {contextMenuReviewId === review.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setContextMenuReviewId(null)}
                              />
                              <div className="absolute right-0 top-10 z-20 w-40 rounded-xl border border-white/20 bg-slate-800 shadow-lg overflow-hidden">
                                <button
                                  onClick={() => {
                                    handleStartEditReview(review);
                                    setContextMenuReviewId(null);
                                  }}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/10 transition"
                                >
                                  <PencilIcon className="h-4 w-4 text-purple-400" />
                                  <span className="text-sm text-white">Таҳрир</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeleteReview(review.id);
                                    setContextMenuReviewId(null);
                                  }}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/10 transition"
                                >
                                  <TrashIcon className="h-4 w-4 text-red-400" />
                                  <span className="text-sm text-white">Нест кардан</span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Рейтинг *
                          </label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setEditingRating(star)}
                                className="focus:outline-none transition-transform hover:scale-110"
                              >
                                {star <= editingRating ? (
                                  <StarIconSolid className="h-6 w-6 text-yellow-400" />
                                ) : (
                                  <StarIcon className="h-6 w-6 text-slate-400" />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Ҷиҳатҳои мусбат
                          </label>
                          <textarea
                            value={editingPositiveAspects}
                            onChange={(e) => setEditingPositiveAspects(e.target.value)}
                            rows={3}
                            className="w-full rounded-xl border border-white/20 bg-slate-900/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Ҷиҳатҳои манфӣ
                          </label>
                          <textarea
                            value={editingNegativeAspects}
                            onChange={(e) => setEditingNegativeAspects(e.target.value)}
                            rows={3}
                            className="w-full rounded-xl border border-white/20 bg-slate-900/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                          />
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={handleUpdateReview}
                            disabled={isUpdatingReview}
                            className="flex-1 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isUpdatingReview ? 'Навсозӣ...' : 'Захира кардан'}
                          </button>
                          <button
                            onClick={handleCancelEditReview}
                            className="flex-1 rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 transition"
                          >
                            Бекор кардан
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {review.positiveAspects && (
                          <div className="mb-3">
                            <p className="text-sm font-medium text-green-400 mb-1">✅ Мусбат:</p>
                            <p className="text-sm text-slate-300 whitespace-pre-wrap">
                              {review.positiveAspects}
                            </p>
                          </div>
                        )}

                        {review.negativeAspects && (
                          <div className="mb-4">
                            <p className="text-sm font-medium text-red-400 mb-1">❌ Манфӣ:</p>
                            <p className="text-sm text-slate-300 whitespace-pre-wrap">
                              {review.negativeAspects}
                            </p>
                          </div>
                        )}

                        {/* Лайк/Дизлайк ва Ҷавоб */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <div className="flex items-center gap-4">
                            {user && (
                              <>
                                <button
                                  onClick={() => handleLikeReview(review.id)}
                                  className={`flex items-center gap-1.5 text-xs transition ${
                                    review.likedBy?.includes(user.id)
                                      ? 'text-green-400'
                                      : 'text-slate-400 hover:text-green-400'
                                  }`}
                                >
                                  <HandThumbUpIcon className="h-4 w-4" />
                                  <span>{review.likes || 0}</span>
                                </button>
                                <button
                                  onClick={() => handleDislikeReview(review.id)}
                                  className={`flex items-center gap-1.5 text-xs transition ${
                                    review.dislikedBy?.includes(user.id)
                                      ? 'text-red-400'
                                      : 'text-slate-400 hover:text-red-400'
                                  }`}
                                >
                                  <HandThumbDownIcon className="h-4 w-4" />
                                  <span>{review.dislikes || 0}</span>
                                </button>
                              </>
                            )}
                            {user && (
                              <button
                                onClick={() => setReplyingToReviewId(isReplying ? null : review.id)}
                                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-purple-400 transition"
                              >
                                <ChatBubbleLeftRightIcon className="h-4 w-4" />
                                <span>Ҷавоб</span>
                              </button>
                            )}
                          </div>
                          
                          {/* Иконкаи кушодан/махкам кардани ҷавобҳо */}
                          {replies.length > 0 && (
                            <button
                              onClick={() => {
                                const newSet = new Set(expandedReplies);
                                if (newSet.has(review.id)) {
                                  newSet.delete(review.id);
                                } else {
                                  newSet.add(review.id);
                                }
                                setExpandedReplies(newSet);
                              }}
                              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-purple-400 transition"
                            >
                              <span>{replies.length} ҷавоб</span>
                              {expandedReplies.has(review.id) ? (
                                <ChevronUpIcon className="h-4 w-4" />
                              ) : (
                                <ChevronDownIcon className="h-4 w-4" />
                              )}
                            </button>
                          )}
                        </div>

                        {/* Форми ҷавоб */}
                        {isReplying && user && (
                          <div className="mt-4 pt-4 border-t border-white/10">
                            <textarea
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="Ҷавоби худро нависед..."
                              rows={3}
                              className="w-full rounded-xl border border-white/20 bg-slate-900/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition mb-3"
                            />
                            <div className="flex gap-3">
                              <button
                                onClick={() => handleSubmitReply(review.id)}
                                disabled={isSubmittingReply || !replyText.trim()}
                                className="flex-1 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isSubmittingReply ? 'Фиристода истодааст...' : 'Фиристодани ҷавоб'}
                              </button>
                              <button
                                onClick={() => {
                                  setReplyingToReviewId(null);
                                  setReplyText('');
                                }}
                                className="rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 transition"
                              >
                                Бекор кардан
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Рӯйхати ҷавобҳо */}
                        {replies.length > 0 && expandedReplies.has(review.id) && (
                          <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                            <p className="text-xs font-medium text-slate-400 mb-2">
                              Ҷавобҳо ({replies.length})
                            </p>
                            {replies.map((reply) => (
                              <div key={reply.id} className="flex items-start gap-3 pl-4 border-l-2 border-purple-500/30">
                                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                                  {reply.userAvatar ? (
                                    <img
                                      src={reply.userAvatar}
                                      alt={reply.userName}
                                      className="h-full w-full rounded-full object-cover"
                                    />
                                  ) : (
                                    <span className="text-sm font-bold text-white">
                                      {reply.userName.charAt(0).toUpperCase()}
                                    </span>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h4 className="text-sm font-semibold text-white">{reply.userName}</h4>
                                    <p className="text-xs text-slate-400">
                                      {new Date(reply.createdAt).toLocaleDateString('tg-TJ', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                      })}
                                    </p>
                                  </div>
                                  <p className="text-sm text-slate-300 whitespace-pre-wrap">
                                    {reply.comment}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

