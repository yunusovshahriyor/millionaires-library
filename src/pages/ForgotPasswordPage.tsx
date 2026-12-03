import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { resetPassword } from '../services/auth';
import toast from 'react-hot-toast';
import logo from '../assets/logo.png';

interface ForgotPasswordFormData {
  email: string;
}

export const ForgotPasswordPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotPasswordFormData>();

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      await resetPassword(data.email);
      setIsSent(true);
      toast.success('Пайванди бозсозӣ ба email фиристода шуд');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие рух дод');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSent) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <img src={logo} alt="Millionaires Library" className="h-16 w-16 rounded-full object-cover shadow-lg" />
          </div>
          <div className="rounded-3xl border border-white/20 bg-slate-900/50 backdrop-blur-sm p-8 shadow-2xl text-center">
            <div className="mb-4">
              <div className="mx-auto h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <svg className="h-8 w-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Пайванд фиристода шуд</h1>
            <p className="text-slate-400 mb-4">
              Мо пайванди бозсозии паролро ба почтаи электронии шумо фиристодем.
            </p>
            <p className="text-slate-400 mb-6 text-sm">
              Лутфан почтаи электронии худро санҷед ва пайванди бозсозии паролро пайравӣ кунед. Пайванд танҳо барои 1 соат эътибор дорад.
            </p>
            <Link
              to="/login"
              className="inline-block rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40"
            >
              Бозгашт ба воридшавӣ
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
          <img src={logo} alt="Millionaires Library" className="h-16 w-16 rounded-full object-cover shadow-lg" />
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-white/20 bg-slate-900/50 backdrop-blur-sm p-8 shadow-2xl">
          <h1 className="text-3xl font-bold text-white text-center mb-2">Фаромӯши парол</h1>
          <p className="text-slate-400 text-center mb-8">
            Email-и худро ворид кунед ва мо пайванди бозсозии паролро ба шумо мефиристем
          </p>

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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Ирсол...' : 'Фиристодани пайванд'}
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

