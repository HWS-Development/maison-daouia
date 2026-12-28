import { useTranslation } from "react-i18next"
import BookingLink from '../booking/BookingLink'
import ResponsiveImage from '../ResponsiveImage'

export default function AboutSection() {
  const { t } = useTranslation()

  return (
    <section className="pt-28 pb-16">
      <div className="mx-auto w-full max-w-6xl px-4">
        {/* two-column */}
        <div className="grid gap-8 md:grid-cols-2 items-start">
          <div>
            <h2 className="title uppercase">
              {t("about.title")}
            </h2>

            <div className="mt-6 space-y-4 text-sm leading-7 text-text md:text-[15px]">
              <p>{t("about.p1")}</p>
              <p>{t("about.p2")}</p>
            </div>
          </div>

          <div className="flex justify-end">
            <ResponsiveImage
              src="/images/Screenshot 2026-02-04 144926.png"
              alt="Maison Daouia"
              loading="lazy" decoding="async"
              className="w-full max-w-[400px] shadow"
            />
          </div>
        </div>

        {/* centered reserve button below block, like the reference */}
        <div className="mt-6 flex justify-center">
          <BookingLink source="about"
            className="btn !px-16"
          >
            {t("hero.book")}
          </BookingLink>
        </div>
      </div>
    </section>
  )
}
