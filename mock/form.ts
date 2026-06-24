import { MockMethod } from 'vite-plugin-mock';

interface FormField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'textarea';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

interface FormVersion {
  version: number;
  createdAt: string;
  fields: FormField[];
}

interface FormItem {
  id: string;
  name: string;
  fields: FormField[];
  attachments: { uid: string; name: string; url?: string }[];
  createdAt: string;
  updatedAt: string;
  versions: FormVersion[];
}

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

const forms: FormItem[] = [
  {
    id: '1',
    name: '用户信息表单',
    fields: [
      {
        key: 'username',
        label: '用户名',
        type: 'text',
        required: true,
        placeholder: '请输入用户名',
      },
      {
        key: 'email',
        label: '邮箱',
        type: 'text',
        required: true,
        placeholder: '请输入邮箱',
      },
    ],
    attachments: [{ uid: 'a-1', name: '字段说明.docx' }],
    createdAt: '2026-04-01 10:00:00',
    updatedAt: '2026-04-02 15:30:00',
    versions: [
      {
        version: 1,
        createdAt: '2026-04-01 10:00:00',
        fields: [
          { key: 'username', label: '用户名', type: 'text', required: true },
          { key: 'email', label: '邮箱', type: 'text', required: true },
        ],
      },
      {
        version: 2,
        createdAt: '2026-04-02 15:30:00',
        fields: [
          { key: 'username', label: '用户名', type: 'text', required: true },
          { key: 'email', label: '邮箱', type: 'text', required: true },
          { key: 'phone', label: '手机号', type: 'text', required: false },
        ],
      },
    ],
  },
];

export default [
  {
    url: '/api/forms',
    method: 'get',
    response: () => ({
      code: 0,
      data: forms.map(({ versions, ...rest }) => rest),
      message: 'ok',
    }),
  },
  {
    url: '/api/forms/:id/versions',
    method: 'get',
    response: ({ query }) => {
      const form = forms.find((f) => f.id === String(query.id));
      if (!form) return { code: 1, message: '表单不存在' };
      return { code: 0, data: form.versions, message: 'ok' };
    },
  },
  {
    url: '/api/forms',
    method: 'post',
    response: ({ body }) => {
      const timestamp = now();
      const newForm: FormItem = {
        id: String(Date.now()),
        name: body.name,
        fields: body.fields || [],
        attachments: body.attachments || [],
        createdAt: timestamp,
        updatedAt: timestamp,
        versions: [
          {
            version: 1,
            createdAt: timestamp,
            fields: body.fields || [],
          },
        ],
      };
      forms.unshift(newForm);
      const { versions, ...rest } = newForm;
      return { code: 0, data: rest, message: '创建成功' };
    },
  },
  {
    url: '/api/forms/:id',
    method: 'put',
    response: ({ query, body }) => {
      const id = String(query.id);
      const index = forms.findIndex((f) => f.id === id);
      if (index === -1) return { code: 1, message: '表单不存在' };

      const timestamp = now();
      const current = forms[index];
      const nextVersion = current.versions.length + 1;
      const fields = body.fields || current.fields;

      forms[index] = {
        ...current,
        name: body.name ?? current.name,
        fields,
        attachments: body.attachments ?? current.attachments,
        updatedAt: timestamp,
        versions: [
          ...current.versions,
          {
            version: nextVersion,
            createdAt: timestamp,
            fields,
          },
        ],
      };

      const { versions, ...rest } = forms[index];
      return { code: 0, data: rest, message: '更新成功' };
    },
  },
  {
    url: '/api/forms/:id',
    method: 'delete',
    response: ({ query }) => {
      const id = String(query.id);
      const index = forms.findIndex((f) => f.id === id);
      if (index === -1) return { code: 1, message: '表单不存在' };
      forms.splice(index, 1);
      return { code: 0, message: '删除成功' };
    },
  },
] as MockMethod[];

