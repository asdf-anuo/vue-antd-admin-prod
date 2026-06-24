# 项目部署文档

本文档提供了 **Vue 3 + Ant Design Vue** 项目的部署指南。

## 1. 环境要求

*   **Node.js**: v20.x 或更高版本
*   **包管理器**: pnpm (推荐), npm 或 yarn
*   **Web 服务器**: Nginx, Apache 或 Caddy

## 2. 构建流程

在部署之前，需要将源代码编译为静态资源文件：

```bash
# 1. 安装依赖
pnpm install

# 2. 运行单元测试 (可选)
pnpm vitest run

# 3. 执行生产环境构建
pnpm build
```

构建完成后，生成的静态文件将存放在项目根目录下的 `dist/` 目录中。

## 3. Nginx 配置建议

由于项目使用了 `vue-router` 的 `history` 模式，Nginx 需要配置 `try_files` 以确保刷新页面时不会出现 404 错误。

```nginx
server {
    listen       80;
    server_name  your-domain.com;

    location / {
        root   /path/to/your/project/dist;
        index  index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # 如果有后端 API 代理需求
    location /api {
        proxy_pass http://your-backend-api-server;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 开启 Gzip 压缩以提升加载速度
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

## 4. 常见问题

*   **权限问题**: 确保 Nginx 运行用户对 `dist/` 目录有读取权限。
*   **静态资源 404**: 检查 `vite.config.ts` 中的 `base` 配置是否与部署路径匹配。
*   **Mock 数据**: 生产环境构建默认不包含 Mock 插件。如果需要在演示环境使用 Mock，请在 `vite.config.ts` 中调整 `viteMockServe` 的 `prodEnabled` 配置。
