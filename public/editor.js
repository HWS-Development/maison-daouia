let settings
const field = id => document.getElementById(id)
fetch('/content/settings.json').then(response => {
  if (!response.ok) throw new Error('Settings unavailable')
  return response.json()
}).then(data => {
  settings = data
  field('enabled').checked = data.directOffer.enabled
  field('percent').value = data.directOffer.percent
  field('endsOn').value = data.directOffer.endsOn
  field('cityTax').value = data.cityTax
  for (const [prefix, plan] of [['half', 'halfBoard'], ['full', 'fullBoard']]) {
    for (const age of ['under4', 'child', 'adult']) field(`${prefix}-${age}`).value = data.meals[plan][age]
  }
  document.querySelector('button').disabled = false
  field('status').textContent = 'Valeurs actuelles chargées.'
}).catch(() => { field('status').textContent = 'Impossible de charger les tarifs. Réessayez plus tard.' })
field('editor').addEventListener('submit', event => {
  event.preventDefault()
  if (!settings) return
  settings.directOffer = { enabled: field('enabled').checked, percent: Number(field('percent').value), endsOn: field('endsOn').value }
  settings.cityTax = Number(field('cityTax').value)
  for (const [prefix, plan] of [['half', 'halfBoard'], ['full', 'fullBoard']]) {
    for (const age of ['under4', 'child', 'adult']) settings.meals[plan][age] = Number(field(`${prefix}-${age}`).value)
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(settings, null, 2) + '\n'], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'settings.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  field('status').textContent = 'Fichier préparé. Importez-le dans GitHub pour publier les modifications.'
})
