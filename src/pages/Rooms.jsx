import { useTranslation } from "react-i18next"
import { rooms } from "../data/rooms"
import CustomHero from "../components/layout/CustomHero"
import { useEffect, useRef, useState } from "react"
import BookingLink from '../components/booking/BookingLink'
import DirectBooking from '../components/stay/DirectBooking'
import MealPlans from '../components/stay/MealPlans'
import FAQ from '../components/stay/FAQ'
import ResponsiveImage from '../components/ResponsiveImage'

/* ---------------------------
   Room Block
--------------------------- */
function RoomBlock({ slug, images, flip = false }) {
  const { t, i18n } = useTranslation()
  const base = `roomsPage.items.${slug}`

  /* 🔥 Slider state */
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const dialogRef = useRef(null)
  useEffect(() => {
    if (!open) return
    dialogRef.current?.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])

  const openSlider = (i) => {
    setIndex(i)
    setOpen(true)
  }

  const next = () => setIndex(current => (current + 1) % images.length)
  const prev = () => setIndex(current => (current - 1 + images.length) % images.length)

  /* Keyboard support */
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false)
      if (e.key === "ArrowRight") setIndex(current => (current + 1) % images.length)
      if (e.key === "ArrowLeft") setIndex(current => (current - 1 + images.length) % images.length)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, images.length])

  const Text = (
    <div className="space-y-4">
      <h2 className="text-2xl md:text-[28px] font-extrabold tracking-wide text-[#2f3a24] uppercase">
        {t(`${base}.title`)}
      </h2>
      <p className="text-[12px] tracking-wide text-[#6b6b6b] uppercase">
        {t(`${base}.meta`)}
      </p>
      <p className="text-[13px] font-semibold text-[#333]">
        {t(`${base}.beds`)}
      </p>
      <p className="mt-3 text-[15px] leading-7 text-[#333] max-w-3xl">
        {t(`${base}.desc`)}
      </p>
      <BookingLink room={slug} source="room-card">{i18n.language === 'fr' ? 'Réserver cette chambre' : 'Book this room'}</BookingLink>
    </div>
  )

  const Gallery = (
    <div className="grid grid-cols-2 gap-2 md:gap-3">
      {images.map((src, i) => (
        <button
          key={i}
          onClick={() => openSlider(i)}
            className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#506332]"
        >
          <ResponsiveImage sizes="(min-width: 1280px) 15vw, (min-width: 768px) 20vw, 50vw"
            src={src}
            alt={`${t(`${base}.title`)} — ${i18n.language === 'fr' ? 'vue' : 'view'} ${i + 1}`}
            loading="lazy" decoding="async"
            className="aspect-[4/3] w-full object-cover shadow cursor-zoom-in hover:opacity-90 transition"
          />
        </button>
      ))}
    </div>
  )

  return (
    <section className="py-10 md:mx-4 lg:mx-12 xl:mx-40">
      <div className="mx-auto w-full max-w-6xl px-4 grid gap-8 md:grid-cols-5">
        <div className="md:col-span-3">{Text}</div>
        <div className={`md:col-span-2 ${flip ? 'md:order-first' : ''}`}>{Gallery}</div>
      </div>

      {/* 🔥 SLIDER LIGHTBOX */}
      {open && (
        <dialog ref={dialogRef} onCancel={() => setOpen(false)} aria-label={t(`${base}.title`)} className="fixed inset-0 m-0 w-screen max-w-none h-[100svh] max-h-none bg-black/90 text-white open:flex items-center justify-center">

          {/* Close */}
          <button
            onClick={() => setOpen(false)}
            aria-label={i18n.language === 'fr' ? 'Fermer les photos' : 'Close photos'} className="absolute top-6 right-6 text-white text-3xl w-12 h-12"
          >
            ✕
          </button>

          {/* Prev */}
          <button
            onClick={prev}
            aria-label={i18n.language === 'fr' ? 'Photo précédente' : 'Previous photo'} className="absolute left-4 md:left-10 text-white text-4xl w-12 h-12"
          >
            ‹
          </button>

          {/* Image */}
          <ResponsiveImage sizes="90vw"
            src={images[index]}
            alt={`${t(`${base}.title`)} — ${index + 1}`}
            className="max-h-[90vh] max-w-[90vw] rounded shadow-xl"
          />

          {/* Next */}
          <button
            onClick={next}
            aria-label={i18n.language === 'fr' ? 'Photo suivante' : 'Next photo'} className="absolute right-4 md:right-10 text-white text-4xl w-12 h-12"
          >
            ›
          </button>
        </dialog>
      )}

    </section>
  )
}

/* ---------------------------
   Rooms Page
--------------------------- */
export default function Rooms() {
  const { t } = useTranslation()

  return (
    <>
      <CustomHero
        bgImage="rooms/Screenshot 2026-02-04 145949.png"
        title={t("roomsPage.title")}
        subtitle={t("roomsPage.subtitle")}
      />

      <div className="bg-[#f5f1e6] xl:px-32">
        <DirectBooking />
        {rooms.map((r, idx) => (
          <RoomBlock
            key={r.slug}
            slug={r.slug}
            images={r.images}
            flip={idx % 2 === 1}
          />
        ))}
        <MealPlans />
        <FAQ />
      </div>
    </>
  )
}
