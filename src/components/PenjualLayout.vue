<script setup>
import { ref, h } from 'vue'
import { CubeOutline, ListOutline, TimeOutline } from "@vicons/ionicons5";
import { NButton, NLayout, NLayoutSider, NMenu, NIcon } from 'naive-ui'
import { logoutAuth } from '@/composable/logout';
import { useRouter, useRoute } from 'vue-router'

const { logout, isLoggingOut } = logoutAuth()
const collapsed = ref(true)

const router = useRouter()
const route = useRoute()

const menuOptions = [
  {
    label: 'Products Management',
    key: 'products',
    icon: () => h(NIcon, null, { default: () => h(CubeOutline) })
  },
  {
    label: 'Order Management', 
    key: 'orders',
    icon: () => h(NIcon, null, { default: () => h(ListOutline) })
  },
  {
    label: 'Stock History',
    key: 'stock',
    icon: () => h(NIcon, null, { default: () => h(TimeOutline) })
  },
]

function handleMenuSelect(key) {
  activeKey.value = key
  const routeMap = {
    products: '/penjual/products',
    orders: '/penjual/orders',
    stock: '/penjual/stock',
  }
  if (routeMap[key]) router.push(routeMap[key])
}

const keyMap = {
  '/penjual/products': 'products',
  '/penjual/orders': 'orders', 
  '/penjual/stock': 'stock',
}

const activeKey = ref(keyMap[route.path] ?? null)

</script>

<template>

    <!-- Header -->
    <header class="bg-[#1A2533] text-white px-6 py-4 flex items-center justify-between shadow-lg flex-shrink-0">
      <div>
        <h1 class="text-xl font-bold tracking-wide">Dashboard Penjual</h1>
        <p class="text-sm text-gray-400 mt-0.5">Manage your products</p>
      </div>
      <NButton
        type="error"
        :loading="isLoggingOut"
        @click="logout"
        class="!rounded-md !font-semibold !px-5"
      >
        Logout
      </NButton>
    </header>

        <!-- Layout with Sidebar - FULL HEIGHT -->
    <n-layout has-sider class="flex-1 h-full">
        <n-layout-sider
            bordered
            collapse-mode="width"
            :collapsed-width="64"
            :width="240"
            :collapsed="collapsed"
            show-trigger
            @collapse="collapsed = true"
            @expand="collapsed = false"
        >
            <n-menu
            v-model:value="activeKey"
            :collapsed="collapsed"
            :collapsed-width="64"
            :collapsed-icon-size="22"
            :options="menuOptions"
            @update:value="handleMenuSelect"
            />
        </n-layout-sider>
      
      <!-- Main Content Area -->
        <n-layout content-style="padding: 24px;">

            <slot/>

        </n-layout>
    </n-layout>

</template>

<style scoped>
:deep(.n-layout-sider__trigger) {
  top: 50% !important;
  transform: translateY(-50%) !important;
}

</style>