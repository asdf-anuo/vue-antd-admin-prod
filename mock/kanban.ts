import Mock from 'mockjs';

export default [
  {
    url: '/api/kanban/boards',
    method: 'get',
    response: () => ({
      code: 0,
      data: [
        {
          id: '1',
          title: '待测试',
          description: '等待测试的任务',
          tasks: [
            {
              id: 'task-1',
              title: '用户登录功能测试',
              description: '验证用户登录流程',
              priority: 'high',
              status: 'todo',
              assignee: 'Alice',
              testCases: ['TC-001', 'TC-002'],
              blocked: false,
              blockedReason: '',
              createdAt: '2026-04-01 10:00:00',
              dueDate: '2026-04-05',
            },
            {
              id: 'task-2',
              title: '数据导出功能测试',
              description: '验证 Excel 导出功能',
              priority: 'medium',
              status: 'todo',
              assignee: 'Bob',
              testCases: ['TC-003'],
              blocked: true,
              blockedReason: '等待后端 API 完成',
              createdAt: '2026-04-01 11:00:00',
              dueDate: '2026-04-06',
            },
          ],
        },
        {
          id: '2',
          title: '测试中',
          description: '正在进行的测试',
          tasks: [
            {
              id: 'task-3',
              title: '用户管理页面测试',
              description: '测试用户增删改查功能',
              priority: 'high',
              status: 'in_progress',
              assignee: 'Charlie',
              testCases: ['TC-004', 'TC-005', 'TC-006'],
              blocked: false,
              blockedReason: '',
              createdAt: '2026-04-01 09:00:00',
              dueDate: '2026-04-04',
            },
          ],
        },
        {
          id: '3',
          title: '已完成',
          description: '已完成的测试',
          tasks: [
            {
              id: 'task-4',
              title: '首页加载测试',
              description: '验证首页正常加载',
              priority: 'low',
              status: 'done',
              assignee: 'Diana',
              testCases: ['TC-007'],
              blocked: false,
              blockedReason: '',
              createdAt: '2026-03-31 15:00:00',
              dueDate: '2026-04-02',
            },
          ],
        },
      ],
    }),
  },
  {
    url: '/api/kanban/tasks',
    method: 'post',
    response: (options: any) => {
      const { boardId, taskId, newBoardId } = JSON.parse(options.body);
      return {
        code: 0,
        message: '任务移动成功',
        data: { boardId: newBoardId, taskId },
      };
    },
  },
  {
    url: '/api/kanban/test-cases',
    method: 'get',
    response: () => ({
      code: 0,
      data: [
        { id: 'TC-001', title: '正常登录', status: 'pass' },
        { id: 'TC-002', title: '错误密码登录', status: 'pass' },
        { id: 'TC-003', title: 'Excel 导出', status: 'pending' },
        { id: 'TC-004', title: '添加用户', status: 'pass' },
        { id: 'TC-005', title: '编辑用户', status: 'pass' },
        { id: 'TC-006', title: '删除用户', status: 'pass' },
        { id: 'TC-007', title: '首页加载', status: 'pass' },
      ],
    }),
  },
];
