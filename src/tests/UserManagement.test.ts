import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import UserManagement from '../views/UserManagement.vue';
import { createI18n } from 'vue-i18n';
import Antd from 'ant-design-vue';
import zhCN from '../i18n/locales/zh-CN.json';

const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  messages: {
    'zh-CN': zhCN
  }
});

// Mock fetch
(globalThis as any).fetch = vi.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({ code: 0, data: [] }),
  })
) as any;

describe('UserManagement.vue', () => {
  it('renders user management title', () => {
    const wrapper = mount(UserManagement, {
      global: {
        plugins: [i18n, Antd]
      }
    });
    expect(wrapper.text()).toContain('用户管理');
  });

  it('toggles role correctly', async () => {
    const wrapper = mount(UserManagement, {
      global: {
        plugins: [i18n, Antd]
      }
    });
    expect(wrapper.text()).toContain('管理员');
    const buttons = wrapper.findAll('button');
    const toggleButton = buttons.find(b => b.text().includes('切换角色'));
    if (toggleButton) {
      await toggleButton.trigger('click');
      expect(wrapper.text()).toContain('普通用户');
    }
  });
});
