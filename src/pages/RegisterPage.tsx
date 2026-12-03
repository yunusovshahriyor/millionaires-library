import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { register } from '../services/auth';
import { useUserStore } from '../store/useUserStore';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import logo from '../assets/logo.png';

interface RegisterFormData {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber?: string;
}

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { setUser, user } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const {
    register: registerField,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<RegisterFormData>();

  const password = watch('password');

  useEffect(() => {
    // Агар корбар аллакай ворид шуда бошад, ба саҳифаи асосӣ равед
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const onSubmit = async (data: RegisterFormData) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Паролҳо мутобиқат намекунанд');
      return;
    }

    setIsLoading(true);
    try {
      const { profile } = await register(
        data.email,
        data.password,
        data.displayName,
        data.phoneNumber
      );
      setUser(profile);
      toast.success('Бо муваффақият бақайдгирӣ карда шуд!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие рух дод');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img src={logo} alt="Millionaires Library" className="h-16 w-16 rounded-full object-cover shadow-lg" />
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-white/20 bg-slate-900/50 backdrop-blur-sm p-8 shadow-2xl">
          <h1 className="text-3xl font-bold text-white text-center mb-2">Бақайдгирӣ</h1>
          <p className="text-slate-400 text-center mb-8">Ҳисоби нав эҷод кунед</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Display Name */}
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-slate-300 mb-2">
                Номи шумо
              </label>
              <input
                id="displayName"
                type="text"
                {...registerField('displayName', {
                  required: 'Ном зарур аст',
                  minLength: {
                    value: 2,
                    message: 'Ном ақалан 2 аломат бошад'
                  }
                })}
                className="w-full rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                placeholder="Номи шумо"
              />
              {errors.displayName && (
                <p className="mt-1 text-sm text-red-400">{errors.displayName.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                {...registerField('email', {
                  required: 'Email зарур аст',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Email нодуруст аст'
                  }
                })}
                className="w-full rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                placeholder="email@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>

            {/* Phone Number (Optional) */}
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-slate-300 mb-2">
                Рақами телефон (ихтиёрӣ)
              </label>
              <input
                id="phoneNumber"
                type="tel"
                {...registerField('phoneNumber')}
                className="w-full rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                placeholder="+992901234567"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                Парол
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...registerField('password', {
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
                  {...registerField('confirmPassword', {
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
              disabled={isLoading}
              className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Бақайдгирӣ...' : 'Бақайдгирӣ'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-400">
              Аллакай ҳисоб доред?{' '}
              <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold transition">
                Воридшавӣ
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

