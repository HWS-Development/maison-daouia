import { useTranslation } from "react-i18next"
import AvailabilityForm from "../booking/AvailabilityForm"
import ResponsiveImage from '../ResponsiveImage'

export default function Hero() {
  const { t } = useTranslation()

  return (
    <section
      className="relative flex home-hero"
      style={{
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "86vh"
      }}
    >
      <ResponsiveImage src="/images/Screenshot 2026-01-20 124710.png" alt={t('hero.subtitle')} sizes="100vw" priority className="absolute inset-0 w-full h-full object-cover" />
      {/* dark overlay like builder */}
      <div className="absolute inset-0 bg-black/45" />

      {/* LEFT-ALIGNED COPY with big spacing */}
      <div className="relative pt-60 z-10 mx-auto w-full max-w-6xl px-4 pb-14">
        <div className="max-w-2xl">
          <h1 className="text-white leading-tight font-semibold text-[36px] md:text-[66px]">
            {t("hero.title")}
          </h1>
          <p className="mt-3 text-white/90 text-base md:text-lg max-w-xl">
            {t("hero.subtitle")}
          </p>
          <AvailabilityForm />
        </div>
      </div> 

      {/* compensate fixed header space so text sits lower like the screenshot */}
      <div className="absolute top-0 h-14 w-full" aria-hidden />
    </section>
  )
}
