<template>
  <MainLayout>
    <div class="form-designer">
      <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
        <h2>{{ $t('formDesigner.title') }}</h2>
        <a-button type="primary" @click="showFormModal = true">
          {{ $t('formDesigner.createForm') }}
        </a-button>
        <a-button @click="showVersionModal = true">
          {{ $t('formDesigner.versionCompare') }}
        </a-button>
      </div>

      <!-- Form List -->
      <a-table :columns="columns" :data-source="forms" row-key="id" :loading="loading">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="editForm(record)">
                {{ $t('common.edit') }}
              </a-button>
              <a-button type="link" size="small" danger @click="deleteForm(record.id)">
                {{ $t('common.delete') }}
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>

      <!-- Form Editor Modal -->
      <a-modal
        v-model:visible="showFormModal"
        :title="editingForm ? $t('formDesigner.editForm') : $t('formDesigner.createForm')"
        width="800px"
        @ok="handleSaveForm"
      >
        <a-form :model="currentForm" layout="vertical">
          <a-form-item :label="$t('formDesigner.formName')">
            <a-input v-model:value="currentForm.name" />
          </a-form-item>

          <a-form-item :label="$t('formDesigner.formFields')">
            <div class="fields-editor">
              <div v-for="(field, index) in currentForm.fields" :key="index" class="field-item">
                <a-row :gutter="16">
                  <a-col :span="8">
                    <a-input v-model:value="field.label" placeholder="字段标签" />
                  </a-col>
                  <a-col :span="8">
                    <a-select v-model:value="field.type">
                      <a-select-option value="text">文本</a-select-option>
                      <a-select-option value="number">数字</a-select-option>
                      <a-select-option value="select">下拉选择</a-select-option>
                      <a-select-option value="date">日期</a-select-option>
                      <a-select-option value="textarea">多行文本</a-select-option>
                    </a-select>
                  </a-col>
                  <a-col :span="8">
                    <a-button danger @click="removeField(index)">
                      {{ $t('common.remove') }}
                    </a-button>
                  </a-col>
                </a-row>
              </div>
              <a-button block @click="addField">
                {{ $t('formDesigner.addField') }}
              </a-button>
            </div>
          </a-form-item>

          <a-form-item :label="$t('formDesigner.attachments')">
            <a-upload
              v-model:file-list="currentForm.attachments"
              :multiple="true"
              accept=".pdf,.doc,.docx,.xls,.xlsx"
            >
              <a-button>
                <upload-outlined />
                {{ $t('formDesigner.uploadAttachments') }}
              </a-button>
            </a-upload>
          </a-form-item>
        </a-form>
      </a-modal>

      <!-- Version Compare Modal -->
      <a-modal
        v-model:visible="showVersionModal"
        :title="$t('formDesigner.versionCompare')"
        width="1000px"
      >
        <a-row :gutter="16">
          <a-col :span="12">
            <h4>{{ $t('formDesigner.version') }} 1</h4>
            <a-table
              :columns="versionColumns"
              :data-source="versionData.v1"
              size="small"
              :pagination="false"
            />
          </a-col>
          <a-col :span="12">
            <h4>{{ $t('formDesigner.version') }} 2</h4>
            <a-table
              :columns="versionColumns"
              :data-source="versionData.v2"
              size="small"
              :pagination="false"
            />
          </a-col>
        </a-row>
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import MainLayout from '../components/MainLayout.vue';
import { UploadOutlined } from '@ant-design/icons-vue';

const { t } = useI18n();

interface FormField {
  label: string;
  type: string;
}

interface Form {
  id: string;
  name: string;
  fields: FormField[];
  attachments: any[];
  createdAt: string;
  updatedAt: string;
}

const forms = ref<Form[]>([]);
const loading = ref(false);
const showFormModal = ref(false);
const showVersionModal = ref(false);
const editingForm = ref<Form | null>(null);

const currentForm = ref<Form>({
  id: '',
  name: '',
  fields: [],
  attachments: [],
  createdAt: '',
  updatedAt: '',
});

const versionData = ref({
  v1: [
    { id: 1, label: '用户名', type: '文本' },
    { id: 2, label: '邮箱', type: '文本' },
  ],
  v2: [
    { id: 1, label: '用户名', type: '文本' },
    { id: 2, label: '邮箱', type: '文本' },
    { id: 3, label: '电话', type: '文本' },
  ],
});

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: t('formDesigner.formName'), dataIndex: 'name', key: 'name' },
  { title: t('formDesigner.fieldCount'), dataIndex: 'fields', key: 'fields', render: (fields: FormField[]) => fields.length },
  { title: t('common.createdAt'), dataIndex: 'createdAt', key: 'createdAt' },
  { title: t('common.action'), key: 'action' },
];

const versionColumns = [
  { title: '字段', dataIndex: 'label', key: 'label' },
  { title: '类型', dataIndex: 'type', key: 'type' },
];

onMounted(async () => {
  await fetchForms();
});

const fetchForms = async () => {
  loading.value = true;
  try {
    // Mock data
    forms.value = [
      {
        id: '1',
        name: '用户信息表单',
        fields: [
          { label: '用户名', type: 'text' },
          { label: '邮箱', type: 'text' },
        ],
        attachments: [],
        createdAt: '2026-04-01 10:00:00',
        updatedAt: '2026-04-02 15:30:00',
      },
    ];
  } catch (error) {
    message.error(t('formDesigner.fetchError'));
  } finally {
    loading.value = false;
  }
};

const addField = () => {
  currentForm.value.fields.push({ label: '', type: 'text' });
};

const removeField = (index: number) => {
  currentForm.value.fields.splice(index, 1);
};

const editForm = (form: Form) => {
  editingForm.value = form;
  currentForm.value = { ...form };
  showFormModal.value = true;
};

const handleSaveForm = async () => {
  if (!currentForm.value.name) {
    message.error(t('formDesigner.nameRequired'));
    return;
  }

  message.success(t('formDesigner.saveSuccess'));
  showFormModal.value = false;
  await fetchForms();
};

const deleteForm = async (_id: string) => {
  message.success(t('common.deleteSuccess'));
  await fetchForms();
};
</script>

<style scoped lang="less">
.form-designer {
  padding: 20px;

  .fields-editor {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .field-item {
      padding: 12px;
      background: #f5f5f5;
      border-radius: 4px;
    }
  }
}
</style>
