import { useTranslation } from "react-i18next"
import { galleryImages } from "../../data/gallery"
import ResponsiveImage from '../ResponsiveImage'
import { imageSource } from '../../lib/media'

export default function GallerySection({ showHeader = true }) {
  const { t } = useTranslation()

  return (
    <section className="bg-[#f5f1e6]">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-14">
        {showHeader && ( 
          <div className="mb-12 md:mb-16">
            <h2 className="text-center title font-semibold ">
              {t("galleryPage.title")}
            </h2>
            <p className="mt-2 text-center text-gray-700">
              {t("galleryPage.subtitle")}
            </p>
          </div>
        )}

        {/* Grid */}
        <div className="mt-6 md:mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {galleryImages.map((src, i) => (
            <a
              key={i}
              href={imageSource(src)}
              target="_blank"
              rel="noreferrer"
              className="block"
            >
              <ResponsiveImage sizes="(min-width: 1024px) 190px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
                src={src}
                alt={`${t('galleryPage.title')} Maison Daouia — ${i + 1}`}
                className="w-full aspect-[4/3] object-cover rounded shadow-sm hover:opacity-95 transition"
                loading="lazy"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
