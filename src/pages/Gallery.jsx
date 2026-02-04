import { useTranslation } from "react-i18next"
import GallerySection from "../components/gallery/GallerySection"
import CustomHero from "../components/layout/CustomHero"
import TranquilitySection from "../components/gallery/TranquilitySection"

export default function Gallery() {
  const { t } = useTranslation()
  return (
    <>
      <CustomHero bgImage='rooms/Screenshot 2026-02-04 145949.png' title={t('galleryPage.hero_title')} subtitle={t('galleryPage.hero_ubtitle')} />
      <div className="bg-[#f5f1e6]">
        <GallerySection showHeader />
        <TranquilitySection />
      </div>    
    </>
  )
}