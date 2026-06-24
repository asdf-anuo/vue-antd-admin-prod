import { MockMethod } from 'vite-plugin-mock';

const materials = [
  {
    id: 'M001',
    name: '电阻 1K',
    category: 'resistor',
    supplier: '供应商A',
    price: 2.5,
    stock: 5000,
    tolerance: '±5%',
    power: '0.25W',
    temperature: '-40~125°C',
  },
  {
    id: 'M002',
    name: '电容 10uF',
    category: 'capacitor',
    supplier: '供应商B',
    price: 6.2,
    stock: 800,
    voltage: '50V',
    type: '电解电容',
    temperature: '-40~105°C',
  },
  {
    id: 'M003',
    name: '电感 10uH',
    category: 'inductor',
    supplier: '供应商C',
    price: 8.8,
    stock: 1200,
    current: '2A',
    dcr: '0.1Ω',
    temperature: '-40~125°C',
  },
  {
    id: 'M004',
    name: '电阻 2.2K',
    category: 'resistor',
    supplier: '供应商A',
    price: 2.8,
    stock: 0,
    tolerance: '±1%',
    power: '0.125W',
    temperature: '-20~85°C',
  },
  {
    id: 'M005',
    name: '电容 1uF',
    category: 'capacitor',
    supplier: '供应商D',
    price: 3.5,
    stock: 3200,
    voltage: '25V',
    type: '贴片电容',
    temperature: '-40~125°C',
  },
];

export default [
  {
    url: '/api/materials',
    method: 'get',
    response: () => ({
      code: 0,
      data: materials,
      message: 'ok',
    }),
  },
] as MockMethod[];

