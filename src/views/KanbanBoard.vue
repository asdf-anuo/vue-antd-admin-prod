<template>
  <MainLayout>
    <div class="kanban-board">
      <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
        <h2>{{ $t('kanban.title') }}</h2>
        <a-button type="primary" @click="showAddTaskModal = true">
          {{ $t('kanban.addTask') }}
        </a-button>
      </div>

      <!-- Kanban Board -->
      <div class="board-container">
        <div v-for="board in boards" :key="board.id" class="board-column">
          <div class="column-header">
            <h3>{{ board.title }}</h3>
            <span class="task-count">{{ board.tasks.length }}</span>
          </div>

          <div class="tasks-list" @drop="handleDrop($event, board.id)" @dragover.prevent>
            <div
              v-for="task in board.tasks"
              :key="task.id"
              class="task-card"
              :class="{ blocked: task.blocked }"
              draggable="true"
              @dragstart="handleDragStart($event, task, board.id)"
            >
              <div class="task-header">
                <span class="priority" :class="task.priority">{{ task.priority }}</span>
                <a-tag v-if="task.blocked" color="red">{{ $t('kanban.blocked') }}</a-tag>
              </div>
              <h4 @click="showTaskDetail(task)" style="cursor: pointer; color: #1890ff;">{{ task.title }}</h4>
              <p>{{ task.description }}</p>
              <div class="task-meta">
                <span class="assignee">{{ task.assignee }}</span>
                <span class="due-date">{{ task.dueDate }}</span>
              </div>
              <div class="test-cases">
                <a-tag v-for="tc in task.testCases" :key="tc" color="blue">{{ tc }}</a-tag>
              </div>
              <div v-if="task.blocked" class="blocked-reason">
                <a-alert :message="task.blockedReason" type="warning" :show-icon="true" />
              </div>
              <div style="margin-top: 8px; text-align: right;">
                <a-button type="link" size="small" @click="showTaskDetail(task)">{{ $t('common.view') }}</a-button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Add Task Modal -->
      <a-modal v-model:visible="showAddTaskModal" :title="$t('kanban.addTask')" @ok="handleAddTask">
        <a-form :model="newTask" layout="vertical">
          <a-form-item :label="$t('kanban.taskTitle')">
            <a-input v-model:value="newTask.title" />
          </a-form-item>
          <a-form-item :label="$t('kanban.taskDescription')">
            <a-textarea v-model:value="newTask.description" />
          </a-form-item>
          <a-form-item :label="$t('kanban.priority')">
            <a-select v-model:value="newTask.priority">
              <a-select-option value="low">{{ $t('kanban.low') }}</a-select-option>
              <a-select-option value="medium">{{ $t('kanban.medium') }}</a-select-option>
              <a-select-option value="high">{{ $t('kanban.high') }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item :label="$t('kanban.assignee')">
            <a-input v-model:value="newTask.assignee" />
          </a-form-item>
        </a-form>
      </a-modal>

      <!-- Task Detail Modal -->
      <a-modal v-model:visible="showTaskDetailModal" :title="selectedTask?.title" width="800px" :footer="null">
        <a-tabs v-if="selectedTask">
          <a-tab-pane key="1" :tab="$t('kanban.taskDetails') || 'Details'">
            <a-descriptions :column="1" bordered>
              <a-descriptions-item :label="$t('kanban.taskTitle')">{{ selectedTask.title }}</a-descriptions-item>
              <a-descriptions-item :label="$t('kanban.taskDescription')">{{ selectedTask.description }}</a-descriptions-item>
              <a-descriptions-item :label="$t('kanban.priority')">{{ selectedTask.priority }}</a-descriptions-item>
              <a-descriptions-item :label="$t('kanban.assignee')">{{ selectedTask.assignee }}</a-descriptions-item>
              <a-descriptions-item :label="$t('kanban.blocked')">{{ selectedTask.blocked ? 'Yes' : 'No' }}</a-descriptions-item>
            </a-descriptions>
          </a-tab-pane>
          <a-tab-pane key="2" :tab="$t('kanban.comments') || 'Comments'">
            <TaskComments :task-id="selectedTask.id" />
          </a-tab-pane>
        </a-tabs>
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import MainLayout from '../components/MainLayout.vue';
import TaskComments from '../components/TaskComments.vue';

const { t } = useI18n();

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: string;
  assignee: string;
  testCases: string[];
  blocked: boolean;
  blockedReason: string;
  createdAt: string;
  dueDate: string;
}

interface Board {
  id: string;
  title: string;
  description: string;
  tasks: Task[];
}

const boards = ref<Board[]>([]);
const showAddTaskModal = ref(false);
const showTaskDetailModal = ref(false);
const draggedTask = ref<Task | null>(null);
const draggedFromBoardId = ref<string>('');
const selectedTask = ref<Task | null>(null);

const newTask = ref({
  title: '',
  description: '',
  priority: 'medium',
  assignee: '',
});

const STORAGE_KEY = 'kanban_boards_data';

onMounted(async () => {
  await fetchBoards();
  loadFromLocalStorage();
});

const fetchBoards = async () => {
  try {
    const response = await fetch('/api/kanban/boards');
    const result = await response.json();
    if (result.code === 0) {
      boards.value = result.data;
    }
  } catch (error) {
    message.error(t('kanban.fetchError'));
  }
};

const handleDragStart = (event: DragEvent, task: Task, boardId: string) => {
  draggedTask.value = task;
  draggedFromBoardId.value = boardId;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
  }
};

const handleDrop = async (event: DragEvent, targetBoardId: string) => {
  event.preventDefault();
  if (!draggedTask.value) return;

  if (draggedFromBoardId.value === targetBoardId) {
    return;
  }

  try {
    const response = await fetch('/api/kanban/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskId: draggedTask.value.id,
        boardId: draggedFromBoardId.value,
        newBoardId: targetBoardId,
      }),
    });

    const result = await response.json();
    if (result.code === 0) {
      await fetchBoards();
      message.success(t('kanban.moveSuccess'));
    }
  } catch (error) {
    message.error(t('kanban.moveError'));
  }

  draggedTask.value = null;
  draggedFromBoardId.value = '';
  saveToLocalStorage();
};

const showTaskDetail = (task: Task) => {
  selectedTask.value = task;
  showTaskDetailModal.value = true;
};

const saveToLocalStorage = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(boards.value));
};

const loadFromLocalStorage = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      boards.value = JSON.parse(stored);
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
    }
  }
};

const handleAddTask = async () => {
  if (!newTask.value.title) {
    message.error(t('kanban.titleRequired'));
    return;
  }

  message.success(t('kanban.taskAdded'));
  showAddTaskModal.value = false;
  newTask.value = {
    title: '',
    description: '',
    priority: 'medium',
    assignee: '',
  };
};
</script>

<style scoped lang="less">
.kanban-board {
  padding: 20px;

  .board-container {
    display: flex;
    gap: 20px;
    overflow-x: auto;
    padding-bottom: 20px;

    .board-column {
      flex: 0 0 350px;
      background: #f5f5f5;
      border-radius: 8px;
      padding: 15px;
      min-height: 600px;

      .column-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        padding-bottom: 10px;
        border-bottom: 2px solid #d9d9d9;

        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .task-count {
          background: #1890ff;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
        }
      }

      .tasks-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 500px;

        .task-card {
          background: white;
          border-radius: 6px;
          padding: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          cursor: move;
          transition: all 0.3s ease;

          &:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            transform: translateY(-2px);
          }

          &.blocked {
            border-left: 4px solid #ff4d4f;
            background: #fff1f0;
          }

          .task-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;

            .priority {
              font-size: 12px;
              font-weight: 600;
              padding: 2px 6px;
              border-radius: 4px;

              &.high {
                background: #ffebee;
                color: #c41d7f;
              }

              &.medium {
                background: #fff3e0;
                color: #f57c00;
              }

              &.low {
                background: #e8f5e9;
                color: #2e7d32;
              }
            }
          }

          h4 {
            margin: 8px 0;
            font-size: 14px;
            font-weight: 600;
            color: #262626;
          }

          p {
            margin: 8px 0;
            font-size: 12px;
            color: #8c8c8c;
            line-height: 1.4;
          }

          .task-meta {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            color: #8c8c8c;
            margin: 8px 0;

            .assignee,
            .due-date {
              padding: 2px 6px;
              background: #fafafa;
              border-radius: 3px;
            }
          }

          .test-cases {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
            margin: 8px 0;
          }

          .blocked-reason {
            margin-top: 8px;
          }
        }
      }
    }
  }
}
</style>
