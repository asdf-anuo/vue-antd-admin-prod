<template>
  <MainLayout>
    <div class="home">
      <a-typography>
        <a-typography-title>{{ t('common.home') }}</a-typography-title>
        <a-typography-paragraph>
          这是一个基于 Vue 3 和 Ant Design Vue 构建的项目示例。
        </a-typography-paragraph>
      </a-typography>

      <a-row :gutter="[16, 16]" style="margin-top: 24px;">
        <a-col :span="12">
          <a-card :title="t('dashboard.userGrowth')">
            <div ref="growthChart" style="height: 300px;"></div>
          </a-card>
        </a-col>
        <a-col :span="12">
          <a-card :title="t('dashboard.userActivity')">
            <div ref="activityChart" style="height: 300px;"></div>
          </a-card>
        </a-col>
      </a-row>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import * as echarts from 'echarts';
import MainLayout from '../components/MainLayout.vue';

const { t, locale } = useI18n();
const growthChart = ref<HTMLElement | null>(null);
const activityChart = ref<HTMLElement | null>(null);
let growthInstance: echarts.ECharts | null = null;
let activityInstance: echarts.ECharts | null = null;

const initCharts = () => {
  if (growthChart.value) {
    growthInstance = echarts.init(growthChart.value);
    growthInstance.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      yAxis: { type: 'value' },
      series: [{ data: [820, 932, 901, 934, 1290, 1330, 1320], type: 'line', smooth: true, color: '#1677ff' }]
    });
  }

  if (activityChart.value) {
    activityInstance = echarts.init(activityChart.value);
    activityInstance.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: '70%',
        data: [
          { value: 1048, name: 'Admin' },
          { value: 735, name: 'User' },
          { value: 580, name: 'Guest' }
        ],
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
      }]
    });
  }
};

const handleResize = () => {
  growthInstance?.resize();
  activityInstance?.resize();
};

onMounted(() => {
  initCharts();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  growthInstance?.dispose();
  activityInstance?.dispose();
});

// 监听语言变化重新渲染（如果图表中有需要翻译的文字）
watch(locale, () => {
  growthInstance?.dispose();
  activityInstance?.dispose();
  initCharts();
});
</script>
