import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteMockServe } from 'vite-plugin-mock'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    viteMockServe({
      mockPath: 'mock',
      enable: true,
    }),
  ],
  server: {
    allowedHosts: true
  },
  build: {
    // 代码分割配置
    rollupOptions: {
      output: {
        manualChunks: (id: string) => {
          // 将 Ant Design Vue 分离到单独的包
          if (id.includes('ant-design-vue')) {
            return 'ant-design';
          }
          // 将 ECharts 分离到单独的包
          if (id.includes('echarts')) {
            return 'echarts';
          }
          // 将 Vue 生态分离
          if (id.includes('vue') || id.includes('vue-router') || id.includes('vue-i18n')) {
            return 'vue-ecosystem';
          }
          // 将 Quill 分离
          if (id.includes('quill')) {
            return 'quill';
          }
          // 将 xlsx 分离
          if (id.includes('xlsx')) {
            return 'xlsx';
          }
        },
      },
    },
    // 增加分块大小警告阈值
    chunkSizeWarningLimit: 1000,
    // 启用 CSS 代码分割
    cssCodeSplit: true,
    // 启用 minify
    minify: 'terser',
  },
})
