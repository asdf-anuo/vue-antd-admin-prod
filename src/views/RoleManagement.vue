<template>
  <MainLayout>
    <div class="role-management">
      <div style="margin-bottom: 16px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
        <a-input-search
          v-model:value="searchQuery.name"
          :placeholder="t('role.name')"
          style="width: 200px"
          @search="fetchRoles"
        />
        <a-input-search
          v-model:value="searchQuery.code"
          :placeholder="t('role.code')"
          style="width: 200px"
          @search="fetchRoles"
        />
        <div style="flex: 1"></div>
        <a-space>
          <a-upload :before-upload="handleImport" :show-upload-list="false" accept=".xlsx, .xls, .csv">
            <a-button>{{ t('common.import') }}</a-button>
          </a-upload>
          <a-button @click="handleExport">{{ t('common.export') }}</a-button>
          <a-button type="primary" @click="handleAdd">{{ t('common.add') }}</a-button>
        </a-space>
      </div>
      
      <a-table :columns="columns" :data-source="roles" row-key="id" :loading="loading">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">{{ t('common.edit') }}</a>
              <a-popconfirm :title="t('common.confirmDelete')" @confirm="handleDelete(record.id)">
                <a style="color: #ff4d4f">{{ t('common.delete') }}</a>
              </a-popconfirm>
            </a-space>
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
          <a-form-item :label="t('role.name')" name="name" :rules="[{ required: true }]">
            <a-input v-model:value="formState.name" />
          </a-form-item>
          <a-form-item :label="t('role.code')" name="code" :rules="[{ required: true }]">
            <a-input v-model:value="formState.code" />
          </a-form-item>
          <a-form-item :label="t('role.description')" name="description">
            <a-textarea v-model:value="formState.description" />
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

interface Role {
  id: number;
  name: string;
  code: string;
  description: string;
}

const roles = ref<Role[]>([]);
const loading = ref(false);
const searchQuery = reactive({ name: '', code: '' });

const fetchRoles = async () => {
  loading.value = true;
  try {
    const params = new URLSearchParams();
    if (searchQuery.name) params.append('name', searchQuery.name);
    if (searchQuery.code) params.append('code', searchQuery.code);
    const response = await fetch(`/api/roles?${params.toString()}`);
    const result = await response.json();
    if (result.code === 0) roles.value = result.data;
  } catch (error) {
    message.error(t('common.fail'));
  } finally {
    loading.value = false;
  }
};

const columns = computed(() => [
  { title: t('role.id'), dataIndex: 'id', key: 'id' },
  { title: t('role.name'), dataIndex: 'name', key: 'name' },
  { title: t('role.code'), dataIndex: 'code', key: 'code' },
  { title: t('role.description'), dataIndex: 'description', key: 'description' },
  { title: t('common.operation'), key: 'action' },
]);

const modalVisible = ref(false);
const confirmLoading = ref(false);
const editingId = ref<number | null>(null);
const modalTitle = computed(() => editingId.value ? t('common.edit') : t('common.add'));
const formState = reactive({ name: '', code: '', description: '' });
const formRef = ref();

const handleAdd = () => {
  editingId.value = null;
  Object.assign(formState, { name: '', code: '', description: '' });
  modalVisible.value = true;
};

const handleEdit = (record: Role) => {
  editingId.value = record.id;
  Object.assign(formState, { ...record });
  modalVisible.value = true;
};

const handleDelete = async (id: number) => {
  try {
    const response = await fetch(`/api/roles/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (result.code === 0) {
      message.success(t('common.success'));
      fetchRoles();
    }
  } catch (error) {
    message.error(t('common.fail'));
  }
};

const handleModalOk = async () => {
  try {
    await formRef.value.validate();
    confirmLoading.value = true;
    const url = editingId.value ? `/api/roles/${editingId.value}` : '/api/roles';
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
      fetchRoles();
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
  const data = roles.value.map(r => ({
    [t('role.id')]: r.id,
    [t('role.name')]: r.name,
    [t('role.code')]: r.code,
    [t('role.description')]: r.description,
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Roles');
  XLSX.writeFile(wb, 'roles_export.xlsx');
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
    const importedRoles = json.map(item => ({
      name: item[t('role.name')] || item['Role Name'],
      code: item[t('role.code')] || item['Role Code'],
      description: item[t('role.description')] || item['Description'],
    }));
    for (const role of importedRoles) {
      await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(role),
      });
    }
    message.success(t('common.success'));
    fetchRoles();
  };
  reader.readAsBinaryString(file);
  return false;
};

onMounted(fetchRoles);
</script>
