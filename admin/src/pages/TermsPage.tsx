import { Link } from 'react-router-dom';

export default function TermsPage() {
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Шароитҳои истифодабарӣ
            </h1>
            <p className="text-slate-400">
              Охирин навсозӣ: {new Date().toLocaleDateString('tg-TJ', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-invert max-w-none space-y-6 text-slate-300">
            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">1. Қабули шартҳои истифодабари</h2>
              <p className="mb-4 leading-relaxed">
                Бо истифодаи системаи идоракунии китобҳои Китобхонаи Миллионер, шумо қабул мекунед, ки ин шартҳоро риоя кунед. 
                Агар шумо бо ин шартҳо розӣ набошед, лутфан аз система истифода набаред.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">2. Истифодаи хизматрасониҳо</h2>
              <p className="mb-4 leading-relaxed">
                Шумо метавонед системаро танҳо барои мақсадҳои қонунии тиҷоратӣ истифода баред. Мамнуъ аст:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Истифода барои мақсадҳои номувофиқ ва ғайриқонунӣ</li>
                <li>Таҷовуз ба системаҳо ё маълумоти корбарони дигар</li>
                <li>Таҳия ва нашри мундариҷаи озоррасон ё мутафовир</li>
                <li>Истифодаи маълумоти корбарони дигар бе иҷозат</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">3. Ҳисобҳои корбарӣ</h2>
              <p className="mb-4 leading-relaxed">
                Шумо масъулияти муҳофизати маълумоти воридшавӣ (парол ва email) -ро доред. Шумо бояд:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Маълумоти дуруст ва воқеӣ пешниҳод кунед</li>
                <li>Пароли бехатар нигоҳ доред</li>
                <li>Ҳамаи фаъолиятҳои дар ҳисоби шумо анҷомшударо ба уҳда бигиред</li>
                <li>Маълумоти ҳисобро навсозӣ кунед, агар тағйир ёфта бошад</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">4. Мундариҷаи корбар</h2>
              <p className="mb-4 leading-relaxed">
                Шумо масъулияти ҳамаи мундариҷае, ки дар система пешниҳод мекунед (китобҳо, тавсифотҳо, тасвирҳо ва ғайра) доред. Шумо кафолат медиҳед, ки:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Шумо ҳуқуқ доред, ки ин мундариҷаро нашр кунед</li>
                <li>Мундариҷа қонунӣ ва мутафовир нест</li>
                <li>Мундариҷа ҳуқуқҳои шахсони сеюмро поёмол намекунад</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">5. Ҳуқуқҳои молӣ</h2>
              <p className="mb-4 leading-relaxed">
                Ҳамаи мундариҷаи система (дизайн, логотипҳо, рамзҳо, матнҳо) моликияти қонунии Китобхонаи Миллионер аст.
                Истифодаи мундариҷа бе иҷозати мо мамнуъ аст.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">6. Бекор кардани хизматрасонӣ</h2>
              <p className="mb-4 leading-relaxed">
                Мо ҳуқуқ дорем, ки ҳисобҳоро маҳдуд ё бекор кунем, агар:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Шумо ин шартҳоро риоя накунед</li>
                <li>Фаъолияти ғайриқонуниро анҷом диҳед</li>
                <li>Ба системаҳо ё корбарони дигар озор расонед</li>
                <li>Системаро ба мақсадҳои номувофиқ истифода баред</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">7. Масулияти хидмат</h2>
              <p className="mb-4 leading-relaxed">
                Система "ҳамчунон ки аст" пешниҳод мешавад. Мо кафолат намедиҳем, ки хизматрасонӣ бе хатогӣ, бе таъхир ё бе нокомӣ хоҳад буд. 
                Мо ҳамаи масъулиятҳои техникии системаро ба уҳда мегирем ва дар аввалин фурсат хатогиҳои ба амаломадаро бартараф мекунем.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">8. Тағйироти шартҳои истифодабари</h2>
              <p className="mb-4 leading-relaxed">
                Мо метавонем ин шартҳоро аз вақт ба вақт тағйир диҳем. Тағйироти муҳим ба шумо хабар дода мешавад. 
                Идомаи истифодаи хизматрасонӣ пас аз тағйирот қабул кардани шартҳои нав аст.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">9. Қонунҳои мутобиқ</h2>
              <p className="mb-4 leading-relaxed">
                Ин шартҳо бо қонунҳои Ҷумҳурии Тоҷикистон мутобиқанд. 
                Ҳамаи низоъ ва нофаҳмиҳо бояд бо воситаҳои қонунӣ ҳал карда шаванд.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white mb-4">10. Пайванд бо мо</h2>
              <p className="mb-4 leading-relaxed">
                Агар савол ё тавсияе дошта бошед дар бораи ин шартҳо, лутфан бо мо нависед:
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
              to="/privacy-policy"
              className="text-brand-400 hover:text-brand-300 transition-colors"
            >
              Сиёсати маълумотҳои шахсӣ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

