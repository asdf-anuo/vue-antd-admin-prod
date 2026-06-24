<template>
  <MainLayout>
    <div class="log-management">
      <div style="margin-bottom: 16px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
        <a-input-search
          v-model:value="searchQuery.name"
          placeholder="搜索日志名称"
          style="width: 200px"
          @search="fetchLogs"
        />
        <a-range-picker
          v-model:value="dateRange"
          @change="onDateChange"
          style="width: 300px"
        />
        <a-button type="primary" @click="fetchLogs">查询</a-button>
        <a-button @click="resetSearch">重置</a-button>
      </div>
      
      <a-table :columns="columns" :data-source="logs" row-key="id" :loading="loading">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'time'">
            {{ record.time }}
          </template>
        </template>
      </a-table>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import MainLayout from '../components/MainLayout.vue';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

const logs = ref([]);
const loading = ref(false);
const dateRange = ref<[Dayjs, Dayjs] | null>(null);
const searchQuery = reactive({
  name: '',
  startDate: '',
  endDate: '',
});

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: '日志名称', dataIndex: 'name', key: 'name' },
  { title: '操作人', dataIndex: 'operator', key: 'operator' },
  { title: '操作时间', dataIndex: 'time', key: 'time' },
  { title: '详情', dataIndex: 'content', key: 'content' },
];

const onDateChange = (dates: [Dayjs, Dayjs] | null) => {
  if (dates) {
    searchQuery.startDate = dayjs(dates[0]).format('YYYY-MM-DD 00:00:00');
    searchQuery.endDate = dayjs(dates[1]).format('YYYY-MM-DD 23:59:59');
  } else {
    searchQuery.startDate = '';
    searchQuery.endDate = '';
  }
};

const fetchLogs = async () => {
  loading.value = true;
  try {
    const params = new URLSearchParams();
    if (searchQuery.name) params.append('name', searchQuery.name);
    if (searchQuery.startDate) params.append('startDate', searchQuery.startDate);
    if (searchQuery.endDate) params.append('endDate', searchQuery.endDate);
    
    const response = await fetch(`/api/logs?${params.toString()}`);
    const result = await response.json();
    if (result.code === 0) {
      logs.value = result.data;
    }
  } catch (error) {
    message.error('获取日志失败');
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchQuery.name = '';
  searchQuery.startDate = '';
  searchQuery.endDate = '';
  dateRange.value = null;
  fetchLogs();
};

onMounted(fetchLogs);
</script>
