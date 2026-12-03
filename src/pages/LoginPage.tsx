import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { login } from '../services/auth';
import { useUserStore } from '../store/useUserStore';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import logo from '../assets/logo.png';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export const LoginPage = () => {
  const navigate = useNavigate();
  const { setUser, user } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    defaultValues: {
      rememberMe: false
    }
  });

  useEffect(() => {
    // Агар корбар аллакай ворид шуда бошад, ба саҳифаи асосӣ равед
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const { profile } = await login(data.email, data.password, data.rememberMe);
      setUser(profile);
      toast.success('Бо муваффақият ворид шудед!');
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
          <h1 className="text-3xl font-bold text-white text-center mb-2">Воридшавӣ</h1>
          <p className="text-slate-400 text-center mb-8">Ба ҳисоби худ ворид шавед</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                {...register('email', {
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

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                Парол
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

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                  className="w-4 h-4 rounded border-white/20 bg-slate-800/50 text-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:ring-offset-0 focus:ring-offset-transparent cursor-pointer"
                />
                <span className="text-sm text-slate-300">Дар хотир доштан</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-purple-400 hover:text-purple-300 transition"
              >
                Паролро фаромӯш кардед?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Воридшавӣ...' : 'Воридшавӣ'}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-400">
              Ҳисоб надоред?{' '}
              <Link to="/register" className="text-purple-400 hover:text-purple-300 font-semibold transition">
                Бақайдгирӣ
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};


