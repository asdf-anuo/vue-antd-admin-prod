import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { defineAsyncComponent } from 'vue';

// 立即加载的关键路由
import Home from '../views/Home.vue';
import NotFound from '../views/NotFound.vue';
import Login from '../views/Login.vue';

// 懒加载的非关键路由
const UserManagement = defineAsyncComponent(() => import('../views/UserManagement.vue'));
const RoleManagement = defineAsyncComponent(() => import('../views/RoleManagement.vue'));
const KanbanBoard = defineAsyncComponent(() => import('../views/KanbanBoard.vue'));
const FormDesigner = defineAsyncComponent(() => import('../views/FormDesigner.vue'));
const ReportEditor = defineAsyncComponent(() => import('../views/ReportEditor.vue'));
const MaterialSelector = defineAsyncComponent(() => import('../views/MaterialSelector.vue'));

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { isPublic: true },
  },
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  {
    path: '/users',
    name: 'UserManagement',
    component: UserManagement,
  },
  {
    path: '/roles',
    name: 'RoleManagement',
    component: RoleManagement,
  },
  {
    path: '/logs',
    name: 'LogManagement',
    component: defineAsyncComponent(() => import('../views/LogManagement.vue')),
  },
  {
    path: '/kanban',
    name: 'KanbanBoard',
    component: KanbanBoard,
    meta: { title: 'Kanban Board' },
  },
  {
    path: '/form-designer',
    name: 'FormDesigner',
    component: FormDesigner,
    meta: { title: 'Form Designer' },
  },
  {
    path: '/report-editor',
    name: 'ReportEditor',
    component: ReportEditor,
    meta: { title: 'Report Editor' },
  },
  {
    path: '/material-selector',
    name: 'MaterialSelector',
    component: MaterialSelector,
    meta: { title: 'Material Selector' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  if (to.name !== 'Login' && !isLoggedIn) {
    next({ name: 'Login' });
  } else if (to.name === 'Login' && isLoggedIn) {
    next({ name: 'Home' });
  } else {
    next();
  }
});

export default router;
