<template>
  <MainLayout>
    <div class="report-editor">
      <div class="toolbar">
        <h2>{{ $t("reportEditor.title") }}</h2>
        <div class="toolbar-actions">
          <a-select
            v-model:value="currentReportId"
            :placeholder="$t('reportEditor.selectReport')"
            style="width: 220px"
            allow-clear
            @change="handleLoadReport"
          >
            <a-select-option
              v-for="report in reportList"
              :key="report.id"
              :value="report.id"
            >
              {{ report.title }}
            </a-select-option>
          </a-select>
          <a-input
            v-model:value="reportTitle"
            :placeholder="$t('reportEditor.reportTitle')"
            style="width: 200px"
          />
          <a-button @click="handleNewReport">
            {{ $t("reportEditor.newReport") }}
          </a-button>

          <a-button @click="showTemplateModal = true">
            {{ $t("reportEditor.selectTemplate") }}
          </a-button>
          <a-button @click="insertChart">
            {{ $t("reportEditor.insertChart") }}
          </a-button>
          <span class="chart-hint">
            {{ $t("reportEditor.dblClickToEdit") }}
          </span>
          <a-button @click="showAnnotationModal = true">
            {{ $t("reportEditor.addAnnotation") }}
          </a-button>
          <a-button @click="openRevisionDrawer">
            {{ $t("reportEditor.revisionHistory") }}
          </a-button>
          <!-- 保存 -->
          <a-button type="primary" :loading="saving" @click="handleSave">
            {{ $t("reportEditor.save") }}
          </a-button>

          <!-- 导出 -->
          <a-button @click="exportReport">
            {{ $t("reportEditor.export") }}
          </a-button>
        </div>
      </div>

      <div class="editor-container">
        <div ref="editorRef" class="quill-editor"></div>
      </div>

      <!-- Template Selection Modal -->
      <a-modal
        v-model:open="showTemplateModal"
        :title="$t('reportEditor.selectTemplate')"
        @ok="applyTemplate"
      >
        <a-spin :spinning="templatesLoading">
          <a-radio-group
            v-model:value="selectedTemplate"
            style="display: flex; flex-direction: column; gap: 8px"
          >
            <a-radio value="standard">{{
              $t("reportEditor.standardTemplate")
            }}</a-radio>
            <a-radio value="detailed">{{
              $t("reportEditor.detailedTemplate")
            }}</a-radio>
            <a-radio value="summary">{{
              $t("reportEditor.summaryTemplate")
            }}</a-radio>
          </a-radio-group>
        </a-spin>
      </a-modal>

      <!-- Chart Config Modal -->
      <ChartConfigModal
        v-model:open="showChartModal"
        :initial-config="editingChartConfig"
        :is-edit="isEditingChart"
        @confirm="handleChartConfirm"
      />

      <!-- Annotation Modal -->
      <a-modal
        v-model:open="showAnnotationModal"
        :title="$t('reportEditor.addAnnotation')"
        @ok="handleAddAnnotation"
      >
        <a-form layout="vertical">
          <a-form-item :label="$t('reportEditor.annotationComment')">
            <a-textarea v-model:value="annotationComment" :rows="4" />
          </a-form-item>
        </a-form>
      </a-modal>

      <!-- Revision History Drawer -->
      <a-drawer
        v-model:open="showRevisionDrawer"
        :title="$t('reportEditor.revisionHistory')"
        placement="right"
        width="420"
      >
        <a-spin :spinning="revisionsLoading">
          <a-empty
            v-if="revisions.length === 0"
            :description="$t('reportEditor.noRevisions')"
          />
          <a-timeline v-else>
            <a-timeline-item v-for="revision in revisions" :key="revision.id">
              <div class="revision-item">
                <p class="revision-meta">
                  <strong>{{ revision.author }}</strong>
                  <span>{{ revision.timestamp }}</span>
                </p>
                <p class="revision-comment">{{ revision.comment }}</p>
                <a-button
                  v-if="currentReportId"
                  type="link"
                  size="small"
                  @click="handleRestoreRevision(revision.id)"
                >
                  {{ $t("reportEditor.restoreVersion") }}
                </a-button>
              </div>
            </a-timeline-item>
          </a-timeline>
        </a-spin>
      </a-drawer>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from "vue";
import { message } from "ant-design-vue";
import { useI18n } from "vue-i18n";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import MainLayout from "../components/MainLayout.vue";
import ChartConfigModal from "../components/ChartConfigModal.vue";
import {
  registerChartBlot,
  renderAllCharts,
  disposeAllCharts,
  resizeAllCharts,
  createDefaultChartConfig,
  parseChartConfigFromNode,
  applyConfigToNode,
  renderChartNode,
  type ChartConfig,
} from "../utils/reportChart";

interface ReportItem {
  id: number;
  title: string;
  updatedAt: string;
}

interface ReportTemplate {
  id: string;
  name: string;
  content: string;
}

interface Revision {
  id: number;
  author: string;
  timestamp: string;
  comment: string;
  content: string;
}

const { t, locale } = useI18n();

const editorRef = ref<HTMLElement | null>(null);
const showTemplateModal = ref(false);
const showRevisionDrawer = ref(false);
const showAnnotationModal = ref(false);
const selectedTemplate = ref("standard");
const saving = ref(false);
const templatesLoading = ref(false);
const revisionsLoading = ref(false);

const reportList = ref<ReportItem[]>([]);
const currentReportId = ref<number | undefined>(undefined);
const reportTitle = ref("");
const annotationComment = ref("");

const templateMap = ref<Record<string, string>>({});
const revisions = ref<Revision[]>([]);

let quillEditor: Quill | null = null;

const showChartModal = ref(false);
const isEditingChart = ref(false);
const editingChartConfig = ref<ChartConfig | null>(null);
const editingChartNode = ref<HTMLElement | null>(null);

const handleResize = () => resizeAllCharts();

onMounted(async () => {
  registerChartBlot();
  initializeEditor();
  await Promise.all([fetchReportList(), fetchTemplates()]);
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
  quillEditor?.root.removeEventListener("dblclick", handleChartDblClick);
  disposeAllCharts();
  quillEditor = null;
});

watch(locale, async () => {
  await fetchTemplates();
});

const initializeEditor = () => {
  if (!editorRef.value) return;

  quillEditor = new Quill(editorRef.value, {
    theme: "snow",
    modules: {
      toolbar: [
        ["bold", "italic", "underline", "strike"],
        ["blockquote", "code-block"],
        [{ header: 1 }, { header: 2 }],
        [{ list: "ordered" }, { list: "bullet" }],
        ["link", "image"],
      ],
    },
    placeholder: t("reportEditor.editorPlaceholder"),
  });

  quillEditor.on("text-change", () => {
    nextTick(() => {
      if (quillEditor) renderAllCharts(quillEditor.root);
    });
  });

  quillEditor.root.addEventListener("dblclick", handleChartDblClick);
};

const handleChartDblClick = (event: MouseEvent) => {
  const target = (event.target as HTMLElement).closest(
    ".report-chart-embed"
  ) as HTMLElement | null;
  if (!target) return;

  editingChartNode.value = target;
  editingChartConfig.value = parseChartConfigFromNode(target);
  isEditingChart.value = true;
  showChartModal.value = true;
};

const fetchReportList = async () => {
  try {
    const response = await fetch("/api/reports");
    const result = await response.json();
    if (result.code === 0) {
      reportList.value = result.data;
    }
  } catch {
    message.error(t("reportEditor.loadFailed"));
  }
};

const fetchTemplates = async () => {
  templatesLoading.value = true;
  try {
    const response = await fetch(
      `/api/reports/templates?locale=${locale.value}`
    );
    const result = await response.json();
    if (result.code === 0) {
      templateMap.value = (result.data as ReportTemplate[]).reduce(
        (acc, item) => {
          acc[item.name] = item.content;
          return acc;
        },
        {} as Record<string, string>
      );
    }
  } catch {
    message.error(t("reportEditor.loadFailed"));
  } finally {
    templatesLoading.value = false;
  }
};

const fetchRevisions = async (reportId: number) => {
  revisionsLoading.value = true;
  try {
    const response = await fetch(`/api/reports/${reportId}/revisions`);
    const result = await response.json();
    if (result.code === 0) {
      revisions.value = result.data;
    }
  } catch {
    message.error(t("reportEditor.loadFailed"));
  } finally {
    revisionsLoading.value = false;
  }
};

const setEditorContent = async (content: string) => {
  if (!quillEditor) return;
  disposeAllCharts();
  quillEditor.root.innerHTML = content;
  await nextTick();
  await renderAllCharts(quillEditor.root);
};

const handleLoadReport = async (reportId: number | undefined) => {
  if (!reportId) return;

  try {
    const response = await fetch(`/api/reports/${reportId}`);
    const result = await response.json();
    if (result.code === 0) {
      reportTitle.value = result.data.title;
      await setEditorContent(result.data.content);
    }
  } catch {
    message.error(t("reportEditor.loadFailed"));
  }
};

const handleNewReport = async () => {
  currentReportId.value = undefined;
  reportTitle.value = t("reportEditor.untitledReport");
  await setEditorContent("");
};

const handleSave = async () => {
  if (!quillEditor) return;
  if (!reportTitle.value.trim()) {
    message.error(t("reportEditor.titleRequired"));
    return;
  }

  saving.value = true;
  const content = quillEditor.root.innerHTML;
  const payload = {
    title: reportTitle.value,
    content,
    author: "Admin",
    comment: t("reportEditor.saveComment"),
  };

  try {
    const isUpdate = currentReportId.value !== undefined;
    const url = isUpdate
      ? `/api/reports/${currentReportId.value}`
      : "/api/reports";
    const method = isUpdate ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (result.code === 0) {
      currentReportId.value = result.data.id;
      await fetchReportList();
      message.success(t("reportEditor.saveSuccess"));
    } else {
      message.error(result.message || t("reportEditor.saveFailed"));
    }
  } catch {
    message.error(t("reportEditor.saveFailed"));
  } finally {
    saving.value = false;
  }
};

const applyTemplate = async () => {
  if (!templateMap.value[selectedTemplate.value]) {
    await fetchTemplates();
  }

  const content = templateMap.value[selectedTemplate.value];
  if (content && quillEditor) {
    await setEditorContent(content);
  }

  showTemplateModal.value = false;
  message.success(t("reportEditor.templateApplied"));
};

const insertChart = () => {
  isEditingChart.value = false;
  editingChartNode.value = null;
  editingChartConfig.value = createDefaultChartConfig("line");
  showChartModal.value = true;
};

const handleChartConfirm = async (config: ChartConfig) => {
  if (!quillEditor) return;

  if (isEditingChart.value && editingChartNode.value) {
    applyConfigToNode(editingChartNode.value, config);
    await renderChartNode(editingChartNode.value);
    message.success(t("reportEditor.chartUpdated"));
  } else {
    const range = quillEditor.getSelection(true);
    const index = range ? range.index : quillEditor.getLength();

    quillEditor.insertEmbed(index, "reportChart", config);
    quillEditor.insertText(index + 1, "\n");
    quillEditor.setSelection(index + 2, 0);

    await nextTick();
    await renderAllCharts(quillEditor.root);
    message.success(t("reportEditor.chartInserted"));
  }

  isEditingChart.value = false;
  editingChartNode.value = null;
  editingChartConfig.value = null;
};

const handleAddAnnotation = async () => {
  if (!annotationComment.value.trim()) {
    message.error(t("reportEditor.annotationRequired"));
    return;
  }

  if (!currentReportId.value) {
    message.warning(t("reportEditor.saveBeforeAnnotation"));
    return;
  }

  try {
    const response = await fetch(
      `/api/reports/${currentReportId.value}/revisions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: "Admin",
          comment: annotationComment.value,
        }),
      }
    );
    const result = await response.json();

    if (result.code === 0) {
      annotationComment.value = "";
      showAnnotationModal.value = false;
      message.success(t("reportEditor.annotationAdded"));
      if (showRevisionDrawer.value) {
        await fetchRevisions(currentReportId.value);
      }
    }
  } catch {
    message.error(t("reportEditor.saveFailed"));
  }
};

const openRevisionDrawer = async () => {
  if (!currentReportId.value) {
    message.warning(t("reportEditor.saveBeforeRevision"));
    return;
  }
  showRevisionDrawer.value = true;
  await fetchRevisions(currentReportId.value);
};

const handleRestoreRevision = async (revisionId: number) => {
  if (!currentReportId.value) return;

  try {
    const response = await fetch(
      `/api/reports/${currentReportId.value}/revisions/${revisionId}/restore`,
      { method: "POST" }
    );
    const result = await response.json();

    if (result.code === 0) {
      await setEditorContent(result.data.content);
      await fetchRevisions(currentReportId.value);
      message.success(t("reportEditor.restoreSuccess"));
    }
  } catch {
    message.error(t("reportEditor.restoreFailed"));
  }
};

const exportReport = () => {
  if (!quillEditor) return;

  const content = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${reportTitle.value || "report"}</title>
<style>body{font-family:sans-serif;max-width:900px;margin:40px auto;padding:0 20px;}</style>
</head><body>${quillEditor.root.innerHTML}</body></html>`;

  const element = document.createElement("a");
  element.setAttribute(
    "href",
    "data:text/html;charset=utf-8," + encodeURIComponent(content)
  );
  element.setAttribute("download", `${reportTitle.value || "report"}.html`);
  element.style.display = "none";
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);

  message.success(t("reportEditor.exportSuccess"));
};
</script>

<style scoped lang="less">
.report-editor {
  padding: 20px;

  .toolbar {
    margin-bottom: 20px;

    h2 {
      margin-bottom: 12px;
    }

    .toolbar-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;

      .chart-hint {
        color: #999;
        font-size: 12px;
      }
    }
  }

  .editor-container {
    background: white;
    border-radius: 4px;
    border: 1px solid #d9d9d9;
    overflow: hidden;

    .quill-editor {
      height: 600px;
    }

    :deep(.ql-toolbar) {
      border-bottom: 1px solid #d9d9d9;
    }

    :deep(.ql-container) {
      border: none;
      height: calc(600px - 42px);
    }
  }

  .revision-item {
    .revision-meta {
      margin-bottom: 4px;

      span {
        margin-left: 8px;
        color: #999;
        font-size: 12px;
      }
    }

    .revision-comment {
      margin-bottom: 4px;
      color: #333;
    }
  }
}
</style>
