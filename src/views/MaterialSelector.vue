<template>
  <MainLayout>
    <div class="material-selector">
      <div class="page-header">
        <h2>{{ $t('material.title') }}</h2>
        <a-space>
          <a-button @click="showGraphModal = true">{{ $t('material.showGraph') }}</a-button>
          <a-button :disabled="!selectedRowKeys.length" @click="exportSelected">
            {{ $t('material.export') }} ({{ selectedRowKeys.length }})
          </a-button>
        </a-space>
      </div>

      <div class="search-filter">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-input-search
              v-model:value="searchQuery"
              :placeholder="$t('material.searchPlaceholder')"
              @search="handleSearch"
            />
          </a-col>
          <a-col :span="4">
            <a-select v-model:value="selectedCategory" :placeholder="$t('material.selectCategory')" allow-clear>
              <a-select-option value="resistor">{{ $t('material.resistor') }}</a-select-option>
              <a-select-option value="capacitor">{{ $t('material.capacitor') }}</a-select-option>
              <a-select-option value="inductor">{{ $t('material.inductor') }}</a-select-option>
            </a-select>
          </a-col>
          <a-col :span="4">
            <a-select v-model:value="selectedSupplier" :placeholder="$t('material.selectSupplier')" allow-clear>
              <a-select-option v-for="supplier in supplierOptions" :key="supplier" :value="supplier">
                {{ supplier }}
              </a-select-option>
            </a-select>
          </a-col>
          <a-col :span="4">
            <a-select v-model:value="stockStatus" :placeholder="$t('material.stockStatus')">
              <a-select-option value="all">{{ $t('material.allStatus') }}</a-select-option>
              <a-select-option value="inStock">{{ $t('material.inStock') }}</a-select-option>
              <a-select-option value="lowStock">{{ $t('material.lowStock') }}</a-select-option>
              <a-select-option value="outOfStock">{{ $t('material.outOfStock') }}</a-select-option>
            </a-select>
          </a-col>
          <a-col :span="6" class="filter-actions">
            <a-button @click="toggleParameterPanel">{{ $t('material.filterParameters') }}</a-button>
            <a-button @click="resetFilters">{{ $t('common.reset') }}</a-button>
          </a-col>
        </a-row>

        <a-row :gutter="16" class="mt-12">
          <a-col :span="12">
            <span class="label">{{ $t('material.priceRange') }}</span>
            <a-slider v-model:value="priceRange" range :min="0" :max="100" :step="1" />
          </a-col>
          <a-col :span="12">
            <span class="label">{{ $t('material.quickInfo') }}</span>
            <div class="stat-row">
              <a-tag color="blue">{{ $t('material.totalMaterials') }}: {{ filteredMaterials.length }}</a-tag>
              <a-tag color="green">{{ $t('material.inStock') }}: {{ inStockCount }}</a-tag>
              <a-tag color="orange">{{ $t('material.lowStock') }}: {{ lowStockCount }}</a-tag>
              <a-tag color="red">{{ $t('material.outOfStock') }}: {{ outOfStockCount }}</a-tag>
            </div>
          </a-col>
        </a-row>

        <a-collapse v-if="showParameterPanel" class="mt-12">
          <a-collapse-panel :header="$t('material.parameters')" key="1">
            <a-checkbox-group v-model:value="enabledParameterKeys">
              <a-row :gutter="[16, 10]">
                <a-col v-for="param in parameterOptions" :key="param.key" :span="6">
                  <a-checkbox :value="param.key">{{ param.label }}</a-checkbox>
                </a-col>
              </a-row>
            </a-checkbox-group>
          </a-collapse-panel>
        </a-collapse>
      </div>

      <a-table
        :columns="visibleColumns"
        :data-source="pagedMaterials"
        row-key="id"
        :loading="loading"
        :pagination="pagination"
        :row-selection="{ selectedRowKeys, onChange: onSelectChange }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'category'">
            {{ categoryLabel(record.category) }}
          </template>
          <template v-else-if="column.key === 'price'">
            {{ formatPrice(record.price) }}
          </template>
          <template v-else-if="column.key === 'stock'">
            <a-tag :color="stockTagColor(record.stock)">{{ stockText(record.stock) }}</a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="viewDetails(record)">{{ $t('common.view') }}</a-button>
              <a-button type="link" size="small" @click="showAlternatives(record)">{{ $t('material.alternatives') }}</a-button>
            </a-space>
          </template>
        </template>
      </a-table>

      <a-modal v-model:open="showGraphModal" :title="$t('material.relationshipGraph')" width="1200px" :footer="null">
        <MaterialGraph />
      </a-modal>

      <a-modal v-model:open="showAlternativesModal" :title="$t('material.alternatives')" width="800px" :footer="null">
        <a-table :columns="alternativeColumns" :data-source="alternativeMaterials" row-key="id" size="small" />
      </a-modal>

      <a-drawer v-model:open="showDetailDrawer" :title="$t('material.materialDetails')" width="480">
        <a-descriptions bordered :column="1" size="small" v-if="activeMaterial">
          <a-descriptions-item :label="$t('material.name')">{{ activeMaterial.name }}</a-descriptions-item>
          <a-descriptions-item :label="$t('material.category')">{{ categoryLabel(activeMaterial.category) }}</a-descriptions-item>
          <a-descriptions-item :label="$t('material.supplier')">{{ activeMaterial.supplier }}</a-descriptions-item>
          <a-descriptions-item :label="$t('material.price')">{{ formatPrice(activeMaterial.price) }}</a-descriptions-item>
          <a-descriptions-item :label="$t('material.stock')">{{ activeMaterial.stock }}</a-descriptions-item>
          <a-descriptions-item v-for="(val, key) in customDetails(activeMaterial)" :key="key" :label="String(key)">
            {{ val }}
          </a-descriptions-item>
        </a-descriptions>
      </a-drawer>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import MainLayout from '../components/MainLayout.vue';
import MaterialGraph from '../components/MaterialGraph.vue';

const { t } = useI18n();

interface Material {
  id: string;
  name: string;
  category: 'resistor' | 'capacitor' | 'inductor';
  supplier: string;
  price: number;
  stock: number;
  [key: string]: any;
}

const materials = ref<Material[]>([]);
const loading = ref(false);
const searchQuery = ref('');
const selectedCategory = ref<Material['category'] | undefined>();
const selectedSupplier = ref<string>();
const stockStatus = ref<'all' | 'inStock' | 'lowStock' | 'outOfStock'>('all');
const priceRange = ref<[number, number]>([0, 100]);
const showParameterPanel = ref(false);
const showGraphModal = ref(false);
const showAlternativesModal = ref(false);
const showDetailDrawer = ref(false);
const activeMaterial = ref<Material | null>(null);
const selectedRowKeys = ref<string[]>([]);
const pagination = ref({ current: 1, pageSize: 10, total: 0 });
const sortState = ref<{ field?: string; order?: 'ascend' | 'descend' }>({});

const parameterOptions = [
  { key: 'tolerance', label: '公差' },
  { key: 'power', label: '功率' },
  { key: 'voltage', label: '电压' },
  { key: 'type', label: '类型' },
  { key: 'temperature', label: '温度' },
  { key: 'current', label: '电流' },
  { key: 'dcr', label: 'DCR' },
];
const enabledParameterKeys = ref<string[]>(['tolerance', 'power', 'voltage', 'type', 'temperature']);
const alternativeMaterials = ref<Material[]>([]);

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 90 },
  { title: t('material.name'), dataIndex: 'name', key: 'name', width: 150 },
  { title: t('material.category'), dataIndex: 'category', key: 'category', width: 100 },
  { title: t('material.supplier'), dataIndex: 'supplier', key: 'supplier', width: 120 },
  { title: t('material.price'), dataIndex: 'price', key: 'price', width: 100, sorter: true },
  { title: t('material.stock'), dataIndex: 'stock', key: 'stock', width: 120, sorter: true },
  { title: t('common.action'), key: 'action', width: 150 },
];

const alternativeColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: t('material.name'), dataIndex: 'name', key: 'name' },
  { title: t('material.supplier'), dataIndex: 'supplier', key: 'supplier' },
  { title: t('material.price'), dataIndex: 'price', key: 'price' },
];

const visibleColumns = computed(() => {
  const dynamicColumns = parameterOptions
    .filter((item) => enabledParameterKeys.value.includes(item.key))
    .map((item) => ({ title: item.label, dataIndex: item.key, key: item.key, width: 120 }));
  const baseColumns = columns.filter((col) => col.key !== 'action');
  const actionColumn = columns.find((col) => col.key === 'action');
  return [...baseColumns, ...dynamicColumns, ...(actionColumn ? [actionColumn] : [])];
});

const filteredMaterials = computed(() => {
  const byFilter = materials.value.filter((material) => {
    const matchSearch =
      !searchQuery.value ||
      material.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      material.id.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchCategory = !selectedCategory.value || material.category === selectedCategory.value;
    const matchSupplier = !selectedSupplier.value || material.supplier === selectedSupplier.value;
    const matchPrice = material.price >= priceRange.value[0] && material.price <= priceRange.value[1];
    const matchStock =
      stockStatus.value === 'all' ||
      (stockStatus.value === 'inStock' && material.stock > 1000) ||
      (stockStatus.value === 'lowStock' && material.stock > 0 && material.stock <= 1000) ||
      (stockStatus.value === 'outOfStock' && material.stock <= 0);
    return matchSearch && matchCategory && matchSupplier && matchPrice && matchStock;
  });

  if (!sortState.value.field || !sortState.value.order) return byFilter;
  const { field, order } = sortState.value;
  const sign = order === 'ascend' ? 1 : -1;
  return [...byFilter].sort((a, b) => ((a[field] ?? 0) - (b[field] ?? 0)) * sign);
});

const pagedMaterials = computed(() => {
  pagination.value.total = filteredMaterials.value.length;
  const start = (pagination.value.current - 1) * pagination.value.pageSize;
  return filteredMaterials.value.slice(start, start + pagination.value.pageSize);
});

const supplierOptions = computed(() => Array.from(new Set(materials.value.map((item) => item.supplier))));
const inStockCount = computed(() => filteredMaterials.value.filter((item) => item.stock > 1000).length);
const lowStockCount = computed(() => filteredMaterials.value.filter((item) => item.stock > 0 && item.stock <= 1000).length);
const outOfStockCount = computed(() => filteredMaterials.value.filter((item) => item.stock <= 0).length);

onMounted(fetchMaterials);

async function fetchMaterials() {
  loading.value = true;
  try {
    const response = await fetch('/api/materials');
    const result = await response.json();
    if (result.code === 0) {
      materials.value = result.data;
    } else {
      message.error(result.message || t('common.fail'));
    }
  } catch {
    message.error(t('common.fail'));
  } finally {
    loading.value = false;
  }
}

const categoryLabel = (category: Material['category']) => {
  if (category === 'resistor') return t('material.resistor');
  if (category === 'capacitor') return t('material.capacitor');
  return t('material.inductor');
};
const stockTagColor = (stock: number) => (stock <= 0 ? 'red' : stock <= 1000 ? 'orange' : 'green');
const stockText = (stock: number) => {
  if (stock <= 0) return `${t('material.outOfStock')} (${stock})`;
  if (stock <= 1000) return `${t('material.lowStock')} (${stock})`;
  return `${t('material.inStock')} (${stock})`;
};
const formatPrice = (price: number) => `¥ ${price.toFixed(2)}`;

const customDetails = (material: Material) => {
  const knownKeys = new Set(['id', 'name', 'category', 'supplier', 'price', 'stock']);
  return Object.fromEntries(Object.entries(material).filter(([key]) => !knownKeys.has(key)));
};

const handleSearch = () => {
  pagination.value.current = 1;
  message.info(t('material.searching'));
};
const resetFilters = () => {
  searchQuery.value = '';
  selectedCategory.value = undefined;
  selectedSupplier.value = undefined;
  stockStatus.value = 'all';
  priceRange.value = [0, 100];
  pagination.value.current = 1;
};
const toggleParameterPanel = () => {
  showParameterPanel.value = !showParameterPanel.value;
};

const viewDetails = (material: Material) => {
  activeMaterial.value = material;
  showDetailDrawer.value = true;
};
const showAlternatives = (material: Material) => {
  alternativeMaterials.value = materials.value.filter((m) => m.category === material.category && m.id !== material.id);
  showAlternativesModal.value = true;
};

const onSelectChange = (keys: string[]) => {
  selectedRowKeys.value = keys;
};
const handleTableChange = (pager: any, _: any, sorter: any) => {
  pagination.value.current = pager.current;
  pagination.value.pageSize = pager.pageSize;
  if (sorter?.field) sortState.value = { field: sorter.field, order: sorter.order };
  else sortState.value = {};
};

const exportSelected = () => {
  const rows = filteredMaterials.value.filter((item) => selectedRowKeys.value.includes(item.id));
  if (!rows.length) return;
  const header = ['ID', 'name', 'category', 'supplier', 'price', 'stock'];
  const csv = [
    header.join(','),
    ...rows.map((row) => [row.id, row.name, row.category, row.supplier, row.price, row.stock].join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `materials_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  message.success(t('material.exportSuccess'));
};
</script>

<style scoped lang="less">
.material-selector {
  padding: 20px;

  .page-header {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .search-filter {
    background: white;
    padding: 16px;
    border-radius: 4px;
    margin-bottom: 16px;

    .filter-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }

    .label {
      color: #666;
      font-size: 12px;
      display: block;
      margin-bottom: 4px;
    }

    .stat-row {
      margin-top: 8px;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  }

  .mt-12 {
    margin-top: 12px;
  }
}
</style>
