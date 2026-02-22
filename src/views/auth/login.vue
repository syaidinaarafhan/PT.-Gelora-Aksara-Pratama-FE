<script setup>
import { NCard, NButton, NForm, NFormItem, NInput } from 'naive-ui';
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/lib/auth';
import axiosInstance from '@/lib/axios';

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const form = reactive({ email: '', password: '' })
const loading = ref(false)
const error = ref('')

async function handleLogin() {
    error.value = ''
    loading.value = true

    try {
        
        const response = await axiosInstance.post('/auth/login', { email: form.email, password: form.password })

        auth.setUser(response.data.user)
        auth.hydrated = true

        const fallback = auth.role === 'Pembeli' ? '/pembeli' : '/penjual/products'
        router.push(route.query.redirect || fallback)


    } catch (error) {
        
        error.value =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Login gagal'

    } finally {
        loading.value = false
    }
}


</script>

<template>
    <div class="page-bg-dark">
        <div class="bg-curve"></div>
        <n-card class="w-full max-w-md p-6" size="medium">
            <div class="text-center mb-6">
                <h2 class="text-2xl font-semibold">Login</h2>
            </div>
            <n-form>
                <n-form-item label="Email">
                    <n-input 
                        v-model:value="form.email"
                        placeholder="Enter your Email"
                        type="text"
                    />
                </n-form-item>

                <n-form-item label="Password">
                    <n-input 
                        v-model:value="form.password"
                        placeholder="Enter your Password"
                        :type="showPassword ? 'text' : 'password'"
                        :show-password-on="showPassword ? 'click' : undefined"
                    />
                    <template #suffix>
                        <span
                            class="cursor-pointer text-gray-400 hover:text-gray-600 text-sm"
                            @click="showPassword = !showPassword"
                        >
                            {{ showPassword ? '🙈' : '👁️' }}
                        </span>
                    </template>
                </n-form-item>

                <n-button type="success" block color="#555" @click="handleLogin">
                    Login
                </n-button>

            </n-form>

            <template #footer>
                <div class="text-center text-sm text-gray-400">
                    Don't have an account yet?
                    <a href="#" class="underline text-gray-600 hover:text-gray-800">Sign Up</a>
                </div>
            </template>

        </n-card>
    </div>
</template>