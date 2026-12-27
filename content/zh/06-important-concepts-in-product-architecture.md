# 产品架构的重要概念

- API 版本管理
- 演进策略
- rate limiting(限流)
- 按客户端自适应的响应

## 版本管理原则

一个版本应该：

- 保持**向后兼容**
- **低频**更新
- **不破坏客户端应用**

## 什么时候需要版本管理？

出现以下情况时需要新版本：

- 输出结构改变——例如从字符串变成 JSON
- 实体改名——`userId` 变成 `userCredentials`
- API 被拆成微服务

## 版本管理方式

常用的有三种，区别在于版本号放在哪里：

| 方式 | 版本放在哪 |
| ---- | ---------- |
| URL 版本 | 路径里——`/v1`、`/v2` |
| HTTP header 版本 | 通过 HTTP 的 `Accept` header 协商 |
| 主机名版本 | 每个版本有自己的 hostname |

## API 设计的演进

三种方式：

- Twitter 从客户端不断轮询 Twitter API 拿新推文，改为使用持久连接、让开发者订阅关键词的 streaming API
- 提供过滤结果的选项，如日期、排序，以及只返回指定字段的选项(Slack RTM API)
- 支持批量 endpoint——例如 Slack 可以一次调用邀请多个用户

## Rate limiting

rate limiting 对客户端单位时间内能消耗的请求数或数据量设上限。rate limiter 不是直接断开客户端，而是丢弃超额请求来限流。它被视为抵御 bot 和 DoS 攻击的一层安全措施。

四种策略：

| 策略 | 做什么 |
| ---- | ------ |
| 消费配额(Consumption quota) | 规定客户端在时间窗口内最多能调用多少次 API |
| 突发拦截(Spike arrest) | 检测并阻挡意外的流量激增 |
| 用量节流(Usage throttling) | 放慢某个用户的过量调用 |
| 流量优先级(Traffic prioritization) | 给不同等级不同配额——例如付费用户和免费用户 |

### rate limiter 怎么工作

请求进来时，rate limiter 查出客户端信息，和上限比对，然后计数加一。

### rate limiter 放在哪

| 位置 | 结果 |
| ---- | ---- |
| 客户端 | 容易被攻破 |
| 服务端 | 同一台服务器既处理 API 逻辑又做限流 |
| 中间件 | 与前端、后端隔离，限流逻辑保持解耦 |

### rate limiting 的特征

- 返回**合适的 HTTP 状态码**——请求被限流时返回 `429`，并带上 `Retry-After` header
- 发送**自定义响应 header**——`X-RateLimit-Limit`、`X-RateLimit-Reset`
- 提供**限流状态 API**——让客户端能查询某个 API 的限额状态

### rate limiting 最佳实践

- 在**不同算法**中选择——token bucket、leaky bucket、fixed window、sliding window
- **阈值选择**——〔原文未说明: 按什么标准选阈值〕
- **exponential backoff(指数退避)**——逐步拉长两次重试之间的等待时间

## 服务端灵活性

- **intermediate adaptation code (IAC)**——下面用 Netflix 的例子说明
- **expanded fields(扩展字段)**——`/finder/location` 只返回位置详情，而 `/finder/location?expand=images` 还会返回详情里的图片
- **GraphQL**——一次请求、一个往返取回多样的 〔原文未说明: 多样的什么〕

### Netflix 例子分步看

**① 设备打开 Netflix 首页，向 OSFA API 触发多个请求。**

```mermaid
flowchart LR
    D[设备]
    OSFA[OSFA API]
    D -->|多个请求| OSFA

    classDef new fill:#FFF6E8,stroke:#B07B2E,stroke-width:2px
    class D,OSFA new
```

**② OSFA API 从各个服务取数据、格式化，返回一份统一的响应——所有设备拿到相同的结构。**

```mermaid
flowchart LR
    D[设备]
    OSFA[OSFA API]
    SVC[各种服务]
    D -->|多个请求| OSFA
    OSFA --> SVC
    SVC --> OSFA
    OSFA -->|统一响应| D

    classDef new fill:#FFF6E8,stroke:#B07B2E,stroke-width:2px
    class SVC new
```

**③ 用了 IAC 后，客户端适配中间件接收发到设备专属 URL 的一次调用，判断客户端类型，展开成对 Java API 的多个内部调用，聚合响应，按设备属性裁剪输出后返回。**

```mermaid
flowchart LR
    D[设备]
    OSFA[OSFA API]
    SVC[各种服务]
    IAC[客户端适配中间件]
    JAVA[Java API]

    D -->|多个请求| OSFA
    OSFA --> SVC
    SVC --> OSFA
    OSFA -->|统一响应| D

    D -->|一次调用，设备专属 URL| IAC
    IAC -->|多个内部调用| JAVA
    JAVA -->|聚合结果| IAC
    IAC -->|按设备属性裁剪| D

    classDef new fill:#FFF6E8,stroke:#B07B2E,stroke-width:2px
    class IAC,JAVA new
```
