import { createApp } from 'vue'
import App from './App.vue'
import router from './Direccionamientos.js' // <-- 1. Importa tu router

const app = createApp(App)

app.use(router) // <-- 2. Dile a la app que use el router

app.mount('#app') // <-- 3. Monta la aplicación