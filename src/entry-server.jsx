import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { Site } from './App'
export { hotelSchema } from './lib/seo'
export function render(url) { return renderToString(<StaticRouter location={url}><Site /></StaticRouter>) }
