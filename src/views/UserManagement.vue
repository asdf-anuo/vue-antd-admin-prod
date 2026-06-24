<template>
  <MainLayout>
    <div class="user-management">
      <div style="margin-bottom: 16px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
        <a-input-search
          v-model:value="searchQuery.username"
          :placeholder="t('common.searchPlaceholder')"
          style="width: 200px"
          @search="fetchUsers"
        />
        <a-select
          v-model:value="searchQuery.role"
          :placeholder="t('common.filterRole')"
          style="width: 120px"
          allow-clear
          @change="fetchUsers"
        >
          <a-select-option value="admin">{{ t('common.admin') }}</a-select-option>
          <a-select-option value="user">{{ t('common.user') }}</a-select-option>
        </a-select>
        <div style="flex: 1"></div>
        <a-space>
          <a-tag color="blue">{{ t('common.currentRole') }}: {{ currentUserRole === 'admin' ? t('common.admin') : t('common.user') }}</a-tag>
          <a-button type="link" @click="toggleRole">{{ t('common.toggleRole') }}</a-button>
          <a-upload
            :before-upload="handleImport"
            :show-upload-list="false"
            accept=".xlsx, .xls, .csv"
          >
            <a-button>{{ t('common.import') || '导入数据' }}</a-button>
          </a-upload>
          <a-button @click="handleExport">{{ t('common.export') }}</a-button>
          <a-button type="primary" @click="handleAdd" v-if="isAdmin">{{ t('common.add') }}</a-button>
        </a-space>
      </div>
      
      <a-table :columns="columns" :data-source="users" row-key="id" :loading="loading">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space v-if="isAdmin">
              <a @click="handleEdit(record)">{{ t('common.edit') }}</a>
              <a-popconfirm :title="t('common.confirmDelete')" @confirm="handleDelete(record.id)">
                <a style="color: #ff4d4f">{{ t('common.delete') }}</a>
              </a-popconfirm>
            </a-space>
            <span v-else style="color: #ccc">N/A</span>
          </template>
          <template v-else-if="column.key === 'role'">
            <a-tag :color="record.role === 'admin' ? 'volcano' : 'green'">
              {{ record.role === 'admin' ? t('common.admin') : t('common.user') }}
            </a-tag>
          </template>
        </template>
      </a-table>

      <a-modal
        v-model:open="modalVisible"
        :title="modalTitle"
        @ok="handleModalOk"
        @cancel="handleModalCancel"
        :confirm-loading="confirmLoading"
      >
        <a-form :model="formState" layout="vertical" ref="formRef">
          <a-form-item
            :label="t('user.username')"
            name="username"
            :rules="[{ required: true, message: t('common.fail') }]"
          >
            <a-input v-model:value="formState.username" />
          </a-form-item>
          <a-form-item
            :label="t('user.email')"
            name="email"
            :rules="[{ required: true, type: 'email', message: t('common.fail') }]"
          >
            <a-input v-model:value="formState.email" />
          </a-form-item>
          <a-form-item :label="t('user.role')" name="role">
            <a-select v-model:value="formState.role">
              <a-select-option value="admin">{{ t('common.admin') }}</a-select-option>
              <a-select-option value="user">{{ t('common.user') }}</a-select-option>
            </a-select>
          </a-form-item>
        </a-form>
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import * as XLSX from 'xlsx';
import MainLayout from '../components/MainLayout.vue';

const { t } = useI18n();

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

const currentUserRole = ref('admin');
const isAdmin = computed(() => currentUserRole.value === 'admin');
const toggleRole = () => {
  currentUserRole.value = currentUserRole.value === 'admin' ? 'user' : 'admin';
  message.info(t('common.success'));
};

const users = ref<User[]>([]);
const loading = ref(false);
const searchQuery = reactive({
  username: '',
  role: undefined as string | undefined,
});

const fetchUsers = async () => {
  loading.value = true;
  try {
    const params = new URLSearchParams();
    if (searchQuery.username) params.append('username', searchQuery.username);
    if (searchQuery.role) params.append('role', searchQuery.role);
    
    const response = await fetch(`/api/users?${params.toString()}`);
    const result = await response.json();
    if (result.code === 0) {
      users.value = result.data;
    }
  } catch (error) {
    message.error(t('common.fail'));
  } finally {
    loading.value = false;
  }
};

const columns = computed(() => [
  { title: t('user.id'), dataIndex: 'id', key: 'id' },
  { title: t('user.username'), dataIndex: 'username', key: 'username' },
  { title: t('user.email'), dataIndex: 'email', key: 'email' },
  { title: t('user.role'), dataIndex: 'role', key: 'role' },
  { title: t('common.operation'), key: 'action' },
]);

const modalVisible = ref(false);
const confirmLoading = ref(false);
const editingId = ref<number | null>(null);
const modalTitle = computed(() => editingId.value ? t('common.edit') : t('common.add'));

const formState = reactive({
  username: '',
  email: '',
  role: 'user',
});

const formRef = ref();

const handleAdd = () => {
  editingId.value = null;
  Object.assign(formState, { username: '', email: '', role: 'user' });
  modalVisible.value = true;
};

const handleEdit = (record: User) => {
  editingId.value = record.id;
  Object.assign(formState, { ...record });
  modalVisible.value = true;
};

const handleDelete = async (id: number) => {
  try {
    const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (result.code === 0) {
      message.success(t('common.success'));
      fetchUsers();
    }
  } catch (error) {
    message.error(t('common.fail'));
  }
};

const handleModalOk = async () => {
  try {
    await formRef.value.validate();
    confirmLoading.value = true;
    const url = editingId.value ? `/api/users/${editingId.value}` : '/api/users';
    const method = editingId.value ? 'PUT' : 'POST';
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formState),
    });
    const result = await response.json();
    if (result.code === 0) {
      message.success(t('common.success'));
      modalVisible.value = false;
      fetchUsers();
    }
  } catch (error) {
    console.error(error);
  } finally {
    confirmLoading.value = false;
  }
};

const handleModalCancel = () => {
  modalVisible.value = false;
};

const handleExport = () => {
  const data = users.value.map(u => ({
    [t('user.id')]: u.id,
    [t('user.username')]: u.username,
    [t('user.email')]: u.email,
    [t('user.role')]: u.role === 'admin' ? t('common.admin') : t('common.user'),
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Users');
  XLSX.writeFile(wb, 'users_export.xlsx');
  message.success(t('common.success'));
};

const handleImport = (file: File) => {
  const reader = new FileReader();
  reader.onload = async (e) => {
    const data = e.target?.result;
    const workbook = XLSX.read(data, { type: 'binary' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json(worksheet) as any[];
    
    const importedUsers = json.map((item) => ({
      username: item[t('user.username')] || item['Username'],
      email: item[t('user.email')] || item['Email'],
      role: (item[t('user.role')] === t('common.admin') || item['Role'] === 'admin') ? 'admin' : 'user',
    }));

    for (const user of importedUsers) {
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
    }
    
    message.success(t('common.success'));
    fetchUsers();
  };
  reader.readAsBinaryString(file);
  return false;
};

onMounted(fetchUsers);
</script>
