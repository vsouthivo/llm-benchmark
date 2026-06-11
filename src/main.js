import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import router from './router/index.js'
import { useBenchmarksStore } from './stores/benchmarks.js'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia).use(router)

const store = useBenchmarksStore()
store.loadBaselines()

app.mount('#app')
