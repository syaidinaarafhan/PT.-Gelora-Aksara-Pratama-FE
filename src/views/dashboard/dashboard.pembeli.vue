<script setup>
import { ref, onMounted } from 'vue'
import { NSpin, NEmpty, NButton, NIcon, NBadge, NModal, NCard, useMessage } from 'naive-ui'
import { CartOutline, LogOutOutline, AddOutline, RemoveOutline } from '@vicons/ionicons5'
import { useProducts } from '@/composable/useProduct'
import { logoutAuth } from '@/composable/logout'
import { useCart } from '@/composable/useCart'
import { useRouter } from 'vue-router'

const router = useRouter()
const message = useMessage()

const { products, loading, error, fetchProducts } = useProducts()
const { postCart, loading: cartLoading } = useCart()
const { logout, isLoggingOut } = logoutAuth()

const cartCount = ref(1)

// Modal state
const cartModalOpen = ref(false)
const selectedProduct = ref(null)
const qty = ref(1)

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID').format(price)
}

// Buka modal, simpan product yang diklik
function openCartModal(product) {
  selectedProduct.value = product
  qty.value = 1
  cartModalOpen.value = true
}

function closeCartModal() {
  cartModalOpen.value = false
  selectedProduct.value = null
  qty.value = 1
}

function increment() {
  if (qty.value < selectedProduct.value.stock) qty.value++
}

function decrement() {
  if (qty.value > 1) qty.value--
}

async function handleAddToCart() {
  const result = await postCart(selectedProduct.value.id, qty.value)
  cartCount.value++
    if (result) {
    message.success('Produk berhasil ditambahkan ke keranjang')
    closeCartModal()
  } else {
    message.error('Gagal menambahkan ke keranjang')
  }
}

function goToCart() {
  router.push('/pembeli/cart')
}

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="min-h-screen bg-[#F8FAFC] flex flex-col">

    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
      <h1 class="text-2xl font-bold text-gray-800">Products</h1>

      <div class="flex items-center gap-3">
        <n-button circle @click="goToCart">
          <n-badge :value="cartCount" :max="99">
            <n-icon size="20"><CartOutline /></n-icon>
          </n-badge>
        </n-button>
        <n-button type="error" :loading="isLoggingOut" @click="logout">
          <template #icon><n-icon><LogOutOutline /></n-icon></template>
          Logout
        </n-button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-6 py-6">

      <!-- Search Bar -->
      <div class="flex items-center gap-4 mb-6">
        <div class="flex-1 relative">
          <input
            type="text"
            placeholder="Search products..."
            class="w-full px-4 py-2 pl-10 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          />
          <svg class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex justify-center py-20">
        <n-spin size="large" />
      </div>

      <!-- Error -->
      <n-empty v-else-if="error" :description="error" class="py-20" />

      <!-- Product Grid -->
      <div v-else-if="products.length" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <div
          v-for="product in products"
          :key="product.id"
          class="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
        >
          <!-- Image -->
          <div class="aspect-square bg-gray-100 overflow-hidden">
            <img
              src="https://placehold.co/300x300/e2e8f0/64748b?text=Product"
              :alt="product.nama_product"
              class="w-full h-full object-cover"
            />
          </div>

          <!-- Info -->
          <div class="p-4">
            <h3 class="text-sm font-bold text-gray-800 mb-1 line-clamp-2">{{ product.nama_product }}</h3>
            <p class="text-base font-bold text-gray-900 mb-1">Rp{{ formatPrice(product.harga) }}</p>
            <p class="text-xs text-gray-400 mb-4">Stock: <span class="font-semibold text-gray-600">{{ product.stock }} pcs</span></p>

            <n-button
              type="primary"
              block
              :disabled="product.stock === 0"
              @click="openCartModal(product)"
            >
              {{ product.stock === 0 ? 'Out of Stock' : 'Add to Cart' }}
            </n-button>
          </div>
        </div>
      </div>

      <!-- Empty -->
      <n-empty v-else description="Belum ada produk tersedia" class="py-20" />

    </main>
  </div>

  <!-- Modal Add to Cart -->
  <n-modal v-model:show="cartModalOpen" :mask-closable="true" @mask-click="closeCartModal">
    <n-card
      class="!rounded-2xl !w-[420px]"
      :bordered="false"
      role="dialog"
      aria-modal="true"
    >
      <!-- Modal Header -->
      <template #header>
        <p class="text-base font-bold text-gray-800">Add to Cart</p>
      </template>

      <!-- Product Info di dalam modal -->
      <div v-if="selectedProduct" class="flex flex-col gap-4">

        <div class="flex gap-4 items-center">
          <img
            src="https://placehold.co/80x80/e2e8f0/64748b?text=Product"
            class="w-20 h-20 rounded-lg object-cover border border-gray-200"
          />
          <div>
            <p class="text-sm font-semibold text-gray-800 line-clamp-2">{{ selectedProduct.nama_product }}</p>
            <p class="text-base font-bold text-gray-900 mt-1">Rp{{ formatPrice(selectedProduct.harga) }}</p>
            <p class="text-xs text-gray-400 mt-0.5">Stock: {{ selectedProduct.stock }} pcs</p>
          </div>
        </div>

        <!-- Qty Counter -->
        <div class="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
          <span class="text-sm font-semibold text-gray-600">Quantity</span>
          <div class="flex items-center gap-3">
            <button
              @click="decrement"
              :disabled="qty <= 1"
              class="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <n-icon size="16"><RemoveOutline /></n-icon>
            </button>
            <span class="text-base font-bold text-gray-800 w-6 text-center">{{ qty }}</span>
            <button
              @click="increment"
              :disabled="qty >= selectedProduct.stock"
              class="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <n-icon size="16"><AddOutline /></n-icon>
            </button>
          </div>
        </div>

        <!-- Total -->
        <div class="flex justify-between items-center px-1">
          <span class="text-sm text-gray-500">Total</span>
          <span class="text-base font-bold text-gray-900">Rp{{ formatPrice(selectedProduct.harga * qty) }}</span>
        </div>

      </div>

      <!-- Footer Buttons -->
      <template #footer>
        <div class="flex gap-2 justify-end">
          <n-button secondary @click="closeCartModal">Cancel</n-button>
          <n-button type="primary" :loading="cartLoading" @click="handleAddToCart">
            Add to Cart
          </n-button>
        </div>
      </template>

    </n-card>
  </n-modal>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>