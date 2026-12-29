import settings from '../../public/content/settings.json'
import { offerActive } from '../lib/contact'
export function faqItems(lang) {
  const { meals: m, cityTax, adultAge, directOffer } = settings
  const under4Free = m.halfBoard.under4 === 0 && m.fullBoard.under4 === 0
  return lang.startsWith('en') ? [
    ['How far are you from central Marrakech?', '25 minutes. We can arrange your transfer.'],
    ['Is breakfast included?', 'Yes, it is included in our rates.'],
    ['Can we have separate beds?', 'Yes, in the TERRE, LAVANDE, FORÊT and RIVIÈRE rooms: one king-size bed or two single beds.'],
    ['Which suite is best for a family?', 'CHAMPS and FRUITS sleep up to 4, with one king-size bed and two single beds. NEIGE and RIVIÈRE sleep up to 3, with a single bed for the third guest.'],
    ['Can we book the whole house?', 'Yes, for up to 20 guests, on quotation.'],
    ['Why book direct?', offerActive() ? `You get ${directOffer.percent}% off your room with breakfast.` : 'Breakfast is included, and our team helps you plan your stay.'],
    ['Can we have lunch or dinner at the house?', `Yes. Add half board (${m.halfBoard.adult} MAD) or full board (${m.fullBoard.adult} MAD) to your booking, per adult and per night. Ages 4 to ${adultAge - 1}: ${m.halfBoard.child} MAD and ${m.fullBoard.child} MAD. ${under4Free ? 'Free for under 4s.' : `Under 4: ${m.halfBoard.under4} MAD and ${m.fullBoard.under4} MAD.`}`],
    ['Do children pay for the room?', `No, children under ${adultAge} stay free, within the capacity of the room.`],
    ['Is there a city tax?', `Yes, ${cityTax} MAD per person per night from age ${adultAge}. It is added to your booking total.`],
    ['Can we cancel?', 'With the flexible rate, you can cancel free of charge up to 30 days before arrival; after that, 50% of the stay is charged. In case of no-show, 100% of the stay is charged. The non-refundable rate is paid in full when you book.'],
  ] : [
    ['À quelle distance êtes-vous du centre de Marrakech ?', 'À 25 minutes. Nous pouvons organiser votre transfert.'],
    ['Le petit-déjeuner est-il compris ?', 'Oui, il est compris dans nos tarifs.'],
    ['Peut-on avoir des lits séparés ?', 'Oui, dans les chambres TERRE, LAVANDE, FORÊT et RIVIÈRE : un king size ou deux lits simples.'],
    ['Quelle suite choisir en famille ?', 'CHAMPS et FRUITS accueillent jusqu’à 4 personnes, avec un king size et deux lits simples. NEIGE et RIVIÈRE accueillent jusqu’à 3 personnes, avec un lit simple pour la troisième.'],
    ['Peut-on privatiser la maison ?', 'Oui, jusqu’à 20 personnes, sur devis.'],
    ['Pourquoi réserver en direct ?', offerActive() ? `Vous profitez de ${directOffer.percent} % de remise sur votre chambre avec petit-déjeuner.` : 'Le petit-déjeuner est compris et notre équipe vous accompagne pour préparer votre séjour.'],
    ['Peut-on dîner ou déjeuner sur place ?', `Oui. Ajoutez la demi-pension (${m.halfBoard.adult} DH) ou la pension complète (${m.fullBoard.adult} DH) à votre réservation, par adulte et par nuit. De 4 à ${adultAge - 1} ans : ${m.halfBoard.child} DH et ${m.fullBoard.child} DH. ${under4Free ? 'Gratuit avant 4 ans.' : `Avant 4 ans : ${m.halfBoard.under4} DH et ${m.fullBoard.under4} DH.`}`],
    ['Les enfants paient-ils la chambre ?', `Non, l’hébergement est gratuit avant ${adultAge} ans, dans la limite des places de la chambre.`],
    ['Y a-t-il une taxe de séjour ?', `Oui, ${cityTax} DH par personne et par nuit à partir de ${adultAge} ans. Elle est ajoutée au total de votre réservation.`],
    ['Peut-on annuler ?', 'Avec le tarif flexible, l’annulation est gratuite jusqu’à 30 jours avant l’arrivée, puis 50 % du séjour est débité. En cas de non-présentation, 100 % du séjour est débité. Le tarif non remboursable est payé en totalité à la réservation.'],
  ]
}
export const privateContent = {
  fr: { nav: 'Privatisation et retraites', title: 'La maison pour vous, jusqu’à 20 personnes',
    text: 'Réservez les sept chambres et suites pour une fête de famille, un séjour entre amis, une retraite de yoga ou une équipe en déplacement. Vous profitez de la piscine, des jardins, du hammam et de notre grand espace couvert, idéal pour le yoga. Donnez-nous vos dates et le nombre de personnes : nous vous préparons un devis.',
    button: 'Demander un devis sur WhatsApp' },
  en: { nav: 'Private hire & retreats', title: 'The house to yourselves, up to 20 guests',
    text: 'Book all seven rooms and suites for a family celebration, a stay with friends, a yoga retreat or a team getaway. Enjoy the pool, the gardens, the hammam and our large covered space, ideal for yoga. Tell us your dates and the size of your group, and we will prepare a quote.',
    button: 'Request a quote on WhatsApp' },
}
