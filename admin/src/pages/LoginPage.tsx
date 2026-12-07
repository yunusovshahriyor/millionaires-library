import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/auth';
import toast from 'react-hot-toast';

// Функсия барои тарҷумаи хатогиҳои Firebase ба тоҷикӣ
const getErrorMessage = (error: any): string => {
  const errorCode = error?.code || '';
  const errorMessage = error?.message || '';

  // Санҷидани кодҳои Firebase
  if (errorCode === 'auth/user-not-found' || errorMessage.includes('user-not-found')) {
    return 'Ин суроғаи email дар система сабт нашудааст. Лутфан email-и дурустро ворид кунед ё агар ҳануз ҳисоб надоред, дар саҳифаи бақайдгирӣ ҳисоби нав эҷод кунед.';
  }

  if (errorCode === 'auth/wrong-password' || errorMessage.includes('wrong-password') || errorMessage.includes('invalid-credential')) {
    return 'Пароли воридшуда нодуруст аст. Лутфан пароли дурустро ворид кунед. Агар паролро фаромӯш карда бошед, лутфан бо мудир пайванд шавед.';
  }

  if (errorCode === 'auth/invalid-email' || errorMessage.includes('invalid-email')) {
    return 'Формати email-и воридшуда нодуруст аст. Лутфан email-и дурустро мисли example@email.com ворид кунед.';
  }

  if (errorCode === 'auth/user-disabled' || errorMessage.includes('user-disabled')) {
    return 'Ин ҳисоб бекор карда шудааст. Лутфан бо мудир пайванд шавед барои фаҳмидани сабаб.';
  }

  if (errorCode === 'auth/too-many-requests' || errorMessage.includes('too-many-requests')) {
    return 'Зиёда аз ҳад такрор кардед. Лутфан каме интизор шавед ва боз такрор кунед.';
  }

  if (errorCode === 'auth/network-request-failed' || errorMessage.includes('network')) {
    return 'Хатогии пайванд ба интернет. Лутфан пайванди интернети худро санҷед ва боз такрор кунед.';
  }

  // Агар хатогӣ маълум нест, пас матни аслиро нишон медиҳем
  if (errorMessage && errorMessage !== errorCode) {
    return errorMessage;
  }

  return 'Хатогие дар воридшавӣ рух дод. Лутфан маълумотҳоро дуруст пур кунед ва боз такрор кунед.';
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Бо муваффақият ворид шудед');
      navigate('/');
    } catch (error: any) {
      const errorMessage = getErrorMessage(error);
      toast.error(errorMessage, {
        duration: 6000, // 6 сония
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-brand-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 p-8 space-y-8">
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-brand-500 via-purple-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-brand-500/50 transform hover:scale-105 transition-transform duration-300">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Воридшавӣ
            </h2>
            <p className="text-slate-400">
              Ба системаи идоракунии китобҳои Китобхонаи Миллионер
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-white placeholder-slate-400"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                  Парол
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-white placeholder-slate-400"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 bg-gradient-to-r from-brand-600 via-purple-600 to-brand-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Бор шуда истодааст...
                </span>
              ) : (
                'Воридшавӣ'
              )}
            </button>

            <div className="text-center">
              <p className="text-sm text-slate-400">
                Ҳануз аз қайд нагузаштаед?{' '}
                <Link to="/register" className="font-medium text-brand-400 hover:text-brand-300 transition-colors">
                  Бақайдгирӣ
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


