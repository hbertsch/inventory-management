import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import '@fontsource-variable/archivo/wdth.css'
import './styles/tokens.css'
import App from './App.vue'
import Dashboard from './views/Dashboard.vue'
import Inventory from './views/Inventory.vue'
import Orders from './views/Orders.vue'
import Demand from './views/Demand.vue'
import Spending from './views/Spending.vue'
import Reports from './views/Reports.vue'
import dialog from './directives/dialog'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // meta.filters: the filters that have an effect on the page
    { path: '/', component: Dashboard, meta: { filters: ['period', 'location', 'category', 'status'] } },
    { path: '/inventory', component: Inventory, meta: { filters: ['location', 'category'] } },
    { path: '/orders', component: Orders, meta: { filters: ['period', 'location', 'category', 'status'] } },
    { path: '/demand', component: Demand, meta: { filters: ['location', 'category'] } },
    { path: '/spending', component: Spending, meta: { filters: ['period'] } },
    { path: '/reports', component: Reports, meta: { filters: ['period', 'location', 'category', 'status'] } }
  ]
})

const app = createApp(App)
app.use(router)
app.directive('dialog', dialog)
app.mount('#app')
