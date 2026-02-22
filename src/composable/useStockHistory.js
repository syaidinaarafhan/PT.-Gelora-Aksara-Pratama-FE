import { ref } from "vue"
import axiosInstance from "../lib/axios.js"

export function useStockHistory() {
  const stock = ref([])
  const loading = ref(false)
  const error = ref('')

    async function fetchStockHistory() {
    loading.value = true
    error.value = ''

    try {
      const { data } = await axiosInstance.get('/stock/')
      stock.value = data.result
    } catch (e) {
      error.value = e.response?.data?.message || 'Gagal memuat data'
      console.error('Error fetching stock:', e)
    } finally {
      loading.value = false
    }
  }

  return { stock, loading, error, fetchStockHistory }

}