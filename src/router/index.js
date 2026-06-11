import { createRouter, createWebHistory } from 'vue-router'
import ModelsView  from '../views/ModelsView.vue'
import CompareView from '../views/CompareView.vue'
import ImportView  from '../views/ImportView.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/',        redirect: '/compare' },
    { path: '/models',  component: ModelsView },
    { path: '/compare', component: CompareView },
    { path: '/import',  component: ImportView },
  ],
})
