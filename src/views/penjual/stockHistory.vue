<script setup>
import { onMounted } from 'vue'
import { NSpin, NEmpty } from 'naive-ui'
import { useStockHistory } from '@/composable/useStockHistory'
import PenjualLayout from '@/components/PenjualLayout.vue';

const { stock, loading, error, fetchStockHistory } = useStockHistory()

function formatDate(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

// Cek apakah tipenya mengurangi stok (Keluar atau Penyesuaian)
function isNegative(type) {
  return type === 'Keluar' || type === 'Penyesuaian'
}

// Menentukan warna badge dan teks berdasarkan tipe
function getTypeClass(type) {
  if (type === 'Keluar') return 'bg-red-50 text-red-500'
  if (type === 'Penyesuaian') return 'bg-orange-50 text-orange-500'
  return 'bg-green-50 text-green-600' // Untuk 'Masuk'
}

// Menentukan warna teks saja (untuk angka adjustment)
function getTextColor(type) {
  if (type === 'Keluar') return 'text-red-500'
  if (type === 'Penyesuaian') return 'text-orange-500'
  return 'text-green-600'
}


onMounted(() => {
  fetchStockHistory()
})
</script>

<template>
  <PenjualLayout>

    <!-- Toolbar -->
    <div class="mb-6">
      <h2 class="text-lg font-bold text-gray-800">Stock History</h2>
      <p class="text-xs text-gray-400 mt-0.5">Riwayat perubahan stok produk</p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-20">
      <n-spin size="large" />
    </div>

    <!-- Error -->
    <n-empty v-else-if="error" :description="error" class="py-20" />

    <!-- Empty -->
    <n-empty v-else-if="!stock.length" description="Belum ada riwayat stok" class="py-20" />

    <!-- Table -->
    <div v-else class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">

      <!-- Table Header -->
      <div class="grid grid-cols-5 px-5 py-3 bg-gray-50 border-b border-gray-200">
        <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Produk</span>
        <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Tipe</span>
        <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Perubahan</span>
        <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Alasan</span>
        <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">Waktu</span>
      </div>

      <!-- Table Rows -->
      <div class="divide-y divide-gray-50">
        <div
          v-for="item in stock"
          :key="item.id"
          class="grid grid-cols-5 px-5 py-4 items-center hover:bg-gray-50 transition-colors"
        >
          <!-- Nama Produk -->
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex-shrink-0">
              <img
                src="https://placehold.co/32x32/e2e8f0/94a3b8?text=P"
                :alt="item.product.nama_product"
                class="w-full h-full object-cover"
              />
            </div>
            <span class="text-sm font-semibold text-gray-700 truncate">
              {{ item.product.nama_product }}
            </span>
          </div>

          <!-- Tipe badge -->
        <div>
            <span
                class="text-[11px] font-bold px-2.5 py-1 rounded-full"
                :class="getTypeClass(item.type)"
            >
                {{ item.type }}
            </span>
        </div>

          <!-- Adjustment -->
        <div>
            <span
                class="text-sm font-bold"
                :class="getTextColor(item.type)"
            >
                {{ isNegative(item.type) ? '-' : '+' }}{{ item.adjustment }}
            </span>
        </div>

          <!-- Reason -->
          <span class="text-sm text-gray-500 truncate pr-4">
            {{ item.reason || '-' }}
          </span>

          <!-- Waktu -->
          <span class="text-xs text-gray-400 text-right">
            {{ formatDate(item.createdAt) }}
          </span>
        </div>
      </div>

    </div>

  </PenjualLayout>
</template>

<style scoped>
:deep(.n-layout-sider__trigger) {
  top: 50% !important;
  transform: translateY(-50%) !important;
}
</style>