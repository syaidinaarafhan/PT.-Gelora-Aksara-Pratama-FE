<script setup>
import { onMounted, ref } from 'vue'
import { NSpin, NEmpty, NButton, NIcon } from 'naive-ui'
import { ArrowBackOutline } from '@vicons/ionicons5'
import { useCheckout } from '@/composable/useCheckout'
import { logoutAuth } from '@/composable/logout'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const { getOrder, createOrder, orderItems, loading, error } = useCheckout()
const { logout, isLoggingOut } = logoutAuth()

const order_id = route.query.order_id
const confirmLoading = ref(false)

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID').format(price)
}

async function handleConfirmOrder() {
  confirmLoading.value = true
  const result = await createOrder(order_id)
  confirmLoading.value = false

  if (result) {
    message.success('Pembayaran berhasil!')
    router.push('/pembeli')
  } else {
    message.error('Pembayaran gagal, coba lagi')
  }
}

onMounted(() => {
  if (!order_id) {
    router.push('/pembeli')
    return
  }
  getOrder(order_id)
})
</script>

<template>
  <div class="min-h-screen bg-[#F8FAFC]">

    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
      <div class="flex items-center gap-3">
        <button @click="router.back()" class="text-gray-500 hover:text-gray-800 transition">
          <n-icon size="20"><ArrowBackOutline /></n-icon>
        </button>
        <h1 class="text-xl font-bold text-gray-800">Checkout</h1>
      </div>
      <n-button type="error" :loading="isLoggingOut" @click="logout">Logout</n-button>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-20">
      <n-spin size="large" />
    </div>

    <!-- Error -->
    <n-empty v-else-if="error" :description="error" class="py-20" />

    <!-- Content -->
    <div v-else-if="orderItems" class="max-w-lg mx-auto px-6 py-8">
      <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

        <!-- Title -->
        <div class="px-6 py-5 border-b border-gray-100">
          <h2 class="text-sm font-bold text-gray-800 uppercase tracking-widest">Billing Summary</h2>
          <p class="text-xs text-gray-400 font-mono mt-1">{{ orderItems.id }}</p>
        </div>

        <!-- Order Items -->
        <div class="divide-y divide-gray-50 px-6">
          <div
            v-for="item in orderItems.orderItems"
            :key="item.id"
            class="flex gap-4 py-4 items-center"
          >
            <!-- Gambar -->
            <div class="w-14 h-14 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
              <img
                src="https://placehold.co/56x56/e2e8f0/64748b?text=Product"
                :alt="item.product.nama_product"
                class="w-full h-full object-cover"
              />
            </div>

            <!-- Info -->
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                {{ item.product.nama_product }}
              </p>
              <p class="text-xs text-gray-400 mt-0.5">
                {{ item.quantity }} pcs × Rp{{ formatPrice(item.price) }}
              </p>
            </div>

            <!-- Subtotal -->
            <p class="text-sm font-semibold text-gray-800 flex-shrink-0">
              Rp{{ formatPrice(item.quantity * item.price) }}
            </p>
          </div>
        </div>

        <!-- Total + Button -->
        <div class="px-6 py-5 bg-gray-50 border-t border-gray-100">

          <div class="flex justify-between items-center mb-1">
            <span class="text-xs text-gray-400">Tax</span>
            <span class="text-xs text-gray-400">Included</span>
          </div>

          <div class="flex justify-between items-center mb-5 pt-3 border-t border-gray-200">
            <span class="text-sm font-bold text-gray-700 uppercase tracking-wide">Total</span>
            <span class="text-lg font-bold text-gray-900">Rp{{ formatPrice(orderItems.total) }}</span>
          </div>

          <button
            @click="handleConfirmOrder"
            :disabled="confirmLoading"
            class="w-full bg-gray-900 text-white text-xs font-bold uppercase tracking-widest py-3.5 rounded-lg hover:bg-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ confirmLoading ? 'Memproses...' : 'Confirm Order' }}
          </button>

        </div>
      </div>
    </div>

  </div>
</template>