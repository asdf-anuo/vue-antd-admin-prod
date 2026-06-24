import { MockMethod } from 'vite-plugin-mock';

interface Report {
  id: number;
  title: string;
  content: string;
  updatedAt: string;
}

interface Revision {
  id: number;
  author: string;
  timestamp: string;
  comment: string;
  content: string;
}

const templates = {
  standard: {
    'zh-CN': `
      <h2>测试报告</h2>
      <h3>执行摘要</h3>
      <p>在此输入执行摘要...</p>
      <h3>测试结果</h3>
      <p>在此输入测试结果...</p>
      <h3>缺陷统计</h3>
      <p>在此输入缺陷统计...</p>
    `,
    'en-US': `
      <h2>Test Report</h2>
      <h3>Executive Summary</h3>
      <p>Enter executive summary here...</p>
      <h3>Test Results</h3>
      <p>Enter test results here...</p>
      <h3>Defect Statistics</h3>
      <p>Enter defect statistics here...</p>
    `,
  },
  detailed: {
    'zh-CN': `
      <h2>详细测试报告</h2>
      <h3>测试环境</h3>
      <p>在此输入测试环境信息...</p>
      <h3>测试用例执行情况</h3>
      <p>在此输入测试用例执行情况...</p>
      <h3>缺陷详情</h3>
      <p>在此输入缺陷详情...</p>
    `,
    'en-US': `
      <h2>Detailed Test Report</h2>
      <h3>Test Environment</h3>
      <p>Enter test environment details here...</p>
      <h3>Test Case Execution</h3>
      <p>Enter test case execution status here...</p>
      <h3>Defect Details</h3>
      <p>Enter defect details here...</p>
    `,
  },
  summary: {
    'zh-CN': `
      <h2>测试总结</h2>
      <p>在此输入测试总结...</p>
    `,
    'en-US': `
      <h2>Test Summary</h2>
      <p>Enter test summary here...</p>
    `,
  },
};

const chartData = {
  line: {
    categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [12, 19, 15, 22, 18, 25, 20],
  },
  bar: {
    categories: ['Pass', 'Fail', 'Blocked', 'Skipped'],
    series: [85, 8, 4, 3],
  },
  pie: {
    items: [
      { name: 'Critical', value: 5 },
      { name: 'Major', value: 12 },
      { name: 'Minor', value: 28 },
      { name: 'Trivial', value: 15 },
    ],
  },
};

const reports: Report[] = [
  {
    id: 1,
    title: 'Q1 回归测试报告',
    content: templates.standard['zh-CN'],
    updatedAt: '2026-04-01 10:00:00',
  },
];

const revisions: Record<number, Revision[]> = {
  1: [
    {
      id: 1,
      author: 'Alice',
      timestamp: '2026-04-01 10:00:00',
      comment: '初始版本',
      content: templates.standard['zh-CN'],
    },
    {
      id: 2,
      author: 'Bob',
      timestamp: '2026-04-01 11:30:00',
      comment: '添加测试结果章节',
      content: templates.standard['zh-CN'].replace(
        '在此输入测试结果...',
        '通过率 92%，共执行 120 个用例。',
      ),
    },
  ],
};

let nextReportId = 2;
let nextRevisionId = 3;

const getLocale = (query: Record<string, string>) => query.locale || 'zh-CN';

export default [
  {
    url: '/api/reports/templates',
    method: 'get',
    response: ({ query }) => {
      const locale = getLocale(query as Record<string, string>);
      return {
        code: 0,
        data: [
          { id: 'standard', name: 'standard', content: templates.standard[locale as keyof typeof templates.standard] || templates.standard['zh-CN'] },
          { id: 'detailed', name: 'detailed', content: templates.detailed[locale as keyof typeof templates.detailed] || templates.detailed['zh-CN'] },
          { id: 'summary', name: 'summary', content: templates.summary[locale as keyof typeof templates.summary] || templates.summary['zh-CN'] },
        ],
        message: 'ok',
      };
    },
  },
  {
    url: '/api/reports/chart-data',
    method: 'get',
    response: ({ query }) => {
      const type = (query.type as string) || 'line';
      return {
        code: 0,
        data: chartData[type as keyof typeof chartData] || chartData.line,
        message: 'ok',
      };
    },
  },
  {
    url: '/api/reports',
    method: 'get',
    response: () => ({
      code: 0,
      data: reports.map(({ id, title, updatedAt }) => ({ id, title, updatedAt })),
      message: 'ok',
    }),
  },
  {
    url: '/api/reports/:id',
    method: 'get',
    response: ({ query }) => {
      const id = Number(query.id);
      const report = reports.find((r) => r.id === id);
      if (!report) return { code: 1, message: '报告不存在' };
      return { code: 0, data: report, message: 'ok' };
    },
  },
  {
    url: '/api/reports',
    method: 'post',
    response: ({ body }) => {
      const report: Report = {
        id: nextReportId++,
        title: body.title || '未命名报告',
        content: body.content || '',
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      };
      reports.push(report);
      revisions[report.id] = [
        {
          id: nextRevisionId++,
          author: body.author || 'Admin',
          timestamp: report.updatedAt,
          comment: body.comment || '创建报告',
          content: report.content,
        },
      ];
      return { code: 0, data: report, message: '创建成功' };
    },
  },
  {
    url: '/api/reports/:id',
    method: 'put',
    response: ({ query, body }) => {
      const id = Number(query.id);
      const index = reports.findIndex((r) => r.id === id);
      if (index === -1) return { code: 1, message: '报告不存在' };

      const updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
      reports[index] = {
        ...reports[index],
        title: body.title ?? reports[index].title,
        content: body.content ?? reports[index].content,
        updatedAt,
      };

      if (body.comment) {
        if (!revisions[id]) revisions[id] = [];
        revisions[id].unshift({
          id: nextRevisionId++,
          author: body.author || 'Admin',
          timestamp: updatedAt,
          comment: body.comment,
          content: reports[index].content,
        });
      }

      return { code: 0, data: reports[index], message: '保存成功' };
    },
  },
  {
    url: '/api/reports/:id/revisions',
    method: 'get',
    response: ({ query }) => {
      const id = Number(query.id);
      return {
        code: 0,
        data: revisions[id] || [],
        message: 'ok',
      };
    },
  },
  {
    url: '/api/reports/:id/revisions',
    method: 'post',
    response: ({ query, body }) => {
      const id = Number(query.id);
      const report = reports.find((r) => r.id === id);
      if (!report) return { code: 1, message: '报告不存在' };

      const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
      const revision: Revision = {
        id: nextRevisionId++,
        author: body.author || 'Admin',
        timestamp,
        comment: body.comment || '',
        content: report.content,
      };

      if (!revisions[id]) revisions[id] = [];
      revisions[id].unshift(revision);

      return { code: 0, data: revision, message: '批注已添加' };
    },
  },
  {
    url: '/api/reports/:id/revisions/:revisionId/restore',
    method: 'post',
    response: ({ query }) => {
      const id = Number(query.id);
      const revisionId = Number(query.revisionId);
      const reportIndex = reports.findIndex((r) => r.id === id);
      const revision = revisions[id]?.find((r) => r.id === revisionId);

      if (reportIndex === -1 || !revision) {
        return { code: 1, message: '修订记录不存在' };
      }

      const updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
      reports[reportIndex] = {
        ...reports[reportIndex],
        content: revision.content,
        updatedAt,
      };

      revisions[id].unshift({
        id: nextRevisionId++,
        author: 'Admin',
        timestamp: updatedAt,
        comment: `恢复至版本 #${revisionId}`,
        content: revision.content,
      });

      return { code: 0, data: reports[reportIndex], message: '已恢复' };
    },
  },
] as MockMethod[];
