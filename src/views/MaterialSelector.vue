<template>
  <MainLayout>
    <div class="material-selector">
      <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
        <h2>{{ $t('material.title') }}</h2>
        <a-button @click="showGraphModal = true">
          {{ $t('material.showGraph') }}
        </a-button>
      </div>

      <!-- Search and Filter -->
      <div class="search-filter">
        <a-row :gutter="16" style="margin-bottom: 16px;">
          <a-col :span="8">
            <a-input-search
              v-model:value="searchQuery"
              :placeholder="$t('material.searchPlaceholder')"
              @search="handleSearch"
            />
          </a-col>
          <a-col :span="8">
            <a-select
              v-model:value="selectedCategory"
              :placeholder="$t('material.selectCategory')"
              @change="handleCategoryChange"
            >
              <a-select-option value="">{{ $t('material.allCategories') }}</a-select-option>
              <a-select-option value="resistor">{{ $t('material.resistor') }}</a-select-option>
              <a-select-option value="capacitor">{{ $t('material.capacitor') }}</a-select-option>
              <a-select-option value="inductor">{{ $t('material.inductor') }}</a-select-option>
            </a-select>
          </a-col>
          <a-col :span="8">
            <a-button @click="toggleParameterPanel">
              {{ $t('material.filterParameters') }}
            </a-button>
          </a-col>
        </a-row>

        <!-- Parameter Filter Panel -->
        <a-collapse v-if="showParameterPanel" style="margin-bottom: 16px;">
          <a-collapse-panel :header="$t('material.parameters')" key="1">
            <a-row :gutter="16">
              <a-col v-for="param in availableParameters" :key="param" :span="6">
                <a-checkbox v-model:checked="selectedParameters[param]">
                  {{ param }}
                </a-checkbox>
              </a-col>
            </a-row>
          </a-collapse-panel>
        </a-collapse>
      </div>

      <!-- Materials Table -->
      <a-table
        :columns="visibleColumns"
        :data-source="filteredMaterials"
        row-key="id"
        :loading="loading"
        :pagination="{ pageSize: 20 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="viewDetails(record)">
                {{ $t('common.view') }}
              </a-button>
              <a-button type="link" size="small" @click="showAlternatives(record)">
                {{ $t('material.alternatives') }}
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>

      <!-- Material Graph Modal -->
      <a-modal
        v-model:visible="showGraphModal"
        :title="$t('material.relationshipGraph')"
        width="1200px"
        :footer="null"
      >
        <MaterialGraph />
      </a-modal>

      <!-- Alternatives Modal -->
      <a-modal
        v-model:visible="showAlternativesModal"
        :title="$t('material.alternatives')"
        width="800px"
        :footer="null"
      >
        <a-table
          :columns="alternativeColumns"
          :data-source="alternativeMaterials"
          row-key="id"
          size="small"
        />
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import MainLayout from '../components/MainLayout.vue';
import MaterialGraph from '../components/MaterialGraph.vue';

const { t } = useI18n();

interface Material {
  id: string;
  name: string;
  category: string;
  supplier: string;
  price: number;
  stock: number;
  [key: string]: any;
}

const materials = ref<Material[]>([
  {
    id: 'M001',
    name: '电阻 1K',
    category: 'resistor',
    supplier: '供应商A',
    price: 0.05,
    stock: 5000,
    tolerance: '±5%',
    power: '0.25W',
    temperature: '-40~125°C',
  },
  {
    id: 'M002',
    name: '电容 10uF',
    category: 'capacitor',
    supplier: '供应商B',
    price: 0.15,
    stock: 3000,
    voltage: '50V',
    type: '电解电容',
    temperature: '-40~105°C',
  },
  {
    id: 'M003',
    name: '电感 10uH',
    category: 'inductor',
    supplier: '供应商C',
    price: 0.25,
    stock: 1500,
    current: '2A',
    dcr: '0.1Ω',
    temperature: '-40~125°C',
  },
]);

const loading = ref(false);
const searchQuery = ref('');
const selectedCategory = ref('');
const showParameterPanel = ref(false);
const showGraphModal = ref(false);
const showAlternativesModal = ref(false);

const availableParameters = [
  '公差',
  '功率',
  '电压',
  '类型',
  '温度',
  '电流',
  'DCR',
];

const selectedParameters = ref<Record<string, boolean>>({
  公差: true,
  功率: true,
  电压: true,
  类型: true,
  温度: true,
  电流: false,
  DCR: false,
});

const alternativeMaterials = ref<Material[]>([]);

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 100 },
  { title: t('material.name'), dataIndex: 'name', key: 'name', width: 150 },
  { title: t('material.category'), dataIndex: 'category', key: 'category', width: 100 },
  { title: t('material.supplier'), dataIndex: 'supplier', key: 'supplier', width: 120 },
  { title: t('material.price'), dataIndex: 'price', key: 'price', width: 80 },
  { title: t('material.stock'), dataIndex: 'stock', key: 'stock', width: 80 },
  { title: t('common.action'), key: 'action', width: 150 },
];

const alternativeColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: t('material.name'), dataIndex: 'name', key: 'name' },
  { title: t('material.supplier'), dataIndex: 'supplier', key: 'supplier' },
  { title: t('material.price'), dataIndex: 'price', key: 'price' },
];

const visibleColumns = computed(() => {
  return columns.filter(col => {
    if (col.key === 'action') return true;
    const paramName = col.title;
    return selectedParameters.value[paramName] !== false || ['ID', 'name', 'category', 'supplier', 'price', 'stock'].includes(col.key);
  });
});

const filteredMaterials = computed(() => {
  return materials.value.filter(material => {
    const matchSearch = !searchQuery.value || 
      material.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      material.id.toLowerCase().includes(searchQuery.value.toLowerCase());
    
    const matchCategory = !selectedCategory.value || material.category === selectedCategory.value;
    
    return matchSearch && matchCategory;
  });
});

onMounted(() => {
  // Initialize graph
});

const handleSearch = () => {
  message.info(t('material.searching'));
};

const handleCategoryChange = () => {
  message.info(t('material.filterApplied'));
};

const toggleParameterPanel = () => {
  showParameterPanel.value = !showParameterPanel.value;
};

const viewDetails = (material: Material) => {
  message.info(`查看 ${material.name} 的详细信息`);
};

const showAlternatives = (material: Material) => {
  alternativeMaterials.value = materials.value.filter(m => 
    m.category === material.category && m.id !== material.id
  );
  showAlternativesModal.value = true;
};
</script>

<style scoped lang="less">
.material-selector {
  padding: 20px;

  .search-filter {
    background: white;
    padding: 16px;
    border-radius: 4px;
    margin-bottom: 16px;
  }
}
</style>
