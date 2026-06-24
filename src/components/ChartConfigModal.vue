<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? $t('reportEditor.editChart') : $t('reportEditor.insertChart')"
    :width="860"
    :destroy-on-close="true"
    @cancel="handleCancel"
  >
    <div class="chart-config-modal">
      <a-form layout="vertical" class="config-form">
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item :label="$t('reportEditor.chartType')">
              <a-select v-model:value="form.type" @change="handleTypeChange">
                <a-select-option value="line">{{ $t('reportEditor.lineChart') }}</a-select-option>
                <a-select-option value="bar">{{ $t('reportEditor.barChart') }}</a-select-option>
                <a-select-option value="pie">{{ $t('reportEditor.pieChart') }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item :label="$t('reportEditor.chartTitle')">
              <a-input v-model:value="form.title" :placeholder="$t('reportEditor.chartTitlePlaceholder')" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item :label="$t('reportEditor.chartHeight')">
              <a-input-number v-model:value="form.height" :min="200" :max="600" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item :label="$t('reportEditor.chartColor')">
              <input v-model="form.color" type="color" class="color-input" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item :label="$t('reportEditor.chartOptions')">
              <a-space direction="vertical">
                <a-checkbox v-if="form.type === 'line'" v-model:checked="form.smooth">
                  {{ $t('reportEditor.smoothLine') }}
                </a-checkbox>
                <a-checkbox v-model:checked="form.showLegend">{{ $t('reportEditor.showLegend') }}</a-checkbox>
                <a-checkbox v-if="form.type !== 'pie'" v-model:checked="form.showGrid">
                  {{ $t('reportEditor.showGrid') }}
                </a-checkbox>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>

        <template v-if="form.type !== 'pie'">
          <a-divider orientation="left">{{ $t('reportEditor.axisSettings') }}</a-divider>
          <a-row :gutter="16">
            <a-col :span="6">
              <a-form-item :label="$t('reportEditor.xAxisName')">
                <a-input v-model:value="form.xAxisName" />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item :label="$t('reportEditor.yAxisName')">
                <a-input v-model:value="form.yAxisName" />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item :label="$t('reportEditor.yAxisMin')">
                <a-input-number v-model:value="form.yMin" :placeholder="$t('reportEditor.auto')" style="width: 100%" />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item :label="$t('reportEditor.yAxisMax')">
                <a-input-number v-model:value="form.yMax" :placeholder="$t('reportEditor.auto')" style="width: 100%" />
              </a-form-item>
            </a-col>
          </a-row>

          <a-divider orientation="left">{{ $t('reportEditor.dataSettings') }}</a-divider>
          <div class="data-table-toolbar">
            <span>{{ $t('reportEditor.dataTableHint') }}</span>
            <a-button size="small" type="dashed" @click="addDataRow">
              {{ $t('reportEditor.addDataRow') }}
            </a-button>
          </div>
          <a-table
            :columns="lineBarColumns"
            :data-source="dataRows"
            :pagination="false"
            size="small"
            bordered
            row-key="key"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'label'">
                <a-input v-model:value="record.label" @change="syncDataFromRows" />
              </template>
              <template v-else-if="column.key === 'value'">
                <a-input-number v-model:value="record.value" style="width: 100%" @change="syncDataFromRows" />
              </template>
              <template v-else-if="column.key === 'action'">
                <a-button type="link" danger size="small" :disabled="dataRows.length <= 1" @click="removeDataRow(index)">
                  {{ $t('common.delete') }}
                </a-button>
              </template>
            </template>
          </a-table>
        </template>

        <template v-else>
          <a-divider orientation="left">{{ $t('reportEditor.pieDataSettings') }}</a-divider>
          <div class="data-table-toolbar">
            <span>{{ $t('reportEditor.pieDataHint') }}</span>
            <a-button size="small" type="dashed" @click="addPieRow">
              {{ $t('reportEditor.addDataRow') }}
            </a-button>
          </div>
          <a-table
            :columns="pieColumns"
            :data-source="pieRows"
            :pagination="false"
            size="small"
            bordered
            row-key="key"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'name'">
                <a-input v-model:value="record.name" @change="syncPieFromRows" />
              </template>
              <template v-else-if="column.key === 'value'">
                <a-input-number v-model:value="record.value" :min="0" style="width: 100%" @change="syncPieFromRows" />
              </template>
              <template v-else-if="column.key === 'action'">
                <a-button type="link" danger size="small" :disabled="pieRows.length <= 1" @click="removePieRow(index)">
                  {{ $t('common.delete') }}
                </a-button>
              </template>
            </template>
          </a-table>
        </template>

        <a-divider orientation="left">{{ $t('reportEditor.chartPreview') }}</a-divider>
        <div ref="previewRef" class="chart-preview" :style="{ height: `${form.height}px` }"></div>
      </a-form>
    </div>

    <template #footer>
      <a-button @click="handleCancel">{{ $t('reportEditor.cancel') }}</a-button>
      <a-button type="primary" @click="handleConfirm">{{ $t('reportEditor.confirm') }}</a-button>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import * as echarts from 'echarts';
import {
  type ChartConfig,
  createDefaultChartConfig,
  buildChartOption,
  DEFAULT_LINE_BAR_CONFIG,
  DEFAULT_PIE_CONFIG,
} from '../utils/reportChart';

interface DataRow {
  key: number;
  label: string;
  value: number;
}

interface PieRow {
  key: number;
  name: string;
  value: number;
}

const props = defineProps<{
  open: boolean;
  initialConfig?: ChartConfig | null;
  isEdit?: boolean;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  confirm: [config: ChartConfig];
}>();

const { t } = useI18n();

const visible = computed({
  get: () => props.open,
  set: (val) => emit('update:open', val),
});

const previewRef = ref<HTMLElement | null>(null);
let previewInstance: echarts.ECharts | null = null;

const form = ref<ChartConfig>(createDefaultChartConfig());
const dataRows = ref<DataRow[]>([]);
const pieRows = ref<PieRow[]>([]);
let rowKey = 0;

const lineBarColumns = computed(() => [
  { title: t('reportEditor.xAxisLabel'), key: 'label', width: '40%' },
  { title: t('reportEditor.yAxisValue'), key: 'value', width: '35%' },
  { title: t('common.action'), key: 'action', width: '25%' },
]);

const pieColumns = computed(() => [
  { title: t('reportEditor.pieName'), key: 'name', width: '40%' },
  { title: t('reportEditor.pieValue'), key: 'value', width: '35%' },
  { title: t('common.action'), key: 'action', width: '25%' },
]);

const initForm = (config?: ChartConfig | null) => {
  form.value = config
    ? JSON.parse(JSON.stringify(config))
    : createDefaultChartConfig();

  if (form.value.type === 'pie') {
    pieRows.value = form.value.pieItems.map((item) => ({
      key: rowKey++,
      name: item.name,
      value: item.value,
    }));
    dataRows.value = [];
  } else {
    dataRows.value = form.value.categories.map((label, i) => ({
      key: rowKey++,
      label,
      value: form.value.series[i] ?? 0,
    }));
    pieRows.value = [];
  }
};

const syncDataFromRows = () => {
  form.value.categories = dataRows.value.map((r) => r.label);
  form.value.series = dataRows.value.map((r) => r.value ?? 0);
  updatePreview();
};

const syncPieFromRows = () => {
  form.value.pieItems = pieRows.value.map((r) => ({ name: r.name, value: r.value ?? 0 }));
  updatePreview();
};

const addDataRow = () => {
  dataRows.value.push({ key: rowKey++, label: `Item ${dataRows.value.length + 1}`, value: 0 });
  syncDataFromRows();
};

const removeDataRow = (index: number) => {
  dataRows.value.splice(index, 1);
  syncDataFromRows();
};

const addPieRow = () => {
  pieRows.value.push({ key: rowKey++, name: `Item ${pieRows.value.length + 1}`, value: 0 });
  syncPieFromRows();
};

const removePieRow = (index: number) => {
  pieRows.value.splice(index, 1);
  syncPieFromRows();
};

const handleTypeChange = (type: ChartConfig['type']) => {
  const preserved = { id: form.value.id, title: form.value.title, height: form.value.height, color: form.value.color };
  const defaults = type === 'pie' ? DEFAULT_PIE_CONFIG : { ...DEFAULT_LINE_BAR_CONFIG, type };
  form.value = { ...defaults, ...preserved, id: preserved.id };
  initForm(form.value);
  updatePreview();
};

const updatePreview = async () => {
  await nextTick();
  if (!previewRef.value) return;

  if (!previewInstance) {
    previewInstance = echarts.init(previewRef.value);
  }
  previewInstance.resize();
  previewInstance.setOption(buildChartOption(form.value), true);
};

const disposePreview = () => {
  previewInstance?.dispose();
  previewInstance = null;
};

watch(
  () => props.open,
  async (open) => {
    if (open) {
      initForm(props.initialConfig);
      await nextTick();
      updatePreview();
    } else {
      disposePreview();
    }
  },
);

watch(
  form,
  () => {
    if (props.open) updatePreview();
  },
  { deep: true },
);

watch(
  () => form.value.height,
  () => {
    if (props.open) {
      nextTick(() => {
        previewInstance?.resize();
        updatePreview();
      });
    }
  },
);

const handleCancel = () => {
  visible.value = false;
};

const handleConfirm = () => {
  if (!form.value.title.trim()) {
    message.error(t('reportEditor.chartTitleRequired'));
    return;
  }
  if (form.value.type === 'pie') {
    syncPieFromRows();
    if (form.value.pieItems.length === 0) {
      message.error(t('reportEditor.dataRequired'));
      return;
    }
  } else {
    syncDataFromRows();
    if (form.value.categories.length === 0) {
      message.error(t('reportEditor.dataRequired'));
      return;
    }
  }
  emit('confirm', { ...form.value });
  visible.value = false;
};

defineExpose({ validate: () => !!form.value.title.trim() });
</script>

<style scoped lang="less">
.chart-config-modal {
  .color-input {
    width: 100%;
    height: 32px;
    padding: 2px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    cursor: pointer;
  }

  .data-table-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    color: #666;
    font-size: 13px;
  }

  .chart-preview {
    border: 1px solid #e8e8e8;
    border-radius: 4px;
    background: #fafafa;
  }
}
</style>
