import { handleContact } from '../../server/contact.js'

export function onRequest({ request }) {
  return handleContact(request, request.headers.get('cf-connecting-ip'))
}
