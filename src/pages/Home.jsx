import Hero from "../components/layout/Hero"
import AboutSection from "../components/home/AboutSection"
import ServicesSection from "../components/home/ServicesSection"
import Testimonials from "../components/home/Testimonials"
import LocationSection from "../components/home/LocationSection"
import DirectBooking from '../components/stay/DirectBooking'

export default function Home() {
  return (
    <div className="bg-[#fdfbf5]">
      <Hero />
      <AboutSection />
      <DirectBooking />
      <ServicesSection />
      <Testimonials />
      <LocationSection />
    </div>
  )
}
