<template>
  <div class="material-graph">
    <div class="graph-controls">
      <a-button type="primary" @click="expandAll">{{ t('materialSelector.expandAll') }}</a-button>
      <a-button @click="collapseAll">{{ t('materialSelector.collapseAll') }}</a-button>
      <a-button @click="highlightCriticalPath">{{ t('materialSelector.highlightCriticalPath') }}</a-button>
      <a-button @click="clearHighlight">{{ t('materialSelector.clearHighlight') }}</a-button>
      <a-divider type="vertical" />
      <a-dropdown>
        <template #overlay>
          <a-menu @click="handleExport">
            <a-menu-item key="png">{{ t('materialSelector.exportPNG') }}</a-menu-item>
            <a-menu-item key="svg">{{ t('materialSelector.exportSVG') }}</a-menu-item>
          </a-menu>
        </template>
        <a-button>{{ t('materialSelector.export') }} <DownloadOutlined /></a-button>
      </a-dropdown>
      <a-button @click="generateShareLink">{{ t('materialSelector.generateShareLink') }} <LinkOutlined /></a-button>
    </div>
    <div id="graph-container" style="width: 100%; height: 600px; border: 1px solid #d9d9d9; background: #fafafa; position: relative;">
      <svg ref="svgRef" style="width: 100%; height: 100%;"></svg>
    </div>
    <div class="graph-legend">
      <div class="legend-item">
        <span class="legend-color" style="background: #1890ff;"></span>
        <span>{{ t('materialSelector.material') }}</span>
      </div>
      <div class="legend-item">
        <span class="legend-color" style="background: #52c41a;"></span>
        <span>{{ t('materialSelector.supplier') }}</span>
      </div>
      <div class="legend-item">
        <span class="legend-color" style="background: #faad14;"></span>
        <span>{{ t('materialSelector.alternative') }}</span>
      </div>
      <div class="legend-item">
        <span class="legend-color" style="background: #ff4d4f;"></span>
        <span>{{ t('materialSelector.criticalPath') }}</span>
      </div>
    </div>
    <a-modal v-model:visible="shareLinkVisible" :title="t('materialSelector.shareLink')" :footer="null">
      <a-space direction="vertical" style="width: 100%;">
        <a-input-group compact>
          <a-input v-model:value="shareLink" :placeholder="t('materialSelector.shareLinkPlaceholder')" readonly />
          <a-button type="primary" @click="copyShareLink">{{ t('materialSelector.copy') }}</a-button>
        </a-input-group>
        <a-alert :message="t('materialSelector.shareLinkTip')" type="info" show-icon />
      </a-space>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { message } from 'ant-design-vue';
import { DownloadOutlined, LinkOutlined } from '@ant-design/icons-vue';

const { t } = useI18n();
const svgRef = ref<SVGSVGElement>();

interface Node {
  id: string;
  label: string;
  type: 'material' | 'supplier' | 'alternative';
  x: number;
  y: number;
  children: string[];
  expanded: boolean;
  isHighlighted: boolean;
}

interface Edge {
  source: string;
  target: string;
  isHighlighted: boolean;
}

const nodes = ref<Map<string, Node>>(new Map());
const edges = ref<Edge[]>([]);
const expandedNodes = ref<Set<string>>(new Set());
const shareLinkVisible = ref(false);
const shareLink = ref('');

// 初始化图数据
const initializeGraphData = () => {
  const nodeData: Node[] = [
    {
      id: 'mat-1k',
      label: '电阻 1K',
      type: 'material',
      x: 400,
      y: 100,
      children: ['sup-a', 'sup-b'],
      expanded: true,
      isHighlighted: false,
    },
    {
      id: 'sup-a',
      label: '供应商A',
      type: 'supplier',
      x: 200,
      y: 300,
      children: ['alt-1.2k', 'alt-0.9k'],
      expanded: false,
      isHighlighted: false,
    },
    {
      id: 'sup-b',
      label: '供应商B',
      type: 'supplier',
      x: 600,
      y: 300,
      children: ['alt-1.1k'],
      expanded: false,
      isHighlighted: false,
    },
    {
      id: 'alt-1.2k',
      label: '1.2K',
      type: 'alternative',
      x: 100,
      y: 450,
      children: [],
      expanded: true,
      isHighlighted: false,
    },
    {
      id: 'alt-0.9k',
      label: '0.9K',
      type: 'alternative',
      x: 300,
      y: 450,
      children: [],
      expanded: true,
      isHighlighted: false,
    },
    {
      id: 'alt-1.1k',
      label: '1.1K',
      type: 'alternative',
      x: 500,
      y: 450,
      children: [],
      expanded: true,
      isHighlighted: false,
    },
  ];

  nodeData.forEach(node => {
    nodes.value.set(node.id, node);
    if (node.expanded) {
      expandedNodes.value.add(node.id);
    }
  });

  // 生成边
  nodeData.forEach(node => {
    node.children.forEach(childId => {
      edges.value.push({
        source: node.id,
        target: childId,
        isHighlighted: false,
      });
    });
  });
};

// 渲染图表
const renderGraph = () => {
  const svg = svgRef.value;
  if (!svg) return;

  // 清空 SVG
  while (svg.firstChild) {
    svg.removeChild(svg.firstChild);
  }

  const svgNS = 'http://www.w3.org/2000/svg';

  // 创建 defs 和箭头标记
  const defs = document.createElementNS(svgNS, 'defs');
  const marker = document.createElementNS(svgNS, 'marker');
  marker.setAttribute('id', 'arrowhead');
  marker.setAttribute('markerWidth', '10');
  marker.setAttribute('markerHeight', '10');
  marker.setAttribute('refX', '9');
  marker.setAttribute('refY', '3');
  marker.setAttribute('orient', 'auto');

  const polygon = document.createElementNS(svgNS, 'polygon');
  polygon.setAttribute('points', '0 0, 10 3, 0 6');
  polygon.setAttribute('fill', '#999');
  marker.appendChild(polygon);

  // 高亮路径的箭头
  const highlightMarker = document.createElementNS(svgNS, 'marker');
  highlightMarker.setAttribute('id', 'arrowhead-highlight');
  highlightMarker.setAttribute('markerWidth', '10');
  highlightMarker.setAttribute('markerHeight', '10');
  highlightMarker.setAttribute('refX', '9');
  highlightMarker.setAttribute('refY', '3');
  highlightMarker.setAttribute('orient', 'auto');

  const highlightPolygon = document.createElementNS(svgNS, 'polygon');
  highlightPolygon.setAttribute('points', '0 0, 10 3, 0 6');
  highlightPolygon.setAttribute('fill', '#ff4d4f');
  highlightMarker.appendChild(highlightPolygon);

  defs.appendChild(marker);
  defs.appendChild(highlightMarker);
  svg.appendChild(defs);

  // 绘制边
  edges.value.forEach(edge => {
    const sourceNode = nodes.value.get(edge.source);
    const targetNode = nodes.value.get(edge.target);

    if (sourceNode && targetNode && expandedNodes.value.has(edge.source)) {
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', sourceNode.x.toString());
      line.setAttribute('y1', sourceNode.y.toString());
      line.setAttribute('x2', targetNode.x.toString());
      line.setAttribute('y2', targetNode.y.toString());
      line.setAttribute('stroke', edge.isHighlighted ? '#ff4d4f' : '#999');
      line.setAttribute('stroke-width', edge.isHighlighted ? '3' : '1');
      line.setAttribute('marker-end', edge.isHighlighted ? 'url(#arrowhead-highlight)' : 'url(#arrowhead)');
      svg.appendChild(line);
    }
  });

  // 绘制节点
  nodes.value.forEach(node => {
    // 只绘制根节点或已展开的父节点的子节点
    let shouldRender = node.id === 'mat-1k';
    if (!shouldRender) {
      for (const [parentId, parent] of nodes.value) {
        if (parent.children.includes(node.id) && expandedNodes.value.has(parentId)) {
          shouldRender = true;
          break;
        }
      }
    }

    if (!shouldRender) return;

    const getNodeColor = () => {
      if (node.isHighlighted) return '#ff4d4f';
      if (node.type === 'material') return '#1890ff';
      if (node.type === 'supplier') return '#52c41a';
      return '#faad14';
    };

    const getNodeStroke = () => {
      if (node.isHighlighted) return '#cf1322';
      if (node.type === 'material') return '#0050b3';
      if (node.type === 'supplier') return '#389e0d';
      return '#d48806';
    };

    const radius = node.type === 'material' ? 40 : node.type === 'supplier' ? 35 : 30;

    // 绘制节点圆形
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', node.x.toString());
    circle.setAttribute('cy', node.y.toString());
    circle.setAttribute('r', radius.toString());
    circle.setAttribute('fill', getNodeColor());
    circle.setAttribute('stroke', getNodeStroke());
    circle.setAttribute('stroke-width', node.isHighlighted ? '3' : '2');
    circle.setAttribute('class', 'graph-node');
    circle.style.cursor = 'pointer';

    circle.addEventListener('click', () => toggleNode(node.id));
    circle.addEventListener('mouseenter', () => {
      circle.setAttribute('r', (radius + 5).toString());
      circle.setAttribute('stroke-width', '3');
    });
    circle.addEventListener('mouseleave', () => {
      circle.setAttribute('r', radius.toString());
      circle.setAttribute('stroke-width', node.isHighlighted ? '3' : '2');
    });

    svg.appendChild(circle);

    // 绘制节点标签
    const text = document.createElementNS(svgNS, 'text');
    text.setAttribute('x', node.x.toString());
    text.setAttribute('y', node.y.toString());
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('font-size', node.type === 'material' ? '12' : '11');
    text.setAttribute('fill', '#fff');
    text.setAttribute('pointer-events', 'none');
    text.textContent = node.label;
    svg.appendChild(text);

    // 如果有子节点，绘制展开/折叠按钮
    if (node.children.length > 0) {
      const buttonRadius = 8;
      const buttonX = node.x + radius + 15;
      const buttonY = node.y;

      const buttonBg = document.createElementNS(svgNS, 'circle');
      buttonBg.setAttribute('cx', buttonX.toString());
      buttonBg.setAttribute('cy', buttonY.toString());
      buttonBg.setAttribute('r', buttonRadius.toString());
      buttonBg.setAttribute('fill', '#fff');
      buttonBg.setAttribute('stroke', '#d9d9d9');
      buttonBg.setAttribute('stroke-width', '1');
      buttonBg.style.cursor = 'pointer';
      buttonBg.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleNode(node.id);
      });
      svg.appendChild(buttonBg);

      const buttonText = document.createElementNS(svgNS, 'text');
      buttonText.setAttribute('x', buttonX.toString());
      buttonText.setAttribute('y', (buttonY + 3).toString());
      buttonText.setAttribute('text-anchor', 'middle');
      buttonText.setAttribute('font-size', '12');
      buttonText.setAttribute('fill', '#666');
      buttonText.setAttribute('pointer-events', 'none');
      buttonText.textContent = expandedNodes.value.has(node.id) ? '−' : '+';
      svg.appendChild(buttonText);
    }
  });
};

// 切换节点展开/折叠
const toggleNode = (nodeId: string) => {
  if (expandedNodes.value.has(nodeId)) {
    expandedNodes.value.delete(nodeId);
  } else {
    expandedNodes.value.add(nodeId);
  }
  renderGraph();
};

// 展开所有节点
const expandAll = () => {
  nodes.value.forEach((node) => {
    if (node.children.length > 0) {
      expandedNodes.value.add(node.id);
    }
  });
  renderGraph();
};

// 折叠所有节点
const collapseAll = () => {
  expandedNodes.value.clear();
  expandedNodes.value.add('mat-1k');
  renderGraph();
};

// 高亮关键路径
const highlightCriticalPath = () => {
  // 清除所有高亮
  nodes.value.forEach(node => {
    node.isHighlighted = false;
  });
  edges.value.forEach(edge => {
    edge.isHighlighted = false;
  });

  // 找到从主物料到所有替代料的路径
  const mainNode = nodes.value.get('mat-1k');
  if (!mainNode) return;

  const findPaths = (nodeId: string, path: string[] = []): string[][] => {
    const node = nodes.value.get(nodeId);
    if (!node) return [];

    const currentPath = [...path, nodeId];

    // 如果是替代料，返回这条路径
    if (node.type === 'alternative') {
      return [currentPath];
    }

    // 否则继续搜索子节点
    let allPaths: string[][] = [];
    node.children.forEach(childId => {
      allPaths = allPaths.concat(findPaths(childId, currentPath));
    });

    return allPaths;
  };

  const paths = findPaths('mat-1k');

  // 高亮所有路径上的节点和边
  paths.forEach(path => {
    path.forEach(nodeId => {
      const node = nodes.value.get(nodeId);
      if (node) {
        node.isHighlighted = true;
      }
    });

    // 高亮路径上的边
    for (let i = 0; i < path.length - 1; i++) {
      const edge = edges.value.find(e => e.source === path[i] && e.target === path[i + 1]);
      if (edge) {
        edge.isHighlighted = true;
      }
    }
  });

  // 展开所有路径上的节点
  paths.forEach(path => {
    path.forEach(nodeId => {
      expandedNodes.value.add(nodeId);
    });
  });

  renderGraph();
};

// 清除高亮
const clearHighlight = () => {
  nodes.value.forEach(node => {
    node.isHighlighted = false;
  });
  edges.value.forEach(edge => {
    edge.isHighlighted = false;
  });
  renderGraph();
};

// 导出为 PNG
const exportAsPNG = () => {
  const svg = svgRef.value;
  if (!svg) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const svgData = new XMLSerializer().serializeToString(svg);
  const img = new Image();
  const blob = new Blob([svgData], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);

  img.onload = () => {
    canvas.width = svg.clientWidth;
    canvas.height = svg.clientHeight;
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);

    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `material-graph-${Date.now()}.png`;
    link.click();
    message.success(t('materialSelector.exportSuccess'));
  };

  img.src = url;
};

// 导出为 SVG
const exportAsSVG = () => {
  const svg = svgRef.value;
  if (!svg) return;

  const svgData = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([svgData], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `material-graph-${Date.now()}.svg`;
  link.click();
  URL.revokeObjectURL(url);
  message.success(t('materialSelector.exportSuccess'));
};

// 处理导出
const handleExport = (e: any) => {
  if (e.key === 'png') {
    exportAsPNG();
  } else if (e.key === 'svg') {
    exportAsSVG();
  }
};

// 生成可分享链接
const generateShareLink = () => {
  const graphState = {
    expandedNodes: Array.from(expandedNodes.value),
    highlightedNodes: Array.from(nodes.value.values())
      .filter(n => n.isHighlighted)
      .map(n => n.id),
  };
  const encoded = btoa(JSON.stringify(graphState));
  const baseUrl = window.location.origin + window.location.pathname;
  shareLink.value = `${baseUrl}?graph=${encoded}`;
  shareLinkVisible.value = true;
};

// 复制分享链接
const copyShareLink = () => {
  navigator.clipboard.writeText(shareLink.value).then(() => {
    message.success(t('materialSelector.copiedToClipboard'));
  });
};

onMounted(() => {
  initializeGraphData();
  renderGraph();
});
</script>

<style scoped lang="less">
.material-graph {
  width: 100%;
  background: white;
  border-radius: 4px;
  overflow: hidden;

  .graph-controls {
    padding: 12px 16px;
    background: #fafafa;
    border-bottom: 1px solid #d9d9d9;
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;

    :deep(.ant-btn) {
      font-size: 12px;
    }
  }

  #graph-container {
    background: #fafafa;
    overflow: auto;
  }

  .graph-legend {
    display: flex;
    gap: 20px;
    padding: 12px 16px;
    background: #fafafa;
    border-top: 1px solid #d9d9d9;
    flex-wrap: wrap;

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;

      .legend-color {
        width: 12px;
        height: 12px;
        border-radius: 2px;
      }
    }
  }

  :deep(.graph-node) {
    transition: all 0.3s ease;

    &:hover {
      filter: brightness(1.1);
    }
  }
}
</style>
