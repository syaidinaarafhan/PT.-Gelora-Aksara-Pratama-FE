<script setup>
import { ref, onMounted } from 'vue'
import {NSpin, NEmpty, NButton, NModal, NCard, NInput, NInputNumber, useMessage } from 'naive-ui'
import { useProducts } from '@/composable/useProduct'
import PenjualLayout from '@/components/PenjualLayout.vue';

const { products, loading, error, fetchProducts, postProduct, updateProduct, deleteProduct } = useProducts()
const message = useMessage()

const showAddModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const selectedProduct = ref(null)

const form = ref({ nama_product: '', harga: null, stock: null })

// Format price
function formatPrice(price) {
  return new Intl.NumberFormat('id-ID').format(price)
}

function openAddModal() {
  form.value = { nama_product: '', harga: null, stock: null }
  showAddModal.value = true
}

function openEditModal(product) {
  selectedProduct.value = product
  form.value = { nama_product: product.nama_product, harga: product.harga, stock: product.stock }
  showEditModal.value = true
}

function openDeleteModal(product) {
  selectedProduct.value = product
  showDeleteModal.value = true
}

async function handleAdd() {
  const result = await postProduct(form.value.nama_product, form.value.harga, form.value.stock)
  if (result) {
    message.success('Produk berhasil ditambahkan')
    showAddModal.value = false
    await fetchProducts()
  } else {
    message.error('Gagal menambahkan produk')
  }
}

async function handleEdit() {
  const result = await updateProduct(selectedProduct.value.id, form.value.nama_product, form.value.harga, form.value.stock)
  if (result) {
    message.success('Produk berhasil diupdate')
    showEditModal.value = false
    await fetchProducts()
  } else {
    message.error('Gagal mengupdate produk')
  }
}

async function handleDelete() {
  const result = await deleteProduct(selectedProduct.value.id)
  if (result) {
    message.success('Produk berhasil dihapus')
    showDeleteModal.value = false
    await fetchProducts()
  } else {
    message.error('Gagal menghapus produk')
  }
}

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="min-h-screen bg-[#F4F6F9] font-sans flex flex-col">

    <PenjualLayout>
        
        <!-- Toolbar -->
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold text-gray-700 tracking-wide uppercase">Items</h2>
            <NButton type="primary" @click="openAddModal">
              + Add New Product
            </NButton>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex justify-center py-20">
          <NSpin size="large" />
        </div>

        <!-- Error -->
        <div v-else-if="error" class="py-10">
          <NEmpty :description="error" />
        </div>

        <!-- Product List -->
        <div v-else-if="products.length" class="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
          <div
            v-for="product in products"
            :key="product.id"
            class="flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors"
          >
            <!-- Product Image -->
            <div class="w-20 h-20 flex-shrink-0 rounded-lg bg-gray-100 overflow-hidden border border-gray-200">
              <img
                src="https://placehold.co/80x80/e2e8f0/94a3b8?text=Produk"
                :alt="product.nama_product"
                class="w-full h-full object-cover"
              />
            </div>

            <!-- Product Info -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="text-base font-bold text-gray-800">{{ product.nama_product }}</h3>
                </div>

                <!-- Action Buttons -->
                <div class="flex items-center gap-2 flex-shrink-0">
                  <NButton size="small" @click="openEditModal(product)">Edit</NButton>
                  <NButton size="small" type="error" @click="openDeleteModal(product)">Delete</NButton>
                </div>
              </div>

              <!-- Product Attributes -->
              <div class="grid grid-cols-3 gap-4 mt-3">
                <div>
                  <p class="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Harga</p>
                  <p class="text-sm font-semibold text-gray-700">{{ formatPrice(product.harga) }}</p>
                </div>
                <div>
                  <p class="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Stock</p>
                  <p class="text-sm font-semibold text-gray-700">{{ product.stock }} pcs</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="bg-white rounded-xl shadow-sm border border-gray-200 py-20">
          <NEmpty description="Belum ada produk. Tambahkan produk pertama Anda!" />
        </div>

    </PenjualLayout>
    
  </div>

      <!-- Modal Add Product -->
    <n-modal v-model:show="showAddModal">
      <n-card class="!rounded-2xl !w-96" :bordered="false" title="Tambah Produk">
        <div class="flex flex-col gap-3">
          <div>
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Nama Produk</label>
            <n-input v-model:value="form.nama_product" placeholder="Nama produk" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Harga</label>
            <n-input-number v-model:value="form.harga" placeholder="Harga" class="w-full" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Stock</label>
            <n-input-number v-model:value="form.stock" placeholder="Stock" class="w-full" :min="0"/>
          </div>
        </div>
        <template #footer>
          <div class="flex gap-2 justify-end">
            <n-button secondary @click="showAddModal = false">Batal</n-button>
            <n-button type="primary" :loading="loading" @click="handleAdd">Tambah</n-button>
          </div>
        </template>
      </n-card>
    </n-modal>

    <!-- Modal Edit Product -->
    <n-modal v-model:show="showEditModal">
      <n-card class="!rounded-2xl !w-96" :bordered="false" title="Edit Produk">
        <div class="flex flex-col gap-3">
          <div>
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Nama Produk</label>
            <n-input v-model:value="form.nama_product" placeholder="Nama produk" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Harga</label>
            <n-input-number v-model:value="form.harga" placeholder="Harga" class="w-full" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Stock</label>
            <n-input-number v-model:value="form.stock" placeholder="Stock" class="w-full" />
          </div>
        </div>
        <template #footer>
          <div class="flex gap-2 justify-end">
            <n-button secondary @click="showEditModal = false">Batal</n-button>
            <n-button type="primary" :loading="loading" @click="handleEdit">Simpan</n-button>
          </div>
        </template>
      </n-card>
    </n-modal>

    <!-- Modal Delete Confirm -->
    <n-modal v-model:show="showDeleteModal">
      <n-card class="!rounded-2xl !w-80" :bordered="false" title="Hapus Produk">
        <p class="text-sm text-gray-500">
          Yakin mau hapus <span class="font-semibold text-gray-800">{{ selectedProduct?.nama_product }}</span>?
        </p>
        <template #footer>
          <div class="flex gap-2 justify-end">
            <n-button secondary @click="showDeleteModal = false">Batal</n-button>
            <n-button type="error" :loading="loading" @click="handleDelete">Hapus</n-button>
          </div>
        </template>
      </n-card>
    </n-modal>

</template>

<style scoped>
/* Make n-layout fill parent height */
:deep(.n-layout) {
  height: 100%;
}

:deep(.n-layout-sider) {
  height: 100%;
}

:deep(.n-button) {
  font-family: inherit;
}

:deep(.n-layout) {
  height: 100%;
}

:deep(.n-layout-sider) {
  height: 100%;
}

:deep(.n-layout-sider__trigger) {
  top: 50% !important;
  transform: translateY(-50%) !important;
}

</style>