import { handleContact } from '../server/contact.js'

// Vercel Node.js function. Keep transport credentials out of the Vite build.
export default {
  fetch(request) {
    return handleContact(request, process.env, request.headers.get('x-real-ip'))
  },
}
