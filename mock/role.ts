import { MockMethod } from 'vite-plugin-mock';

const roles = [
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN', description: '拥有所有权限' },
  { id: 2, name: '普通用户', code: 'NORMAL_USER', description: '拥有基础权限' },
  { id: 3, name: '审计员', code: 'AUDITOR', description: '拥有查看日志权限' },
];

export default [
  {
    url: '/api/roles',
    method: 'get',
    response: ({ query }) => {
      const { name, code } = query;
      let filteredRoles = [...roles];
      if (name) {
        filteredRoles = filteredRoles.filter(r => r.name.includes(name));
      }
      if (code) {
        filteredRoles = filteredRoles.filter(r => r.code.includes(code));
      }
      return {
        code: 0,
        data: filteredRoles,
        message: 'ok',
      };
    },
  },
  {
    url: '/api/roles',
    method: 'post',
    response: ({ body }) => {
      const newId = roles.length > 0 ? Math.max(...roles.map(r => r.id)) + 1 : 1;
      const newRole = { id: newId, ...body };
      roles.push(newRole);
      return {
        code: 0,
        data: newRole,
        message: '添加成功',
      };
    },
  },
  {
    url: '/api/roles/:id',
    method: 'put',
    response: ({ query, body }) => {
      const id = Number(query.id);
      const index = roles.findIndex(r => r.id === id);
      if (index !== -1) {
        roles[index] = { ...roles[index], ...body };
        return { code: 0, message: '更新成功' };
      }
      return { code: 1, message: '角色不存在' };
    },
  },
  {
    url: '/api/roles/:id',
    method: 'delete',
    response: ({ query }) => {
      const id = Number(query.id);
      const index = roles.findIndex(r => r.id === id);
      if (index !== -1) {
        roles.splice(index, 1);
        return { code: 0, message: '删除成功' };
      }
      return { code: 1, message: '角色不存在' };
    },
  },
] as MockMethod[];
