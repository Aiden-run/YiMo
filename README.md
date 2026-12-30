<h1 align="center">YiMo</h1>

<p align="center">本地 Mock 服务 · 即建即用 · 零外部依赖</p>

<p align="center">
  <img src="https://img.shields.io/badge/Spring%20Boot-3.4.4-green?logo=springboot" alt="Spring Boot">
  <img src="https://img.shields.io/badge/JDK-21+-orange?logo=openjdk" alt="JDK">
  <img src="https://img.shields.io/badge/Vue-2-brightgreen?logo=vuedotjs" alt="Vue">
  <img src="https://img.shields.io/badge/H2-2.3.232-blue?logo=h2database" alt="H2">
  <img src="https://img.shields.io/badge/License-Apache--2.0-yellow" alt="License">
</p>

> 基于 Spring Boot 3 + Vue 2 的本地 Mock 服务。内嵌 H2 文件数据库，clone 即用，
> 适合前后端分离开发、接口联调、自动化测试与演示原型。

## 📖 YiMo 是什么

YiMo 是一个**运行在本地（或任意服务器）的 Mock 服务**。

当后端接口还没开发完成，前端又需要对接联调时 —— YiMo 让你打开一个 Web 管理界面，
配置好接口路径和返回内容，前端就像请求真实后端一样拿到响应。

### 🎯 典型场景

|       场景        | 说明                                     |
|:---------------:|:---------------------------------------|
| 🏗️ **前后端并行开发** | 后端还在写接口，前端先配好 Mock 数据即可开工，不再互相阻塞       |
|  🔧 **接口联调调试**  | 后端接口不稳或依赖第三方时，用 Mock 临时替代，保证联调进度       |
|  🧪 **自动化测试**   | 为测试用例提供稳定的 Mock 响应，不受真实环境波动影响          |
|  🎨 **演示与原型**   | 产品演示或原型验证时，无需真实后端即可展示完整交互效果            |

### ⚡ 工作方式

```
启动 YiMo → Web 界面配置接口 → 请求 /api/** → 返回 Mock 数据
```

1. 启动 YiMo，打开 `http://localhost:9091/index.html` 进入管理界面
2. 创建分组（可配置分组级基础路径），在分组下添加接口（路径、方法、响应内容）
3. 请求 `http://localhost:9091/api/{分组基础路径}{接口路径}`，即可拿到 Mock 响应
4. 可开启模板函数动态生成数据、设置延迟模拟弱网、切换 SSE 流式响应

---

## ✨ 主要特性

|        特性         | 说明                                                            |
|:-----------------:|:--------------------------------------------------------------|
| 🚀 **动态 Mock 响应** | JSON 直返 / SSE 流式（按行延迟推送），可配置 HTTP 状态码与响应延迟                    |
| 🗂️ **分组管理**      | 按业务模块分组，支持分组级 `API_BASE_URL`，与接口路径拼接成完整 Mock 路径               |
| 📨 **模板变量**       | 内置 `${date}` `${uuid}` `${objectId}` `${snowflake}` `${randomInt}`，响应内容动态渲染 |
| 🖥️ **双模式界面**     | 「API 管理」+「MoYi 调试」双模式：一个界面完成配置与请求调试                          |
| 🌗 **深浅主题**       | 浅色 / 深色主题一键切换，偏好本地记忆；毛玻璃拟物 UI + 本地 Remix Icon 图标              |
| 📊 **调用日志与看板**    | 记录每次调用的 IP、耗时、状态码、请求体摘要等，附今日调用统计与接口排行                         |
| 🛡️ **零依赖部署**     | 内嵌 H2 文件数据库（`~/.YiMo/data/YiMo`），前端依赖全部本地化，离线可用                |
| 📚 **接口文档**       | 集成 Knife4j (OpenAPI3)，启动后即可访问 `/doc.html`                       |

---

## 🛠️ 技术栈

| 层级   | 技术                   |      版本       |
|:-----|:---------------------|:-------------:|
| 后端框架 | Spring Boot          |     3.4.4     |
| 持久层  | MyBatis + PageHelper | 3.0.3 / 2.1.0 |
| 数据库  | H2（文件模式）             |    2.3.232    |
| 接口文档 | Knife4j（OpenAPI3）    |     4.4.0     |
| 前端   | Vue 2 + 自研组件层 + highlight.js + Remix Icon |       —       |
| 工具库  | Hutool / Lombok      |  5.8.39 / —   |
| JDK  | OpenJDK              |      21+      |

> 服务端已开启 **虚拟线程**（`spring.threads.virtual.enabled=true`），
> JSON 响应的 `delay` 延迟基于 `Thread.sleep` 实现，不会阻塞 Tomcat 线程；
> SSE 流式响应由 Reactor `Flux` 非阻塞逐行推送。

---

## 🚀 快速启动

> **环境要求**：JDK 21+、Maven 3.6+

```bash
git clone git@github.com:Aiden-run/YiMo.git
cd YiMo
mvn spring-boot:run
```

启动后访问：

|    入口    | 地址                               |
|:--------:|:---------------------------------|
| 🖥️ 管理界面 | http://localhost:9091/index.html |
| 📚 接口文档  | http://localhost:9091/doc.html   |

---

## 🖥️ 界面功能

### API 管理模式

- 分组列表：新建 / 编辑 / 删除分组（删除分组会级联清理其下接口），支持分组级基础 URL
- 接口列表：分页展示，支持按分组 / 名称 / 方法 / 状态筛选
- 接口配置：名称、所属分组、请求方法、路径、状态码、延迟、响应内容、描述、模板变量开关、流式返回开关、启用状态
- 响应编辑器：JSON 格式化、语法高亮，与输入光标严格对齐
- 在线调试：在弹窗中直接发起 Mock 请求并查看响应，支持取消请求

### MoYi 调试模式

点击左上角 Logo 切换到「MoYi 调试」：

- 完整的请求调试器：GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS
- Params / Headers / Body / Cookies 四个编辑分区
- 请求体 JSON 格式化与高亮，流式响应自动滚动展示
- 常用请求收藏：保存在浏览器 localStorage，一键回填
- 复制 URL、清空响应、请求中取消

### 调用日志与数据看板

- 每次 Mock 调用都会记录：IP、分组、接口、方法、状态码、耗时、请求体摘要、UA、Referer、异常信息
- 支持按 IP / 方法筛选日志，查看单条调用详情
- 数据看板：分组 / 接口总数、今日调用次数、分组调用统计、方法分布、接口调用排行 Top 10
- 日志先在内存缓存累积（每 100 条批量落库），每小时自动清理非当日的过期日志

---

## ⚙️ 核心原理

### Mock 请求匹配流程

```
HTTP 请求 /api/**
    │
    ▼
ApiController.filterHttpRequest()
    │
    ├── 1️⃣  提取 URL + Method → 按 concat(分组基础URL, 接口路径) + 方法 + enabled 精确匹配
    │         └── 无匹配 → 404
    │
    ├── 2️⃣  模板渲染（若 is_template = 1）
    │         └── 替换 ${date} / ${uuid} / ${objectId} / ${snowflake} / ${randomInt}
    │
    └── 3️⃣  ResponseStrategyFactory 按 Content-Type 分发
              ├── JsonResponseStrategy   → 设置状态码，sleep(delay) 后返回整体内容
              └── StreamResponseStrategy → 按换行切分，每行延迟 delay 毫秒逐条推送（Flux）
```

> `API_CONFIG` 表以 `(API_METHOD, API_URL, API_GROUP_ID)` 为唯一约束，
> 同一分组下同一方法 + 路径只能存在一条配置。

### 调用日志记录

- 在请求线程内采集请求体（仅文本类、≤ 4KB，采样上限 2KB）与耗时
- 其余字段交给独立的 `apiRecordThreadPool` 异步采集，不影响响应性能
- 内存缓存与数据库在统一锁下读写，满 100 条批量落库
- `ApiLogCleanTask` 每小时执行，物理删除非当日日志

---

## 📡 管理接口

### 分组管理 `/admin/group`

|    方法    | 路径                       | 说明       |
|:--------:|:-------------------------|:---------|
|  `GET`   | `/admin/group/list`      | 分页查询分组列表 |
|  `POST`  | `/admin/group`           | 创建分组     |
|  `PUT`   | `/admin/group`           | 更新分组     |
| `DELETE` | `/admin/group/{groupId}` | 删除分组     |

### 配置管理 `/admin/config`

|    方法    | 路径                                | 说明                       |
|:--------:|:----------------------------------|:-------------------------|
|  `GET`   | `/admin/config/list`              | 分页查询配置（支持分组/名称/方法/状态筛选）   |
|  `GET`   | `/admin/config/methods`           | 已配置的全部请求方法（去重，供筛选用）      |
|  `POST`  | `/admin/config`                   | 创建 API 配置                |
|  `PUT`   | `/admin/config`                   | 更新 API 配置                |
| `DELETE` | `/admin/config/{configId}`        | 删除配置                     |
|  `PUT`   | `/admin/config/{configId}/toggle` | 启用 / 禁用切换                |
|  `GET`   | `/admin/config/template/list`     | 查询可用模板变量列表               |

### 调用日志 `/api-details`

|   方法   | 路径                   | 说明           |
|:------:|:---------------------|:-------------|
| `GET`  | `/api-details/log`   | 调用日志列表       |
| `GET`  | `/api-details/stats` | 今日调用统计 + 看板  |

---

## 📁 项目结构

```
src/main/java/top/paidaxin/
├── YiMoApplication.java               # 启动类
├── common/
│   ├── config/
│   │   ├── H2Config/                  # H2 数据库启动（dev TCP 模式）与版本迁移
│   │   ├── ApiRecordThreadPoolConfig  # 日志异步采集线程池
│   │   └── exception/                 # 全局异常处理
│   ├── utils/                         # Jackson、Spring 工具类
│   └── vo/                            # 统一响应体、分页、日志与看板实体、模板枚举
├── controller/
│   ├── admin/                         # 管理接口（分组、配置 CRUD）
│   └── api/                           # Mock 请求统一入口 /api/** 与调用日志
├── dao/
│   ├── entity/                        # ApiConfig、ApiGroup、ApiGroupConfig 实体
│   └── *.java                         # MyBatis Mapper 接口
├── service/
│   ├── admin/                         # 分组、配置、H2 升级服务
│   └── client/
│       ├── strategy/                  # 响应策略（JSON / SSE Stream）
│       ├── YiMoApiService.java        # Mock 配置匹配
│       ├── YiMoResponseTemplate.java  # 模板变量引擎
│       └── ApiLogHelper.java          # 调用日志采集、缓存与看板聚合
└── task/ApiLogCleanTask.java          # 过期日志定时清理

src/main/resources/
├── mapper/*.xml                       # MyBatis SQL 映射
├── static/                            # 前端管理界面（Vue 2，全部离线资源）
│   ├── index.html                     # 单页应用（双模式界面）
│   ├── js/app.js                      # 业务逻辑
│   ├── js/yimo-ui.js                  # UI 组件层（Toast / Confirm / 表单 / 模态等）
│   └── lib/                           # vue.js / axios / highlight.js / remixicon
├── schema.sql                         # 建表脚本（启动自动执行）
├── application.yaml                   # 生产配置
└── application-dev.yaml               # 开发配置（H2 TCP 模式 + SQL 日志）
```

---

## 📋 配置说明

### 生产环境 `application.yaml`

```yaml
server:
  port: 9091                              # 服务端口
spring:
  datasource:
    url: jdbc:h2:file:~/.YiMo/data/YiMo   # H2 文件数据库路径
    username: sa
    password: YiMo
  threads:
    virtual:
      enabled: true                       # 虚拟线程，delay 不占用 Tomcat 线程
  mvc:
    async:
      request-timeout: 60000              # SSE 挂起超时（毫秒）
```

### 开发环境 `application-dev.yaml`

> 开发模式下 H2 以 TCP 模式运行（`jdbc:h2:tcp://localhost:9092/~/.YiMo/data/YiMo`），
> 便于通过 H2 Console 或 IDE 数据库工具直连调试，同时开启 DAO 层 SQL 日志。

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

---

## ❓ 常见问题

<details>
<summary><b>前端可以离线使用吗？</b></summary>

> ✅ 可以。Vue、axios、highlight.js、Remix Icon 等依赖均已下载至 `src/main/resources/static/lib/`，无需外网。

</details>

<details>
<summary><b>Mock 请求的路径如何确定？</b></summary>

> 统一以 `/api/` 为前缀。完整匹配路径 = `分组 API_BASE_URL` + `接口 API_URL`。
> 例如分组基础路径为空、接口路径为 `/user/login`，则请求 `http://localhost:9091/api/user/login`。

</details>

<details>
<summary><b>如何修改端口或数据库路径？</b></summary>

> 编辑 `src/main/resources/application.yaml`，修改 `server.port` 或 `spring.datasource.url`。

</details>

<details>
<summary><b>数据库文件存在哪里？</b></summary>

> 默认在 `~/.YiMo/data/YiMo`（用户主目录下），首次启动自动创建并执行 `schema.sql`。

</details>

<details>
<summary><b>部署到公网需要注意什么？</b></summary>

> 开放 9091 端口即可。管理界面与 Mock 服务同源，建议根据实际安全需求调整 H2 数据库密码，并考虑在反向代理层增加访问控制。

</details>

<details>
<summary><b>如何进行二次开发？</b></summary>

> 使用 dev 配置启动（`mvn spring-boot:run -Dspring-boot.run.profiles=dev`），
> H2 会以 TCP 模式运行在 9092 端口，方便直接查看数据；前端静态资源修改后同步刷新即可生效。

</details>

---

<p align="center">如有建议或问题，欢迎 Issue 或 PR！</p>
