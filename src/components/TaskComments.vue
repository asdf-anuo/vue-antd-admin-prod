<template>
  <div class="task-comments">
    <h4>{{ $t('kanban.comments') || 'Comments' }}</h4>
    
    <!-- Comments List -->
    <a-list :data-source="comments" class="comments-list">
      <template #renderItem="{ item }">
        <a-list-item>
          <a-comment
            :author="item.author"
            :avatar="item.avatar"
            :content="item.content"
            :datetime="item.datetime"
          >
            <template #actions>
              <span v-if="item.author === currentUser" @click="deleteComment(item.id)" style="cursor: pointer; color: #ff4d4f;">
                {{ $t('common.delete') || 'Delete' }}
              </span>
            </template>
          </a-comment>
        </a-list-item>
      </template>
    </a-list>

    <!-- Add Comment -->
    <a-form :model="newComment" layout="vertical" style="margin-top: 16px;">
      <a-form-item>
        <a-textarea
          v-model:value="newComment.content"
          :placeholder="$t('kanban.addComment') || 'Add a comment...'"
          :rows="3"
        />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="addComment">
          {{ $t('kanban.postComment') || 'Post Comment' }}
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  datetime: string;
}

defineProps({
  taskId: {
    type: String,
    required: true,
  },
});

const comments = ref<Comment[]>([
  {
    id: '1',
    author: 'Alice',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
    content: '这个任务需要测试跨浏览器兼容性',
    datetime: '2 hours ago',
  },
  {
    id: '2',
    author: 'Bob',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    content: '已完成初步测试，等待集成测试',
    datetime: '1 hour ago',
  },
]);

const newComment = ref({
  content: '',
});

const currentUser = ref('Admin');

const addComment = () => {
  if (!newComment.value.content.trim()) {
    return;
  }

  const comment: Comment = {
    id: Date.now().toString(),
    author: currentUser.value,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.value}`,
    content: newComment.value.content,
    datetime: 'just now',
  };

  comments.value.push(comment);
  newComment.value.content = '';
};

const deleteComment = (id: string) => {
  comments.value = comments.value.filter(c => c.id !== id);
};
</script>

<style scoped lang="less">
.task-comments {
  padding: 16px;
  background: #f5f5f5;
  border-radius: 4px;

  h4 {
    margin-bottom: 12px;
  }

  .comments-list {
    max-height: 400px;
    overflow-y: auto;
    background: white;
    padding: 12px;
    border-radius: 4px;
    margin-bottom: 16px;
  }
}
</style>
