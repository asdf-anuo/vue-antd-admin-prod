import { MockMethod } from 'vite-plugin-mock';

const logs = [
  { id: 1, name: '用户登录', operator: 'admin', time: '2026-03-31 10:00:00', content: '登录系统成功' },
  { id: 2, name: '修改密码', operator: 'admin', time: '2026-03-31 10:05:00', content: '修改个人密码' },
  { id: 3, name: '添加用户', operator: 'admin', time: '2026-03-31 10:10:00', content: '添加新用户 test01' },
  { id: 4, name: '删除角色', operator: 'admin', time: '2026-03-31 10:15:00', content: '删除角色 AUDITOR' },
  { id: 5, name: '导出数据', operator: 'user', time: '2026-03-30 15:00:00', content: '导出用户列表' },
];

export default [
  {
    url: '/api/logs',
    method: 'get',
    response: ({ query }) => {
      const { name, startDate, endDate } = query;
      let filteredLogs = [...logs];
      if (name) {
        filteredLogs = filteredLogs.filter(l => l.name.includes(name));
      }
      if (startDate && endDate) {
        filteredLogs = filteredLogs.filter(l => {
          const logTime = new Date(l.time).getTime();
          return logTime >= new Date(startDate).getTime() && logTime <= new Date(endDate).getTime();
        });
      }
      return {
        code: 0,
        data: filteredLogs,
        message: 'ok',
      };
    },
  },
] as MockMethod[];
