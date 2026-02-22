<script setup>
import { ref, onMounted } from 'vue'
import { NSpin, NEmpty, NButton, NIcon, NModal, NCard } from 'naive-ui'
import { TimeOutline, CheckmarkOutline } from '@vicons/ionicons5'
import { useCheckout } from '@/composable/useCheckout'
import PenjualLayout from '@/components/PenjualLayout.vue';
import { useMessage } from 'naive-ui'

const message = useMessage()
const { getOrderWithStatus, updateOrderStatus, ordersManagementItems, loading, error } = useCheckout()

const showConfirmModal = ref(false)
const selectedOrder = ref(null)
const confirmLoading = ref(false)

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID').format(price)
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

function shortId(id) {
  return '#' + id.slice(0, 8).toUpperCase()
}

function openConfirm(order) {
  selectedOrder.value = order
  showConfirmModal.value = true
}

async function handleUpdateStatus() {
  confirmLoading.value = true
  const result = await updateOrderStatus(selectedOrder.value.id, 'Dikirim')
  confirmLoading.value = false

  if (result) {
    message.success('Status order berhasil diubah ke Dikirim')
    showConfirmModal.value = false
    await getOrderWithStatus()
  } else {
    message.error('Gagal mengubah status order')
  }
}

onMounted(() => {
  getOrderWithStatus()
})
</script>

<template>

  <PenjualLayout>

    <div class="min-h-screen bg-[#F4F6F9]">

      <!-- Toolbar -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-lg font-bold text-gray-800">Order Management</h2>
          <p class="text-xs text-gray-400 mt-0.5">Daftar order yang sudah dibayar</p>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex justify-center py-20">
        <n-spin size="large" />
      </div>

      <!-- Error -->
      <n-empty v-else-if="error" :description="error" class="py-20" />

      <!-- Empty -->
      <n-empty v-else-if="!ordersManagementItems.length" description="Tidak ada order yang perlu diproses" class="py-20" />

      <!-- Order List -->
      <div v-else class="flex flex-col gap-3">
        <div
          v-for="order in ordersManagementItems"
          :key="order.id"
          class="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
        >

          <!-- Order Header -->
          <div class="flex items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-100">
            <div class="flex items-center gap-3">
              <span class="text-sm font-bold text-gray-700 font-mono">{{ shortId(order.id) }}</span>
              <span class="w-1 h-1 rounded-full bg-gray-300" />
              <div class="flex items-center gap-1 text-xs text-gray-400">
                <n-icon size="13"><TimeOutline /></n-icon>
                {{ formatDate(order.createdAt) }}
              </div>
            </div>

            <div class="flex items-center gap-3">
              <span class="text-xs font-semibold text-gray-500">
                Total: <span class="text-gray-800">Rp{{ formatPrice(order.total) }}</span>
              </span>
              <n-button
                size="small"
                type="primary"
                @click="openConfirm(order)"
              >
                <template #icon>
                  <n-icon><CheckmarkOutline /></n-icon>
                </template>
                Tandai Dikirim
              </n-button>
            </div>
          </div>

          <!-- Order Items -->
          <div class="divide-y divide-gray-50">
            <div
              v-for="item in order.orderItems"
              :key="item.id"
              class="flex items-center gap-4 px-5 py-3"
            >
              <!-- Gambar -->
              <div class="w-10 h-10 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                <img
                  src="https://placehold.co/40x40/e2e8f0/94a3b8?text=P"
                  :alt="item.product.nama_product"
                  class="w-full h-full object-cover"
                />
              </div>

              <!-- Nama produk -->
              <p class="flex-1 text-sm font-semibold text-gray-700">
                {{ item.product.nama_product }}
              </p>

              <!-- Qty -->
              <span class="text-xs text-gray-400">
                {{ item.quantity }} pcs
              </span>

              <!-- Harga -->
              <span class="text-sm font-semibold text-gray-700 w-28 text-right">
                Rp{{ formatPrice(item.price * item.quantity) }}
              </span>
            </div>
          </div>

        </div>
      </div>

      <!-- Modal Konfirmasi -->
      <n-modal v-model:show="showConfirmModal">
        <n-card class="!rounded-2xl !w-80" :bordered="false" title="Konfirmasi Pengiriman">
          <p class="text-sm text-gray-500">
            Tandai order <span class="font-semibold text-gray-800">{{ shortId(selectedOrder?.id ?? '') }}</span> sebagai <span class="font-semibold text-gray-800">Dikirim</span>?
          </p>
          <template #footer>
            <div class="flex gap-2 justify-end">
              <n-button secondary @click="showConfirmModal = false">Batal</n-button>
              <n-button type="primary" :loading="confirmLoading" @click="handleUpdateStatus">
                Ya, Dikirim
              </n-button>
            </div>
          </template>
        </n-card>
      </n-modal>

    </div>

  </PenjualLayout>

  
</template>