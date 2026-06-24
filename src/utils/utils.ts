/**
 * 时间格式化函数
 * @param date - 日期对象或时间戳
 * @param formatStr - 格式字符串，如 'YYYY-MM-DD HH:mm:ss'
 * @returns 格式化后的时间字符串
 */
export function formatTime(date: Date | number, formatStr: string = 'YYYY-MM-DD HH:mm:ss'): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const seconds = d.getSeconds().toString().padStart(2, '0');

  return formatStr
    .replace(/YYYY/g, year.toString())
    .replace(/MM/g, month)
    .replace(/DD/g, day)
    .replace(/HH/g, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/g, seconds);
}

/**
 * 手机号码规范验证
 * @param phoneNumber - 手机号码字符串
 * @returns 是否为有效的手机号码
 */
export function isValidPhoneNumber(phoneNumber: string): boolean {
  // 简单的中国大陆手机号码正则验证
  const regex = /^1[3-9]\d{9}$/;
  return regex.test(phoneNumber);
}

/**
 * 身份证号码规范验证 (中国大陆18位身份证)
 * @param idCardNumber - 身份证号码字符串
 * @returns 是否为有效的身份证号码
 */
export function isValidIDCardNumber(idCardNumber: string): boolean {
  const regex = /^[1-9]\d{5}(18|19|([23]\d))\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
  if (!regex.test(idCardNumber)) {
    return false;
  }

  // 校验码验证
  const factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const parity = [1, 0, 'X', 9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += parseInt(idCardNumber[i], 10) * factor[i];
  }
  const lastChar = idCardNumber[17].toUpperCase();
  return parity[sum % 11].toString() === lastChar;
}

/**
 * 网址输入校验
 * @param url - 网址字符串
 * @returns 是否为有效的网址
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
}
