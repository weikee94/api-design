# API 的商业考量

## API 在现代商业战略中的角色
- 现有资产变现：例如 IBM 出售 Watson 的访问权做数据分析
- 连接业务领域：例如 Google Suite 包含面向不同领域的产品，如 Gmail 和 Google Drive
- 自助服务
- 创新：例如 Uber 用 Google Maps API 做出网约车应用
- 自动化

## API 变现模式
```mermaid
flowchart LR
    M[变现模式] --> F[免费]
    M --> DP[开发者付费]
    M --> DG[开发者获得收入]
    DP --> S[订阅]
    DP --> P[按量付费]
    DP --> T[交易手续费]
    DG --> A[广告]
    DG --> AF[联盟分成]
```

## 性能度量
- 用指标来驱动业务决策的工具：SLI、SLO、SLA

### SLIs(service level indicators，服务水平指标)

| 指标 | 定义 |
| ---- | ---- |
| 请求延迟 | 从发出请求到返回响应要多久 |
| 错误率 | 失败请求数除以请求总数 |
| 系统吞吐量 | 系统在给定时间内能处理的工作量 |
| 可用性 | 服务可用时间所占的比例 |
| 持久性(durability) | 数据长期保留下来的可能性 |

### SLOs(service level objectives，服务水平目标)
好的 SLO 要写明怎么测量、在什么条件下有效。看几个例子：

- 95% 的 API 调用响应时间 < 500 ms
- API 可用性 ≈ 98%


### SLAs(service level agreements，服务水平协议)
- 定义衡量服务的指标和方法，如 uptime、响应时间、错误等
- 规定服务达不到约定目标时的后果
