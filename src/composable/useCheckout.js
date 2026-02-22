import { ref } from "vue"
import axiosInstance from "../lib/axios.js"

export function useCheckout() {

    //fetch cart
    const orderItems = ref([]) // untuk getOrder
    const ordersManagementItems = ref([]) // untuk order management
    const loading = ref(false)
    const error = ref('')

    async function makeOrder(cartItemIds) {

        loading.value = true
        error.value = ''
    
        try {
            const { data } = await axiosInstance.post('/order/', { cartItemIds })

            return data.makeOrder.id

        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal memuat data'
            console.error('Error fetching carts:', e)
        } finally {
            loading.value = false
        }
    }

    async function getOrder(order_id) {

        loading.value = true
        error.value = ''
        
        try {
            const { data } = await axiosInstance.get(`/order/${order_id}`)
            orderItems.value = data.orders
            return true
        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal memuat data'
            console.error('Error post cart:', e)
            return false
        } finally {
            loading.value = false
        }

    }

    async function createOrder(order_id) {

        loading.value = true
        error.value = ''

        try {
            await axiosInstance.post(`/order/checkout/${order_id}`)

            return true
        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal memuat data'
            console.error('Error delete cart:', e)
            return false
        } finally {
            loading.value = false
        }
        
    }

    async function getOrderWithStatus() {

        loading.value = true
        error.value = ''
        
        try {
            const { data } = await axiosInstance.get('/order/orderStatus')
            ordersManagementItems.value = data.result
            return true
        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal memuat data order with status menunggu'
            console.error('Error get order with status menunggu:', e)
            return false
        } finally {
            loading.value = false
        }

    }

        async function updateOrderStatus(id, status) {

        loading.value = true
        error.value = ''
        
        try {
            await axiosInstance.put(`/order/updateOrderStatus/${id}`, { status })

            return true
        } catch (e) {
            error.value = e.response?.data?.message || 'Gagal update status'
            console.error('Error update order status:', e)
            return false
        } finally {
            loading.value = false
        }

    }

    return { orderItems, ordersManagementItems, loading, error, makeOrder, getOrder, createOrder, getOrderWithStatus, updateOrderStatus }

}