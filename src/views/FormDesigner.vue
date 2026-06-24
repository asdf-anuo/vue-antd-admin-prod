<template>
  <MainLayout>
    <div class="form-designer">
      <div class="page-header">
        <h2>{{ $t('formDesigner.title') }}</h2>
        <a-space>
          <a-button type="primary" @click="openCreateModal">
            {{ $t('formDesigner.createForm') }}
          </a-button>
          <a-button @click="openVersionModal()">
            {{ $t('formDesigner.versionCompare') }}
          </a-button>
        </a-space>
      </div>

      <a-table :columns="columns" :data-source="forms" row-key="id" :loading="loading">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'fieldCount'">
            {{ record.fields.length }}
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="editForm(record)">
                {{ $t('common.edit') }}
              </a-button>
              <a-button type="link" size="small" @click="openVersionModal(record.id)">
                {{ $t('formDesigner.versionCompare') }}
              </a-button>
              <a-button type="link" size="small" danger @click="deleteForm(record.id)">
                {{ $t('common.delete') }}
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>

      <a-modal
        v-model:open="showFormModal"
        :title="editingFormId ? $t('formDesigner.editForm') : $t('formDesigner.createForm')"
        width="980px"
        @ok="handleSaveForm"
      >
        <a-form layout="vertical">
          <a-form-item :label="$t('formDesigner.formName')">
            <a-input v-model:value="currentForm.name" />
          </a-form-item>

          <a-form-item :label="$t('formDesigner.formFields')">
            <div class="fields-editor">
              <div class="fields-header">
                <a-button type="dashed" @click="addField">
                  + {{ $t('formDesigner.addField') }}
                </a-button>
              </div>
              <div v-for="(field, index) in currentForm.fields" :key="field.uid" class="field-item">
                <a-row :gutter="12">
                  <a-col :span="4">
                    <a-input
                      v-model:value="field.label"
                      :placeholder="$t('formDesigner.fieldLabel')"
                    />
                  </a-col>
                  <a-col :span="4">
                    <a-input
                      v-model:value="field.key"
                      :placeholder="$t('formDesigner.fieldKey')"
                    />
                  </a-col>
                  <a-col :span="4">
                    <a-select v-model:value="field.type">
                      <a-select-option value="text">{{ $t('formDesigner.typeText') }}</a-select-option>
                      <a-select-option value="number">{{ $t('formDesigner.typeNumber') }}</a-select-option>
                      <a-select-option value="select">{{ $t('formDesigner.typeSelect') }}</a-select-option>
                      <a-select-option value="date">{{ $t('formDesigner.typeDate') }}</a-select-option>
                      <a-select-option value="textarea">{{ $t('formDesigner.typeTextarea') }}</a-select-option>
                    </a-select>
                  </a-col>
                  <a-col :span="7">
                    <a-input
                      v-if="field.type !== 'select'"
                      v-model:value="field.placeholder"
                      :placeholder="$t('formDesigner.placeholder')"
                    />
                    <a-input
                      v-else
                      :value="field.options.join(',')"
                      :placeholder="$t('formDesigner.selectOptionsHint')"
                      @change="updateOptions(index, $event)"
                    />
                  </a-col>
                  <a-col :span="3">
                    <a-switch v-model:checked="field.required" />
                    <span class="required-label">{{ $t('formDesigner.required') }}</span>
                  </a-col>
                  <a-col :span="2" class="field-action-col">
                    <a-button danger @click="removeField(index)">
                      {{ $t('common.remove') }}
                    </a-button>
                  </a-col>
                </a-row>
              </div>
            </div>
          </a-form-item>

          <a-form-item :label="$t('formDesigner.attachments')">
            <a-upload
              v-model:file-list="currentForm.attachments"
              :multiple="true"
              :before-upload="beforeUpload"
              :show-upload-list="{ showPreviewIcon: true, showRemoveIcon: true }"
              @preview="handlePreview"
            >
              <a-button>
                <upload-outlined />
                {{ $t('formDesigner.uploadAttachments') }}
              </a-button>
            </a-upload>
            <a-typography-paragraph type="secondary" class="upload-tip">
              {{ $t('formDesigner.uploadHint') }}
            </a-typography-paragraph>
          </a-form-item>
        </a-form>
      </a-modal>

      <a-modal
        v-model:open="showVersionModal"
        :title="$t('formDesigner.versionCompare')"
        width="1080px"
      >
        <a-row :gutter="16" style="margin-bottom: 16px">
          <a-col :span="8">
            <a-select
              v-model:value="versionFormId"
              style="width: 100%"
              :placeholder="$t('formDesigner.selectForm')"
              @change="loadVersions"
            >
              <a-select-option v-for="form in forms" :key="form.id" :value="form.id">
                {{ form.name }}
              </a-select-option>
            </a-select>
          </a-col>
          <a-col :span="8">
            <a-select v-model:value="versionFrom" style="width: 100%">
              <a-select-option v-for="v in formVersions" :key="v.version" :value="v.version">
                {{ $t('formDesigner.version') }} {{ v.version }}
              </a-select-option>
            </a-select>
          </a-col>
          <a-col :span="8">
            <a-select v-model:value="versionTo" style="width: 100%">
              <a-select-option v-for="v in formVersions" :key="v.version" :value="v.version">
                {{ $t('formDesigner.version') }} {{ v.version }}
              </a-select-option>
            </a-select>
          </a-col>
        </a-row>

        <a-table
          :columns="versionColumns"
          :data-source="versionDiffRows"
          row-key="key"
          size="small"
          :pagination="false"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.statusColor">{{ record.statusText }}</a-tag>
            </template>
          </template>
        </a-table>
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { message, type UploadProps } from 'ant-design-vue';
import type { UploadFile } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import MainLayout from '../components/MainLayout.vue';
import { UploadOutlined } from '@ant-design/icons-vue';

type FieldType = 'text' | 'number' | 'select' | 'date' | 'textarea';

interface DesignerField {
  uid: string;
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder: string;
  options: string[];
}

interface FormItem {
  id: string;
  name: string;
  fields: DesignerField[];
  attachments: UploadFile[];
  createdAt: string;
  updatedAt: string;
}

interface FormVersion {
  version: number;
  createdAt: string;
  fields: DesignerField[];
}

const { t } = useI18n();

const forms = ref<FormItem[]>([]);
const loading = ref(false);
const showFormModal = ref(false);
const showVersionModal = ref(false);
const editingFormId = ref<string | null>(null);

const currentForm = ref<FormItem>({
  id: '',
  name: '',
  fields: [],
  attachments: [],
  createdAt: '',
  updatedAt: '',
});

const formVersions = ref<FormVersion[]>([]);
const versionFormId = ref<string>();
const versionFrom = ref<number>();
const versionTo = ref<number>();

const columns = computed(() => [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: t('formDesigner.formName'), dataIndex: 'name', key: 'name' },
  { title: t('formDesigner.fieldCount'), key: 'fieldCount' },
  { title: t('common.createdAt'), dataIndex: 'createdAt', key: 'createdAt' },
  { title: t('common.action'), key: 'action' },
]);

const versionColumns = computed(() => [
  { title: t('formDesigner.fieldKey'), dataIndex: 'key', key: 'key' },
  { title: t('formDesigner.fieldLabel'), dataIndex: 'label', key: 'label' },
  { title: t('formDesigner.beforeVersion'), dataIndex: 'fromType', key: 'fromType' },
  { title: t('formDesigner.afterVersion'), dataIndex: 'toType', key: 'toType' },
  { title: t('formDesigner.compareStatus'), key: 'status' },
]);

const createEmptyField = (): DesignerField => ({
  uid: crypto.randomUUID(),
  key: '',
  label: '',
  type: 'text',
  required: false,
  placeholder: '',
  options: [],
});

const normalizeField = (field: Partial<DesignerField>): DesignerField => ({
  uid: field.uid || crypto.randomUUID(),
  key: field.key || '',
  label: field.label || '',
  type: (field.type as FieldType) || 'text',
  required: Boolean(field.required),
  placeholder: field.placeholder || '',
  options: field.options || [],
});

const fetchForms = async () => {
  loading.value = true;
  try {
    const response = await fetch('/api/forms');
    const result = await response.json();
    if (result.code === 0) {
      forms.value = result.data.map((item: FormItem) => ({
        ...item,
        fields: item.fields.map(normalizeField),
        attachments: item.attachments || [],
      }));
    } else {
      message.error(result.message || t('formDesigner.fetchError'));
    }
  } catch {
    message.error(t('formDesigner.fetchError'));
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  void fetchForms();
});

const openCreateModal = () => {
  editingFormId.value = null;
  currentForm.value = {
    id: '',
    name: '',
    fields: [createEmptyField()],
    attachments: [],
    createdAt: '',
    updatedAt: '',
  };
  showFormModal.value = true;
};

const addField = () => {
  currentForm.value.fields.push(createEmptyField());
};

const removeField = (index: number) => {
  currentForm.value.fields.splice(index, 1);
};

const updateOptions = (index: number, event: Event) => {
  const target = event.target as HTMLInputElement;
  currentForm.value.fields[index].options = target.value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};

const editForm = (form: FormItem) => {
  editingFormId.value = form.id;
  currentForm.value = {
    ...form,
    fields: form.fields.map((f) => normalizeField(f)),
    attachments: [...(form.attachments || [])],
  };
  showFormModal.value = true;
};

const beforeUpload: UploadProps['beforeUpload'] = () => false;

const handlePreview: UploadProps['onPreview'] = async (file) => {
  const url = file.url || (file.originFileObj ? URL.createObjectURL(file.originFileObj) : '');
  if (!url) return;
  window.open(url, '_blank');
};

const validateForm = () => {
  if (!currentForm.value.name.trim()) {
    message.error(t('formDesigner.nameRequired'));
    return false;
  }
  if (!currentForm.value.fields.length) {
    message.error(t('formDesigner.fieldRequired'));
    return false;
  }
  const invalidField = currentForm.value.fields.find((field) => !field.label.trim() || !field.key.trim());
  if (invalidField) {
    message.error(t('formDesigner.fieldInfoRequired'));
    return false;
  }
  const duplicateKeys = new Set<string>();
  for (const field of currentForm.value.fields) {
    if (duplicateKeys.has(field.key)) {
      message.error(t('formDesigner.duplicateFieldKey'));
      return false;
    }
    duplicateKeys.add(field.key);
  }
  return true;
};

const toRequestPayload = () => ({
  name: currentForm.value.name,
  fields: currentForm.value.fields.map(({ uid, ...field }) => field),
  attachments: currentForm.value.attachments.map((file) => ({
    uid: file.uid,
    name: file.name,
    url: file.url,
  })),
});

const handleSaveForm = async () => {
  if (!validateForm()) return;

  const isEdit = Boolean(editingFormId.value);
  const url = isEdit ? `/api/forms/${editingFormId.value}` : '/api/forms';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toRequestPayload()),
    });
    const result = await response.json();
    if (result.code === 0) {
      message.success(t('formDesigner.saveSuccess'));
      showFormModal.value = false;
      await fetchForms();
    } else {
      message.error(result.message || t('common.fail'));
    }
  } catch {
    message.error(t('common.fail'));
  }
};

const deleteForm = async (id: string) => {
  try {
    const response = await fetch(`/api/forms/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (result.code === 0) {
      message.success(t('common.deleteSuccess'));
      await fetchForms();
    } else {
      message.error(result.message || t('common.fail'));
    }
  } catch {
    message.error(t('common.fail'));
  }
};

const loadVersions = async (formId?: string) => {
  if (!formId) return;
  try {
    const response = await fetch(`/api/forms/${formId}/versions`);
    const result = await response.json();
    if (result.code === 0) {
      formVersions.value = result.data;
      if (formVersions.value.length >= 2) {
        versionFrom.value = formVersions.value[formVersions.value.length - 2].version;
        versionTo.value = formVersions.value[formVersions.value.length - 1].version;
      } else if (formVersions.value.length === 1) {
        versionFrom.value = formVersions.value[0].version;
        versionTo.value = formVersions.value[0].version;
      }
    } else {
      message.error(result.message || t('common.fail'));
    }
  } catch {
    message.error(t('common.fail'));
  }
};

const openVersionModal = async (formId?: string) => {
  showVersionModal.value = true;
  const targetId = formId || forms.value[0]?.id;
  versionFormId.value = targetId;
  if (targetId) await loadVersions(targetId);
};

const versionDiffRows = computed(() => {
  if (!versionFrom.value || !versionTo.value) return [];
  const fromVersion = formVersions.value.find((v) => v.version === versionFrom.value);
  const toVersion = formVersions.value.find((v) => v.version === versionTo.value);
  if (!fromVersion || !toVersion) return [];

  const fromMap = new Map(fromVersion.fields.map((f) => [f.key, f]));
  const toMap = new Map(toVersion.fields.map((f) => [f.key, f]));
  const allKeys = Array.from(new Set([...fromMap.keys(), ...toMap.keys()]));

  return allKeys.map((key) => {
    const from = fromMap.get(key);
    const to = toMap.get(key);
    let statusText = t('formDesigner.noChange');
    let statusColor = 'default';

    if (!from && to) {
      statusText = t('formDesigner.added');
      statusColor = 'green';
    } else if (from && !to) {
      statusText = t('formDesigner.removed');
      statusColor = 'red';
    } else if (from && to && JSON.stringify(from) !== JSON.stringify(to)) {
      statusText = t('formDesigner.modified');
      statusColor = 'blue';
    }

    return {
      key,
      label: to?.label || from?.label || key,
      fromType: from ? `${from.type}${from.required ? ' *' : ''}` : '-',
      toType: to ? `${to.type}${to.required ? ' *' : ''}` : '-',
      statusText,
      statusColor,
    };
  });
});
</script>

<style scoped lang="less">
.form-designer {
  padding: 20px;

  .page-header {
    margin-bottom: 20px;
    display: flex;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
  }

  .fields-editor {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .fields-header {
      display: flex;
      justify-content: flex-end;
    }

    .field-item {
      padding: 12px;
      background: #f5f5f5;
      border-radius: 4px;
    }
  }

  .required-label {
    margin-left: 8px;
    color: #666;
    font-size: 12px;
  }

  .field-action-col {
    display: flex;
    justify-content: flex-end;
  }

  .upload-tip {
    margin-top: 8px;
    margin-bottom: 0;
  }
}
</style>
