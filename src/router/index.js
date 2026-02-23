import { createRouter, createWebHistory } from "vue-router"
import { useAuthStore } from "@/lib/auth"

import login from "@/views/auth/login.vue"
import register from "@views/auth/register.vue"

// pembeli
const pembeliDashboard = () => import('../views/dashboard/dashboard.pembeli.vue')
const halamanKeranjang = () => import('../views/pembeli/keranjang.vue')
const halamanOrder = () => import('../views/pembeli/checkout.vue')

// penjual
const penjualDashboard = () => import('../views/dashboard/dashboard.penjual.vue')
const orderManagement = () => import('../views/penjual/orderManagement.vue')
const stockHistory = () => import('../views/penjual/stockHistory.vue')

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: login },
    { path: '/register', component: register },

    // Pembeli
    { 
      path: '/pembeli', 
      component: pembeliDashboard, 
      meta: { requiresAuth: true, roles: ['Pembeli'] } 
    },
    { 
      path: '/pembeli/cart', 
      component: halamanKeranjang, 
      meta: { requiresAuth: true, roles: ['Pembeli'] } 
    },
    { 
      path: '/pembeli/checkout', 
      component: halamanOrder, 
      meta: { requiresAuth: true, roles: ['Pembeli'] } 
    },

    // Penjual
    { 
      path: '/penjual/products', 
      component: penjualDashboard, 
      meta: { requiresAuth: true, roles: ['Penjual'] } 
    },
    { 
      path: '/penjual/orders', 
      component: orderManagement, 
      meta: { requiresAuth: true, roles: ['Penjual'] } 
    },
    { 
      path: '/penjual/stock', 
      component: stockHistory, 
      meta: { requiresAuth: true, roles: ['Penjual'] } 
    },
  ]
})

// ✅ MODERN GUARD - NO next() CALLS!
router.beforeEach(async (to, from) => {
  const auth = useAuthStore()

  console.log('🔒 Guard:', from.path, '→', to.path)

  // 1. Hydrate if needed
  if (!auth.hydrated) {
    console.log('💧 Hydrating...')
    await auth.hydrate()
  }

  console.log('👤 Auth:', { isAuthed: auth.isAuthed, role: auth.role })

  // 2. Public routes
  if (!to.meta?.requiresAuth) {
    console.log('🌐 Public route')
    
    // Redirect if already logged in
    if (to.path === '/login' && auth.isAuthed) {
      const redirect = auth.role === 'Penjual' ? '/penjual' : '/pembeli'
      console.log('🔀 Already logged in, redirect to:', redirect)
      return redirect
    }
    
    console.log('✅ Allow public')
    return true
  }

  // 3. Check auth
  if (!auth.isAuthed) {
    console.log('❌ Not authenticated')
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  // 4. Check role
  const allowedRoles = to.meta.roles || []
  if (allowedRoles.length && !allowedRoles.includes(auth.role)) {
    const redirect = auth.role === 'Penjual' ? '/penjual' : '/pembeli'
    console.log('❌ Role mismatch, redirect to:', redirect)
    return redirect
  }

  console.log('✅ Allow navigation')
  return true
})