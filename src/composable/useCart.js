import { ref } from "vue"
import axiosInstance from "../lib/axios.js"

export function useCart() {

    //fetch cart
    const carts = ref([])
    const loading = ref(false)
    const error = ref('')

    async function fetchCart() {
    
        try {
            const { data } = await axiosInstance.get('/cart/')
            carts.value = data.cartItems
        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal memuat data'
            console.error('Error fetching carts:', e)
        } finally {
            loading.value = false
        }
    }

    async function postCart(productId, qty) {

        loading.value = true
        error.value = ''
        
        try {
            await axiosInstance.post('/cart/', { productId, qty }) 

            return true
        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal memuat data'
            console.error('Error post cart:', e)
            return false
        } finally {
            loading.value = false
        }

    }

    async function deleteCart(cartItemsId) {

        loading.value = true
        error.value = ''

        try {
            await axiosInstance.delete(`/cart/${cartItemsId}`)
        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal memuat data'
            console.error('Error delete cart:', e)
        } finally {
            loading.value = false
        }
        
    }

    return { carts, loading, error, fetchCart, postCart, deleteCart }

}