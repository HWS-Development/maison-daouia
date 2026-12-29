import { handleContact } from '../server/contact.js'

export default {
  fetch(request) {
    return handleContact(request, request.headers.get('x-real-ip'))
  },
}
