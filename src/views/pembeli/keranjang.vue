<script setup>
import { ref, computed, onMounted } from 'vue'
import { NSpin, NEmpty, NButton, NIcon, NCheckbox, NModal, NCard } from 'naive-ui'
import { TrashOutline, AddOutline, RemoveOutline, ArrowBackOutline } from '@vicons/ionicons5'
import { useCart } from '@/composable/useCart'
import { logoutAuth } from '@/composable/logout'
import { useCheckout } from '@/composable/useCheckout'
import { useRouter } from 'vue-router'

const router = useRouter()
const { fetchCart, deleteCart, carts, loading, error } = useCart()
const { logout, isLoggingOut } = logoutAuth()

// ID item yang dicentang
const selectedIds = ref([])

// Computed: item yang dipilih
const selectedItems = computed(() =>
  carts.value.filter(item => selectedIds.value.includes(item.id))
)

// Computed: total harga item yang dipilih
const totalHarga = computed(() =>
  selectedItems.value.reduce((sum, item) => sum + item.product.harga * item.quantity, 0)
)

const hasSelected = computed(() => selectedIds.value.length > 0)

// DELETE MODAL
const deleteModalOpen = ref(false)
const targetDeleteId = ref(null)

// UNTUK CREATE ORDER
const { makeOrder } = useCheckout()

function toggleSelect(id) {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  } else {
    selectedIds.value.push(id)
  }
}

function isSelected(id) {
  return selectedIds.value.includes(id)
}

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID').format(price)
}

function confirmDelete(cartItemsId) {
  targetDeleteId.value = cartItemsId
  deleteModalOpen.value = true
}

async function handleRemove() {
  await deleteCart(targetDeleteId.value)
  selectedIds.value = selectedIds.value.filter(i => i !== targetDeleteId.value)
  await fetchCart()
  deleteModalOpen.value = false
  targetDeleteId.value = null
}

async function handleCheckout() {
  const order_id = await makeOrder(selectedIds.value)
  if (order_id) {
    router.push({ path: '/pembeli/checkout', query: { order_id } })
  }
}

onMounted(() => {
  fetchCart()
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
        <h1 class="text-xl font-bold text-gray-800">Keranjang</h1>
      </div>
      <n-button type="error" :loading="isLoggingOut" @click="logout">Logout</n-button>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-20">
      <n-spin size="large" />
    </div>

    <!-- Error -->
    <n-empty v-else-if="error" :description="error" class="py-20" />

    <!-- Empty -->
    <n-empty v-else-if="!carts.length" description="Keranjang kamu kosong" class="py-20">
      <template #extra>
        <n-button type="primary" @click="router.push('/pembeli')">Belanja Sekarang</n-button>
      </template>
    </n-empty>

    <!-- Content -->
    <div v-else class="max-w-6xl mx-auto px-6 py-8 flex gap-8 items-start">

      <!-- Kiri: List Cart Items -->
      <div class="flex-1 flex flex-col gap-3">
        <div
          v-for="item in carts"
          :key="item.id"
          class="flex gap-5 py-6 px-5 bg-white rounded-xl border border-gray-200 group" 
        >
          <!-- Checkbox -->
          <div class="flex items-start pt-1">
            <input
              type="checkbox"
              :checked="isSelected(item.id)"
              @change="toggleSelect(item.id)"
              class="w-4 h-4 mt-1 accent-gray-800 cursor-pointer"
            />
          </div>

          <!-- Gambar -->
          <div class="w-28 h-28 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
            <img
              src="https://placehold.co/112x112/e2e8f0/64748b?text=Product"
              :alt="item.product.nama_product"
              class="w-full h-full object-cover"
            />
          </div>

          <!-- Info -->
          <div class="flex-1 min-w-0">
            <div class="flex justify-between items-start gap-4">
              <div>
                <h3 class="text-sm font-bold text-gray-900 uppercase tracking-wide">
                  {{ item.product.nama_product }}
                </h3>
                <p class="text-sm text-gray-500 mt-0.5">
                  Rp{{ formatPrice(item.product.harga) }}
                </p>
              </div>
              <!-- Tombol hapus -->
              <button
                @click="confirmDelete(item.id)"
                class="text-gray-300 hover:text-red-400 transition opacity-0 group-hover:opacity-100"
              >
                <n-icon size="18"><TrashOutline /></n-icon>
              </button>
            </div>

            <!-- Qty -->
            <div class="flex items-center gap-2 mt-4">
              <span class="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mr-2">Quantity</span>
              <button
                @click="item.quantity > 1 && item.quantity--"
                class="w-6 h-6 border border-gray-300 rounded flex items-center justify-center text-gray-500 hover:bg-gray-100 transition"
              >
                <n-icon size="12"><RemoveOutline /></n-icon>
              </button>
              <span class="text-sm font-semibold text-gray-800 w-5 text-center">{{ item.quantity }}</span>
              <button
                @click="item.quantity < item.product.stock && item.quantity++"
                class="w-6 h-6 border border-gray-300 rounded flex items-center justify-center text-gray-500 hover:bg-gray-100 transition"
              >
                <n-icon size="12"><AddOutline /></n-icon>
              </button>
            </div>
          </div>

        </div>
      </div>

      <!-- Kanan: Summary Box (muncul kalau ada yang dicentang) -->
      <transition name="slide-up">
        <div
          v-if="hasSelected"
          class="w-72 flex-shrink-0 bg-white border border-gray-200 rounded-xl p-5 sticky top-24 shadow-sm"
        >
          <h2 class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Order Summary</h2>

          <!-- List item yang dipilih -->
          <div class="flex flex-col gap-2 mb-4">
            <div
              v-for="item in selectedItems"
              :key="item.id"
              class="flex justify-between items-start gap-2"
            >
              <span class="text-xs text-gray-600 leading-snug line-clamp-1 flex-1">
                {{ item.product.nama_product }}
              </span>
              <span class="text-xs font-semibold text-gray-800 flex-shrink-0">
                Rp{{ formatPrice(item.product.harga * item.quantity) }}
              </span>
            </div>
          </div>

          <!-- Total -->
          <div class="flex justify-between items-center border-t border-gray-200 pt-3 mb-5">
            <span class="text-sm font-bold text-gray-700 uppercase tracking-wide">Total</span>
            <span class="text-base font-bold text-gray-900">Rp{{ formatPrice(totalHarga) }}</span>
          </div>

          <!-- Tombol Checkout -->
          <button
            @click="handleCheckout"
            class="w-full bg-gray-900 text-white text-xs font-bold uppercase tracking-widest py-3 rounded-lg hover:bg-gray-700 transition"
          >
            Proceed to Checkout
          </button>
        </div>
      </transition>

    </div>

  </div>


  <n-modal v-model:show="deleteModalOpen" :mask-closable="true">
    <n-card
      class="!rounded-2xl !w-80"
      :bordered="false"
      role="dialog"
    >
      <template #header>
        <p class="text-sm font-bold text-gray-800">Hapus Item</p>
      </template>

      <p class="text-sm text-gray-500">Yakin mau hapus item ini dari keranjang?</p>

      <template #footer>
        <div class="flex gap-2 justify-end">
          <n-button secondary @click="deleteModalOpen = false">Batal</n-button>
          <n-button type="error" @click="handleRemove">Hapus</n-button>
        </div>
      </template>
    </n-card>
  </n-modal>

</template>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.25s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>