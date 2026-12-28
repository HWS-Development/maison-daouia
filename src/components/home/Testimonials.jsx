import { useTranslation } from 'react-i18next'
import settings from '../../../public/content/settings.json'
export default function Testimonials() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  if (!settings.reviews.length) return null
  return <section className="py-16">
    <div className="mx-auto max-w-6xl px-4">
      <h2 className="text-center title">{t('testimonials.title')}</h2>
      <p className="mt-2 text-center text-gray-700">{t('testimonials.subtitle')}</p>
      <div className="reviews-slider mt-8 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4" tabIndex="0" role="region" aria-label={t('testimonials.title')}>
        {settings.reviews.map(review => <article key={review.source} className="snap-start shrink-0 w-full md:w-[48%] rounded-xl bg-white p-6 shadow-md flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4"><p className="font-semibold">{review.name}</p><p className="text-[#8b682c]" aria-label={`${review.rating}/5`}>{'★'.repeat(review.rating)}</p></div>
          <blockquote className="leading-7">{review[lang]}</blockquote>
          <p className="text-sm mt-4 text-gray-600">{review.originalLanguage !== lang ? (lang === 'fr' ? 'Traduction · ' : 'Translation · ') : ''}{lang === 'fr' ? 'Avis Google Maps, extrait' : 'Google Maps review, excerpt'}</p>
          <div className="mt-auto pt-4 flex flex-wrap gap-4 justify-between text-sm"><time dateTime={new Date(review.publishedAt).toISOString()}>{new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'Africa/Casablanca' }).format(review.publishedAt)}</time><a className="underline" href={review.source} target="_blank" rel="noopener noreferrer">{lang === 'fr' ? 'Voir la source' : 'View source'}</a></div>
        </article>)}
      </div>
    </div>
  </section>
}
