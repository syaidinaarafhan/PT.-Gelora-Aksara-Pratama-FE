<script setup>
import { NCard, NButton, NForm, NFormItem, NInput, useMessage } from 'naive-ui';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import axiosInstance from '@/lib/axios';

const router = useRouter()
const form = reactive({ name: '', email: '', password: '' })
const loading = ref(false)
const errorMsg = ref('')
const showPassword = ref(false)
const message = useMessage()

async function handleRegister() {
    error.value = ''
    loading.value = true

    try {
        
        await axiosInstance.post('/auth/register', { name: form.name , email: form.email, password: form.password })

        message.success('Registrasi berhasil, Silakan login')
        router.push('/login')


    } catch (e) {
        
        errorMsg.value =
        e.response?.data?.error ||
        e.response?.data?.message ||
        e.message ||
        'Register gagal'

        message.error(errorMsg.value)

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
                    <!-- tambah field name -->
                <n-form-item label="Name">
                    <n-input v-model:value="form.name" placeholder="Enter your Name" />
                </n-form-item>

                <n-form-item label="Email">
                    <n-input v-model:value="form.email" placeholder="Enter your Email" />
                </n-form-item>

                <n-form-item label="Password">
                    <n-input
                    v-model:value="form.password"
                    placeholder="Enter your Password"
                    :type="showPassword ? 'text' : 'password'"
                    >
                    <template #suffix>
                        <span class="cursor-pointer text-gray-400 text-sm" @click="showPassword = !showPassword">
                        {{ showPassword ? '🙈' : '👁️' }}
                        </span>
                    </template>
                    </n-input>
                </n-form-item>

                <!-- error message -->
                <p v-if="errorMsg" class="text-red-500 text-xs mb-3">{{ errorMsg }}</p>

                <n-button type="primary" block :loading="loading" @click="handleRegister">
                    Register
                </n-button>

            </n-form>

            <template #footer>
                <div class="text-center text-sm text-gray-400">
                    Already have an account?
                    <span class="underline text-gray-600 cursor-pointer hover:text-gray-800" @click="router.push('/login')">
                    Sign In
                    </span>
                </div>
            </template>

        </n-card>
    </div>
</template>