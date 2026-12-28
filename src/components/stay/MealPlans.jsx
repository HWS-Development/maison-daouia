import { useTranslation } from 'react-i18next'
import settings from '../../../public/content/settings.json'
export default function MealPlans() {
  const { i18n } = useTranslation()
  const fr = i18n.language === 'fr'
  const money = value => value === 0 ? (fr ? 'Gratuit' : 'Free') : `${value} ${fr ? 'DH' : 'MAD'}`
  return <section className="content-section">
    <h2 className="title mb-5">{fr ? 'Repas, enfants et conditions' : 'Meals, children and conditions'}</h2>
    <p className="mb-5">{fr ? 'Par personne et par nuit, en plus de la chambre avec petit-déjeuner.' : 'Per person and per night, in addition to the room with breakfast.'}</p>
    <div className="overflow-x-auto"><table className="w-full text-left border-collapse meal-table">
      <thead><tr>{(fr ? ['Formule', 'Moins de 4 ans', `4 à ${settings.adultAge - 1} ans`, `Dès ${settings.adultAge} ans`] : ['Meal plan', 'Under 4', `Ages 4 to ${settings.adultAge - 1}`, `Ages ${settings.adultAge} and over`]).map(text => <th scope="col" key={text}>{text}</th>)}</tr></thead>
      <tbody>{['halfBoard', 'fullBoard'].map((key, index) => <tr key={key}><th scope="row">{fr ? ['Demi-pension (dîner)', 'Pension complète (déjeuner et dîner)'][index] : ['Half board (dinner)', 'Full board (lunch and dinner)'][index]}</th>{['under4', 'child', 'adult'].map(age => <td key={age}>{money(settings.meals[key][age])}</td>)}</tr>)}</tbody>
    </table></div>
    <p className="mt-5 leading-7">{fr ? `L’hébergement est gratuit avant ${settings.adultAge} ans, dans la limite des places de la chambre. Taxe de séjour : ${settings.cityTax} DH par personne et par nuit dès ${settings.adultAge} ans, ajoutée au total de la réservation.` : `Children under ${settings.adultAge} stay free, within room capacity. City tax: ${settings.cityTax} MAD per person per night from age ${settings.adultAge}, added to the booking total.`}</p>
  </section>
}
