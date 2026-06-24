import Quill from 'quill';
import * as echarts from 'echarts';

export interface PieItem {
  name: string;
  value: number;
}

export interface ChartConfig {
  id: string;
  type: 'line' | 'bar' | 'pie';
  title: string;
  height: number;
  color: string;
  smooth: boolean;
  showLegend: boolean;
  showGrid: boolean;
  xAxisName: string;
  yAxisName: string;
  yMin: number | null;
  yMax: number | null;
  categories: string[];
  series: number[];
  pieItems: PieItem[];
}

export const DEFAULT_LINE_BAR_CONFIG: Omit<ChartConfig, 'id'> = {
  type: 'line',
  title: '',
  height: 300,
  color: '#1677ff',
  smooth: true,
  showLegend: false,
  showGrid: true,
  xAxisName: '',
  yAxisName: '',
  yMin: null,
  yMax: null,
  categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  series: [12, 19, 15, 22, 18, 25, 20],
  pieItems: [],
};

export const DEFAULT_PIE_CONFIG: Omit<ChartConfig, 'id'> = {
  type: 'pie',
  title: '',
  height: 300,
  color: '#1677ff',
  smooth: false,
  showLegend: true,
  showGrid: false,
  xAxisName: '',
  yAxisName: '',
  yMin: null,
  yMax: null,
  categories: [],
  series: [],
  pieItems: [
    { name: 'Pass', value: 85 },
    { name: 'Fail', value: 8 },
    { name: 'Blocked', value: 4 },
    { name: 'Skipped', value: 3 },
  ],
};

export function createDefaultChartConfig(type: ChartConfig['type'] = 'line', id?: string): ChartConfig {
  const base = type === 'pie' ? DEFAULT_PIE_CONFIG : { ...DEFAULT_LINE_BAR_CONFIG, type };
  return { ...base, id: id || generateChartId() };
}

const BlockEmbed = Quill.import('blots/block/embed') as typeof import('quill/blots/block').BlockEmbed;

class ReportChartBlot extends BlockEmbed {
  static blotName = 'reportChart';
  static tagName = 'div';
  static className = 'report-chart-embed';

  static create(value: ChartConfig) {
    const node = super.create() as HTMLElement;
    applyConfigToNode(node, value);
    return node;
  }

  static value(node: HTMLElement): ChartConfig {
    return parseChartConfigFromNode(node);
  }
}

let registered = false;

export function registerChartBlot() {
  if (!registered) {
    Quill.register(ReportChartBlot);
    registered = true;
  }
}

const chartInstances = new Map<string, echarts.ECharts>();

export function applyConfigToNode(node: HTMLElement, config: ChartConfig) {
  node.setAttribute('contenteditable', 'false');
  node.setAttribute('data-chart-id', config.id);
  node.setAttribute('data-chart-config', JSON.stringify(config));
  node.style.height = `${config.height}px`;
  node.style.width = '100%';
  node.style.margin = '16px 0';
  node.style.border = '1px solid #e8e8e8';
  node.style.borderRadius = '4px';
  node.style.cursor = 'pointer';
}

export function parseChartConfigFromNode(node: HTMLElement): ChartConfig {
  const raw = node.getAttribute('data-chart-config');
  if (raw) {
    try {
      return JSON.parse(raw) as ChartConfig;
    } catch {
      /* fallback below */
    }
  }

  const type = (node.getAttribute('data-chart-type') || 'line') as ChartConfig['type'];
  const config = createDefaultChartConfig(type, node.getAttribute('data-chart-id') || generateChartId());
  config.title = node.getAttribute('data-chart-title') || '';
  return config;
}

export function buildChartOption(config: ChartConfig): echarts.EChartsOption {
  if (config.type === 'pie') {
    return {
      title: { text: config.title, left: 'center', textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'item' },
      legend: config.showLegend ? { bottom: 0 } : undefined,
      color: [config.color, '#52c41a', '#faad14', '#ff4d4f', '#722ed1'],
      series: [
        {
          type: 'pie',
          radius: '58%',
          center: ['50%', '48%'],
          data: config.pieItems,
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } },
        },
      ],
    };
  }

  const yAxis: echarts.YAXisComponentOption = {
    type: 'value',
    name: config.yAxisName || undefined,
    min: config.yMin ?? undefined,
    max: config.yMax ?? undefined,
    splitLine: config.showGrid ? { lineStyle: { type: 'dashed', color: '#f0f0f0' } } : { show: false },
  };

  return {
    title: { text: config.title, left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    legend: config.showLegend ? { bottom: 0 } : undefined,
    grid: { left: 48, right: 24, top: 48, bottom: config.showLegend ? 48 : 32 },
    xAxis: {
      type: 'category',
      name: config.xAxisName || undefined,
      data: config.categories,
      axisLine: { lineStyle: { color: '#d9d9d9' } },
    },
    yAxis,
    series: [
      {
        type: config.type,
        data: config.series,
        smooth: config.type === 'line' && config.smooth,
        color: config.color,
        barMaxWidth: 48,
      },
    ],
  };
}

export function renderChartWithConfig(container: HTMLElement, config: ChartConfig) {
  let instance = chartInstances.get(config.id);
  if (!instance) {
    instance = echarts.init(container);
    chartInstances.set(config.id, instance);
  }
  instance.setOption(buildChartOption(config), true);
}

export async function renderChartNode(node: HTMLElement) {
  const config = parseChartConfigFromNode(node);
  if (!config.id) return;
  renderChartWithConfig(node, config);
}

export async function renderAllCharts(container: HTMLElement) {
  const nodes = container.querySelectorAll('.report-chart-embed');
  await Promise.all(Array.from(nodes).map((node) => renderChartNode(node as HTMLElement)));
}

export function disposeAllCharts() {
  chartInstances.forEach((instance) => instance.dispose());
  chartInstances.clear();
}

export function resizeAllCharts() {
  chartInstances.forEach((instance) => instance.resize());
}

export function generateChartId() {
  return `chart-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
