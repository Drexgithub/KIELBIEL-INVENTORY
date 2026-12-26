import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '../styles.css'
import './assets/styles.css'
import './assets/uventra.css'
import './assets/onlygenius.css'
import './assets/glass.css'

const app = createApp(App)

app.use(router)
app.mount('#app')

// Lets the installed or deployed system open without internet. Left out of
// "npm run dev", where stored files would hide code changes.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(err => console.warn('Offline mode is not available:', err))
  // Ask the browser not to clear the saved records of an installed app
  if (matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.()
}
