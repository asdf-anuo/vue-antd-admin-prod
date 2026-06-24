import { ref } from 'vue';

export const themeColors = [
  { name: '拂晓蓝 (默认)', color: '#1677ff' },
  { name: '薄暮红', color: '#f5222d' },
  { name: '火山橘', color: '#fa541c' },
  { name: '日暮黄', color: '#faad14' },
  { name: '极光绿', color: '#52c41a' },
  { name: '明酱蓝', color: '#2f54eb' },
  { name: '酱紫', color: '#722ed1' },
];

const savedColor = localStorage.getItem('themeColor') || '#1677ff';
export const currentThemeColor = ref(savedColor);

export function setThemeColor(color: string) {
  currentThemeColor.value = color;
  localStorage.setItem('themeColor', color);
}
