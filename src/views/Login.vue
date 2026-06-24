<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-logo">
        <img src="../assets/vue.svg" alt="logo" />
        <span>后台管理系统</span>
      </div>
      <a-form :model="formState" @finish="onFinish" layout="vertical">
        <a-form-item
          label="用户名"
          name="username"
          :rules="[{ required: true, message: '请输入用户名' }]"
        >
          <a-input v-model:value="formState.username" placeholder="admin">
            <template #prefix><user-outlined /></template>
          </a-input>
        </a-form-item>
        <a-form-item
          label="密码"
          name="password"
          :rules="[{ required: true, message: '请输入密码' }]"
        >
          <a-input-password
            v-model:value="formState.password"
            placeholder="123456"
          >
            <template #prefix><lock-outlined /></template>
          </a-input-password>
        </a-form-item>
        <a-form-item>
          <a-button type="primary" html-type="submit" block :loading="loading">
            登录
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { message } from "ant-design-vue";
import { UserOutlined, LockOutlined } from "@ant-design/icons-vue";

const router = useRouter();
const loading = ref(false);
const formState = reactive({
  username: "",
  password: "",
});

const onFinish = async (values: any) => {
  loading.value = true;
  // 模拟登录逻辑
  setTimeout(() => {
    if (values.username === "admin" && values.password === "123456") {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("username", values.username);
      message.success("登录成功");
      router.push("/");
    } else {
      message.error("用户名或密码错误 (admin/123456)");
    }
    loading.value = false;
  }, 1000);
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f0f2f5;
}
.login-box {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}
.login-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
  font-size: 24px;
  font-weight: bold;
}
.login-logo img {
  width: 40px;
  margin-right: 10px;
}
</style>
