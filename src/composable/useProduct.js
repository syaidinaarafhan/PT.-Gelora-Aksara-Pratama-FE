import { ref } from "vue"
import axiosInstance from "../lib/axios.js"

export function useProducts() {
  const products = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchProducts() {
    loading.value = true
    error.value = ''

    try {
      const { data } = await axiosInstance.get('/product/')
      products.value = data.products
    } catch (e) {
      error.value = e.response?.data?.message || 'Gagal memuat data'
      console.error('Error fetching products:', e)
    } finally {
      loading.value = false
    }
  }

  async function postProduct(nama_product, harga, stock) {
    loading.value = true
    error.value = ''

    try {
      await axiosInstance.post('/product/', { nama_product, harga, stock })
      return true
    } catch (e) {
      error.value = e.response?.data?.message || 'Gagal memasukkan produk'
      console.error('Error post products:', e)
    } finally {
      loading.value = false
    }
  }

  async function updateProduct(id, nama_product, harga, stock) {
    loading.value = true
    error.value = ''

    try {

      const oldStock = products.value.find(p => p.id === id)?.stock ?? stock

      await axiosInstance.put(`/product/${id}`, { nama_product, harga, stock, oldStock: Number(oldStock)  })
      return true
    } catch (e) {
      error.value = e.response?.data?.message || 'Gagal mengupdate produk'
      console.error('Error update products:', e)
    } finally {
      loading.value = false
    }
  }

  async function deleteProduct(id) {
    loading.value = true
    error.value = ''

    try {
      await axiosInstance.delete(`/product/${id}`)
      return true
    } catch (e) {
      error.value = e.response?.data?.message || 'Gagal delete produk'
      console.error('Error delete products:', e)
    } finally {
      loading.value = false
    }
  }

  return {
    products,
    loading,
    error,
    fetchProducts,
    postProduct,
    updateProduct,
    deleteProduct
  }
}