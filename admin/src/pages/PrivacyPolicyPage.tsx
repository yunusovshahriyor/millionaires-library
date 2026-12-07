import { Link } from 'react-router-dom';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-brand-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-brand-500 via-purple-500 to-cyan-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-brand-500/50">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Сиёсати маълумотҳои шахсӣ
            </h1>
            <p className="text-slate-400">
              Охирин навсозӣ: {new Date().toLocaleDateString('tg-TJ', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-invert max-w-none space-y-6 text-slate-300">
            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">1. Сарлавҳа</h2>
              <p className="mb-4 leading-relaxed">
                Мо дар Китобхонаи Миллионер эҳтироми махфияти шумо ва маълумоти шахсиро ҳифз менамоем. Ин сиёсат тавсиф мекунад, ки мо чӣ гуна маълумотҳои шахсиро ҷамъоварӣ, истифода, нигоҳдорӣ ва муҳофизат мекунем.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">2. Маълумоте, ки мо ҷамъоварӣ мекунем</h2>
              <p className="mb-4 leading-relaxed">
                Мо метавонем маълумоти зеринро ҷамъоварӣ кунем:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Маълумоти ҳисоб: ном, суроғаи email, рақами телефон</li>
                <li>Маълумоти профил: тавсифи ширкат, суроға, вебсайт</li>
                <li>Маълумоти пардохт: рақамҳои картҳо ва рақамҳои телефон барои пардохтҳо</li>
                <li>Маълумоти фаъолият: китобҳо, фурӯшҳо, фаъолиятҳои дар система</li>
                <li>Маълумоти техникӣ: суроғаи IP, тип ва версияи браузер</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">3. Чӣ гуна мо маълумотҳоро истифода мебарем</h2>
              <p className="mb-4 leading-relaxed">
                Мо маълумотҳои шахсиро барои мақсадҳои зерин истифода мебарем:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Идоракунии ҳисобҳо ва хизматрасониҳо</li>
                <li>Пайванд бо шумо ва посух додан ба дархостҳои шумо</li>
                <li>Таҳия ва ирсоли эълонҳо</li>
                <li>Такмил додани хизматрасониҳо ва маҳсулотҳо</li>
                <li>Муҳофизат аз дуздӣ ва таҷовуз</li>
                <li>Риоя кардани қонунҳо ва қоидаҳои ҳуқуқӣ</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">4. Мубодилаи маълумот</h2>
              <p className="mb-4 leading-relaxed">
                Мо маълумотҳои шахсиро ба шахсони сеюм намефурӯшем. Аммо, мо метавонем маълумотҳоро бо:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Ширкатҳои хизматрасониҳо (масалан, Firebase барои нигоҳдорӣ)</li>
                <li>Воситаҳои пардохт барои иҷрои пардохтҳо</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">5. Муҳофизати маълумот</h2>
              <p className="mb-4 leading-relaxed">
                Мо тадбирҳои техникӣ ва ташкилиро барои муҳофизати маълумотҳои шахсӣ аз таҷовуз, нобудӣ, тағйир додан ва дастраси номуассис истифода мебарем. Маълумотҳои шумо дар серверҳои амнияти баланд нигоҳ дошта мешаванд.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">6. Ҳуқуқҳои шумо</h2>
              <p className="mb-4 leading-relaxed">
                Шумо ҳуқуқ доред:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Дастрасӣ ба маълумоти шахси худ</li>
                <li>Тағйир додан ё навсозӣ кардани маълумотҳо</li>
                <li>Пурра нест кардани ҳисоби шахсӣ (профил)</li>
                <li>Интиқод кардани маълумоти шахсӣ</li>
                <li>Интиқоди истифодаи маълумотҳо</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">7. Кукиҳо (Cookies)</h2>
              <p className="mb-4 leading-relaxed">
                Мо кукиҳоро истифода мебарем барои такмил додани таҷрибаи корбар ва идоракунии сессияҳо. Шумо метавонед кукиҳоро дар танзимоти браузери худ идора кунед.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">8. Тағйироти сиёсат</h2>
              <p className="mb-4 leading-relaxed">
                Мо метавонем ин сиёсатро аз вақт ба вақт навсозӣ кунем. Мо шуморо дар бораи тағйироти муҳим огоҳ хоҳем кард. Идомаи истифодаи хизматрасониҳои мо пас аз тағйирот қабул кардани сиёсати нав аст.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">9. Пайванд бо мо</h2>
              <p className="mb-4 leading-relaxed">
                Агар савол ё тавсияе дошта бошед дар бораи ин сиёсат, лутфан бо мо хабар диҳед:
              </p>
              <p className="mb-4 leading-relaxed">
                Email: yunusov.shahriyor98@gmail.com
              </p>
            </section>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-8 border-t border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
            <Link
              to="/register"
              className="text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Бозгашт ба саҳифаи бақайдгирӣ
            </Link>
            <Link
              to="/terms"
              className="text-brand-400 hover:text-brand-300 transition-colors"
            >
              Шароитҳои истифодабарӣ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

