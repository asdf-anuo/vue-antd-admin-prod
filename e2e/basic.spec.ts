import { test, expect } from '@playwright/test';

test('homepage has title and links', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/vue-antd-project/);
  
  const userMgmtBtn = page.getByRole('button', { name: /进入用户管理/ });
  await expect(userMgmtBtn).toBeVisible();
  
  const roleMgmtBtn = page.getByRole('button', { name: /进入角色管理/ });
  await expect(roleMgmtBtn).toBeVisible();
});

test('navigate to user management and check title', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /进入用户管理/ }).click();
  await expect(page.locator('.logo')).toContainText(/用户管理/);
});

test('navigate to role management and check title', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /进入角色管理/ }).click();
  await expect(page.locator('.logo')).toContainText(/角色管理/);
});
