<template>
  <a-layout style="min-height: 100vh">
    <a-layout-sider v-model:collapsed="collapsed" collapsible>
      <div class="logo">
        <img src="../assets/vue.svg" alt="logo" />
        <span v-if="!collapsed">后台管理系统</span>
      </div>
      <a-menu v-model:selectedKeys="selectedKeys" theme="dark" mode="inline">
        <a-menu-item key="Home" @click="$router.push('/')">
          <template #icon><home-outlined /></template>
          <span>{{ t("common.home") }}</span>
        </a-menu-item>
        <a-menu-item key="UserManagement" @click="$router.push('/users')">
          <template #icon><user-outlined /></template>
          <span>{{ t("common.userManagement") }}</span>
        </a-menu-item>
        <a-menu-item key="RoleManagement" @click="$router.push('/roles')">
          <template #icon><team-outlined /></template>
          <span>{{ t("common.roleManagement") }}</span>
        </a-menu-item>
        <a-menu-item key="LogManagement" @click="$router.push('/logs')">
          <template #icon><file-text-outlined /></template>
          <span>{{ t("common.logManagement") }}</span>
        </a-menu-item>
        <a-menu-divider />
        <a-menu-item key="KanbanBoard" @click="$router.push('/kanban')">
          <template #icon><appstore-outlined /></template>
          <span>{{ t("common.kanbanBoard") }}</span>
        </a-menu-item>
        <a-menu-item key="FormDesigner" @click="$router.push('/form-designer')">
          <template #icon><form-outlined /></template>
          <span>{{ t("common.formDesigner") }}</span>
        </a-menu-item>
        <a-menu-item key="ReportEditor" @click="$router.push('/report-editor')">
          <template #icon><file-word-outlined /></template>
          <span>{{ t("common.reportEditor") }}</span>
        </a-menu-item>
        <a-menu-item
          key="MaterialSelector"
          @click="$router.push('/material-selector')"
        >
          <template #icon><shopping-outlined /></template>
          <span>{{ t("common.materialSelector") }}</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header
        style="
          background: #fff;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        "
      >
        <div class="header-left">
          <menu-unfold-outlined
            v-if="collapsed"
            class="trigger"
            @click="() => (collapsed = !collapsed)"
          />
          <menu-fold-outlined
            v-else
            class="trigger"
            @click="() => (collapsed = !collapsed)"
          />
        </div>
        <div class="header-right">
          <a-space size="large">
            <!-- 主题切换 -->
            <a-dropdown>
              <a-button shape="circle">
                <template #icon><bg-colors-outlined /></template>
              </a-button>
              <template #overlay>
                <a-menu>
                  <a-menu-item
                    v-for="item in themeColors"
                    :key="item.color"
                    @click="setThemeColor(item.color)"
                  >
                    <a-badge :color="item.color" :text="item.name" />
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
            <!-- 语言切换 -->
            <a-select v-model:value="locale" style="width: 100px">
              <a-select-option value="zh-CN">中文</a-select-option>
              <a-select-option value="en-US">English</a-select-option>
            </a-select>
            <!-- 个人中心 -->
            <a-dropdown>
              <a class="ant-dropdown-link" @click.prevent>
                <a-avatar :src="userInfo.avatar">
                  <template #icon><user-outlined /></template>
                </a-avatar>
                <span style="margin-left: 8px">{{ userInfo.username }}</span>
              </a>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="showProfile">{{
                    t("common.profile")
                  }}</a-menu-item>
                  <a-menu-item @click="showPassword">{{
                    t("common.changePassword")
                  }}</a-menu-item>
                  <a-menu-divider />
                  <a-menu-item @click="handleLogout">{{
                    t("common.logout")
                  }}</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </a-space>
        </div>
      </a-layout-header>
      <a-layout-content
        style="margin: 16px; padding: 24px; background: #fff; min-height: 280px"
      >
        <slot></slot>
      </a-layout-content>
      <a-layout-footer style="text-align: center">
        Vue3 + AntDesign ©2026 Created by ANUO
      </a-layout-footer>
    </a-layout>

    <!-- 个人设置弹窗 -->
    <a-modal
      v-model:open="profileVisible"
      :title="t('common.profile')"
      @ok="handleProfileOk"
    >
      <a-form :model="userInfo" layout="vertical">
        <a-form-item :label="t('common.username')">
          <a-input v-model:value="userInfo.username" disabled />
        </a-form-item>
        <a-form-item :label="t('common.phone')">
          <a-input v-model:value="userInfo.phone" />
        </a-form-item>
        <a-form-item :label="t('common.avatar')">
          <a-input v-model:value="userInfo.avatar" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 修改密码弹窗 -->
    <a-modal
      v-model:open="passwordVisible"
      :title="t('common.changePassword')"
      @ok="handlePasswordOk"
    >
      <a-form :model="passwordForm" layout="vertical" ref="passwordFormRef">
        <a-form-item
          :label="t('common.oldPassword')"
          name="oldPassword"
          :rules="[{ required: true, message: t('common.fail') }]"
        >
          <a-input-password v-model:value="passwordForm.oldPassword" />
        </a-form-item>
        <a-form-item
          :label="t('common.newPassword')"
          name="newPassword"
          :rules="[
            { required: true, message: t('common.fail') },
            { min: 6, max: 16, message: '6-16' },
            {
              pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{6,16}$/,
              message: 'Must contain upper, lower and number',
            },
          ]"
        >
          <a-input-password
            v-model:value="passwordForm.newPassword"
            placeholder="6-16 chars, upper/lower/number"
          />
        </a-form-item>
        <a-form-item
          :label="t('common.confirmPassword')"
          name="confirmPassword"
          :rules="[
            { required: true, message: t('common.fail') },
            { validator: validateConfirmPassword },
          ]"
        >
          <a-input-password v-model:value="passwordForm.confirmPassword" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { message } from "ant-design-vue";
import { useI18n } from "vue-i18n";
import {
  HomeOutlined,
  UserOutlined,
  TeamOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  FormOutlined,
  FileWordOutlined,
  ShoppingOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  BgColorsOutlined,
} from "@ant-design/icons-vue";
import { themeColors, setThemeColor } from "../utils/theme";

const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();

const collapsed = ref(false);
const selectedKeys = ref<string[]>([route.name as string]);

watch(
  () => route.name,
  val => {
    selectedKeys.value = [val as string];
  }
);

const userInfo = reactive({
  username: localStorage.getItem("username") || "Admin",
  phone: "13800138000",
  avatar: "https://joeschmoe.io/api/v1/random",
});

const profileVisible = ref(false);
const passwordVisible = ref(false);
const passwordForm = reactive({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});
const passwordFormRef = ref();

const showProfile = () => {
  profileVisible.value = true;
};
const showPassword = () => {
  passwordVisible.value = true;
  Object.assign(passwordForm, {
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
};

const handleProfileOk = () => {
  message.success(t("common.success"));
  profileVisible.value = false;
};

const validateConfirmPassword = async (_rule: any, value: string) => {
  if (value !== passwordForm.newPassword) {
    return Promise.reject(t("common.fail"));
  }
  return Promise.resolve();
};

const handlePasswordOk = async () => {
  try {
    await passwordFormRef.value.validate();
    message.success(t("common.success"));
    passwordVisible.value = false;
    handleLogout();
  } catch (error) {
    console.error(error);
  }
};

const handleLogout = () => {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("username");
  router.push("/login");
};
</script>

<style scoped>
.logo {
  height: 32px;
  margin: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
}
.logo img {
  width: 24px;
  margin-right: 8px;
}
.trigger {
  font-size: 18px;
  line-height: 64px;
  padding: 0 24px;
  cursor: pointer;
  transition: color 0.3s;
}
.trigger:hover {
  color: #1890ff;
}
</style>
