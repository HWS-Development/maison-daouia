import { useTranslation } from 'react-i18next'
import { faqItems } from '../../data/stay'
export default function FAQ() {
  const { i18n } = useTranslation()
  return <section className="content-section">
    <h2 className="title mb-8">{i18n.language === 'fr' ? 'Questions fréquentes' : 'Frequently asked questions'}</h2>
    {faqItems(i18n.language).map(([question, answer]) => <details key={question} className="border-b border-[#879b61]/30 py-3">
      <summary className="cursor-pointer py-2 font-semibold">{question}</summary><p className="py-3 leading-7">{answer}</p>
    </details>)}
  </section>
}
