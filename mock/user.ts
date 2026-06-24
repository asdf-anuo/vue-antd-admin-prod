import { MockMethod } from 'vite-plugin-mock';

const users = [
  { id: 1, username: 'Admin', email: 'admin@example.com', role: 'admin' },
  { id: 2, username: 'User1', email: 'user1@example.com', role: 'user' },
  { id: 3, username: 'User2', email: 'user2@example.com', role: 'user' },
  { id: 4, username: 'Manager', email: 'manager@example.com', role: 'admin' },
];

export default [
  {
    url: '/api/users',
    method: 'get',
    response: ({ query }) => {
      const { username, role } = query;
      let filteredUsers = [...users];
      if (username) {
        filteredUsers = filteredUsers.filter(u => u.username.toLowerCase().includes(username.toLowerCase()));
      }
      if (role) {
        filteredUsers = filteredUsers.filter(u => u.role === role);
      }
      return {
        code: 0,
        data: filteredUsers,
        message: 'ok',
      };
    },
  },
  {
    url: '/api/users',
    method: 'post',
    response: ({ body }) => {
      const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
      const newUser = { id: newId, ...body };
      users.push(newUser);
      return {
        code: 0,
        data: newUser,
        message: '添加成功',
      };
    },
  },
  {
    url: '/api/users/:id',
    method: 'put',
    response: ({ query, body }) => {
      const id = Number(query.id);
      const index = users.findIndex(u => u.id === id);
      if (index !== -1) {
        users[index] = { ...users[index], ...body };
        return { code: 0, message: '更新成功' };
      }
      return { code: 1, message: '用户不存在' };
    },
  },
  {
    url: '/api/users/:id',
    method: 'delete',
    response: ({ query }) => {
      const id = Number(query.id);
      const index = users.findIndex(u => u.id === id);
      if (index !== -1) {
        users.splice(index, 1);
        return { code: 0, message: '删除成功' };
      }
      return { code: 1, message: '用户不存在' };
    },
  },
] as MockMethod[];
