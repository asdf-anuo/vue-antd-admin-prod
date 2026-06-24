# API 接口文档

本文档详细说明了项目中使用的 Mock 接口定义。所有接口均以 `/api` 为前缀。

## 1. 用户管理接口

### 1.1 获取用户列表
*   **URL**: `/api/users`
*   **Method**: `GET`
*   **Query 参数**:
    *   `username` (string, 可选): 用户名模糊搜索
    *   `role` (string, 可选): 角色筛选 (`admin` | `user`)
*   **响应结构**:
    ```json
    {
      "code": 0,
      "data": [
        { "id": 1, "username": "admin", "email": "admin@example.com", "role": "admin" }
      ],
      "message": "ok"
    }
    ```

### 1.2 添加用户
*   **URL**: `/api/users`
*   **Method**: `POST`
*   **Body 参数**: `{ "username": string, "email": string, "role": string }`
*   **响应结构**: `{ "code": 0, "data": { ... }, "message": "添加成功" }`

### 1.3 更新用户
*   **URL**: `/api/users/:id`
*   **Method**: `PUT`
*   **Body 参数**: `{ "username": string, "email": string, "role": string }`
*   **响应结构**: `{ "code": 0, "message": "更新成功" }`

### 1.4 删除用户
*   **URL**: `/api/users/:id`
*   **Method**: `DELETE`
*   **响应结构**: `{ "code": 0, "message": "删除成功" }`

## 2. 角色管理接口

### 2.1 获取角色列表
*   **URL**: `/api/roles`
*   **Method**: `GET`
*   **Query 参数**: `name` (模糊搜索), `code` (模糊搜索)
*   **响应结构**: `{ "code": 0, "data": [ ... ], "message": "ok" }`

### 2.2 添加/更新/删除角色
*   逻辑与用户管理接口类似，URL 为 `/api/roles` 或 `/api/roles/:id`。

## 3. 日志管理接口

### 3.1 获取日志列表
*   **URL**: `/api/logs`
*   **Method**: `GET`
*   **Query 参数**:
    *   `name` (string, 可选): 日志名称模糊搜索
    *   `startDate` (string, 可选): 开始日期 (`YYYY-MM-DD HH:mm:ss`)
    *   `endDate` (string, 可选): 结束日期 (`YYYY-MM-DD HH:mm:ss`)
*   **响应结构**: `{ "code": 0, "data": [ ... ], "message": "ok" }`

## 4. 响应状态码说明

| 状态码 | 说明 |
| :--- | :--- |
| 0 | 请求成功 |
| 1 | 请求失败或业务逻辑错误 |
| 401 | 未授权（需登录） |
| 404 | 资源不存在 |
