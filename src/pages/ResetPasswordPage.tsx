import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { confirmPasswordReset } from 'firebase/auth';
import { auth, firebaseReady } from '../lib/firebase';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import logo from '../assets/logo.png';

interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
}

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  
  const oobCode = searchParams.get('oobCode');
  const mode = searchParams.get('mode');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<ResetPasswordFormData>();

  const password = watch('password');

  useEffect(() => {
    // Санҷидани дурусти oobCode
    if (!oobCode || mode !== 'resetPassword') {
      setIsValid(false);
    } else {
      setIsValid(true);
    }
  }, [oobCode, mode]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!auth || !firebaseReady || !oobCode) {
      toast.error('Хатогие рух дод. Лутфан пайвандро дубора санҷед.');
      return;
    }

    if (data.password !== data.confirmPassword) {
      toast.error('Паролҳо мутобиқат намекунанд');
      return;
    }

    setIsLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, data.password);
      toast.success('Парол бо муваффақият бозсозӣ шуд!');
      navigate('/login');
    } catch (error: any) {
      const errorMessages: Record<string, string> = {
        'auth/expired-action-code': 'Пайванд ба охир расидааст. Лутфан пайванди нав талаб кунед.',
        'auth/invalid-action-code': 'Пайванд нодуруст аст. Лутфан пайванди нав талаб кунед.',
        'auth/user-disabled': 'Ин корбар ғайрифаъол карда шудааст',
        'auth/user-not-found': 'Корбар ёфт нашуд',
        'auth/weak-password': 'Парол хеле заиф аст. Ақалан 6 аломат бошад'
      };
      
      toast.error(errorMessages[error.code] || 'Хатогие рух дод. Лутфан дубора кӯшиш кунед.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isValid === false) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <img src={logo} alt="Millionaires Library" className="h-16 w-16 rounded-full object-cover shadow-lg" />
          </div>
          <div className="rounded-3xl border border-white/20 bg-slate-900/50 backdrop-blur-sm p-8 shadow-2xl text-center">
            <div className="mb-4">
              <div className="mx-auto h-16 w-16 rounded-full bg-red-500/20 flex items-center justify-center">
                <svg className="h-8 w-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Пайванд нодуруст</h1>
            <p className="text-slate-400 mb-6">
              Пайванди бозсозии парол нодуруст ё ба охир расидааст. Лутфан пайванди нав талаб кунед.
            </p>
            <Link
              to="/forgot-password"
              className="inline-block rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40"
            >
              Пайванди нав талаб кардан
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img src={logo} alt="Китобхонаи Миллионер" className="h-16 w-16 rounded-full object-cover shadow-lg" />
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-white/20 bg-slate-900/50 backdrop-blur-sm p-8 shadow-2xl">
          <h1 className="text-3xl font-bold text-white text-center mb-2">Бозсозии парол</h1>
          <p className="text-slate-400 text-center mb-8">Пароли нави худро ворид кунед</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                Пароли нав
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Парол зарур аст',
                    minLength: {
                      value: 6,
                      message: 'Парол ақалан 6 аломат бошад'
                    }
                  })}
                  className="w-full rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 pr-12 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-300 mb-2">
                Такрори парол
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  {...register('confirmPassword', {
                    required: 'Такрори парол зарур аст',
                    validate: (value) => value === password || 'Паролҳо мутобиқат намекунанд'
                  })}
                  className="w-full rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 pr-12 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-400">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || isValid === null}
              className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Бозсозӣ...' : 'Бозсозии парол'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <Link to="/login" className="text-sm text-purple-400 hover:text-purple-300 transition">
              ← Бозгашт ба воридшавӣ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};


