# 产品架构 III

两种渲染方式：**服务端渲染(SSR)**和**客户端渲染(CSR)**。

## 服务端渲染

SSR 在服务器上生成完整的 HTML 文档，再发给客户端。

```mermaid
sequenceDiagram
    autonumber
    participant B as 浏览器
    participant S as 服务器
    B->>S: 首次页面请求
    Note over S: 生成完整的<br/>HTML 文档
    S-->>B: 已填好内容的 HTML 文档
    Note over B: 没有白屏
    B->>S: 刷新
    Note over S: 文档重新生成
    S-->>B: 已填好内容的 HTML 文档
```

**优点**——加载快，用户看不到白屏，因为服务器发给浏览器的 HTML 文档已经填好内容。

**缺点**——网页刷新时，为渲染组件要重新生成文档，再次发给客户端。

**什么时候用**——首屏加载速度很关键，且 SEO 重要时。

这一节浓缩成一张图——请求走的路径、换来了什么、每次刷新付出什么：

![SSR——一次页面请求走的路径](../assets/images/023.svg "SSR——一次页面请求走的路径")

## 客户端渲染

CSR 在浏览器里生成网页。服务器发一个空的 HTML 外壳和 JavaScript 代码，浏览器执行脚本把页面构建出来。

![CSR——浏览器怎么构建页面](../assets/images/024.svg "CSR——浏览器怎么构建页面")

React、Vue 等框架负责在客户端生成内容，因此可以只重渲特定的 DOM 元素，不用整页刷新。

![静态加载 vs 动态加载](../assets/images/025.svg "静态加载 vs 动态加载")

**什么时候用**——内容更新频繁、页面有需要快速重渲的动态内容、且 SEO 不是优先项时。

**混合方案**——如今更倾向混合方案，用 SPF(structured page fragments)对页面内容做静态和动态加载。

## 加快网页加载

### 网页加载过程

网页加载过程从 DNS 解析一直到渲染：

1. 浏览器向 web 服务器发 HTTP 请求
2. 服务器构造 HTML 文件并返回
3. 浏览器解析 HTML 内容——遇到 `<script>` 或 `<link>` 标签时暂停解析，先执行那段 JavaScript 或 CSS 代码
4. 解析过程生成 DOM 树
5. 浏览器把 DOM 树转成 layout 树，渲染成网页

![网页加载过程，从 DNS 到渲染](../assets/images/036.svg "网页加载过程，从 DNS 到渲染")

### 页面加载时间的低效之处

- **无用内容**——首次加载用不到的 CSS 仍然会被解析
- **往返开销**——每个 URL 都要花一次 DNS 解析、一次 TCP 建连握手、一次请求–响应往返(RTT)

浏览器还会把 CSS 解析成 **CSSOM**(CSS Object Model)，相当于样式版的 DOM。JavaScript 通过它读写样式，浏览器在 layout 之前把它和 DOM 合并——所以无用的 CSS 照样耗时间。

![CSS 变成 CSSOM，CSSOM 与 DOM 合流](../assets/images/037.svg "CSS 变成 CSSOM，CSSOM 与 DOM 合流")

### 用 Shandian 缩短 PLT(页面加载时间)

Shandian 用一台代理服务器把页面拆成两个状态，post load 状态稍后在后台迁移到页面上。

- **load time state**——分离出首次加载需要的对象。代理服务器把这个状态序列化成 JSON 发给客户端，客户端用改造过的 JSON lexer 代替 HTML parser。
- **post load state**——包含首次加载之后才需要的对象，包括剩下的 JavaScript 和未修改的 CDN 数据。

![Shandian——一个页面拆成两个状态，在两个时刻送达](../assets/images/038.svg "Shandian——一个页面拆成两个状态，在两个时刻送达")

### 其他 PLT 优化手段

- JavaScript 和 CSS 压缩(minification)
- 图片尺寸压缩

## Resource hints 与 debouncing

### Resource hints

- **prefetch**——加载之后可能用到的数据，放在浏览器缓存里
- **preload**——因为某个资源很关键而强制浏览器下载它，但用过头会打乱浏览器自己的优先级和调度
- **preconnect**——提前与某个域名建立连接，例如第三方 API 或 Google Fonts

![Prefetch——请求挪到点击之前](../assets/images/039.svg "Prefetch——请求挪到点击之前")

### Debouncing(防抖)

debouncing 是等事件停止触发满一段时间后才处理。每来一次新事件就重置计时器，所以一连串事件只让处理函数跑一次。适合滚动、按键、鼠标移动这类高频事件——和 JavaScript 里的 `debounce()` 函数是一个思路。

## Circuit breaker(熔断器)模式

circuit breaker 挡在服务前面，当服务持续失败时停止向它发请求，避免一个慢服务或坏服务把其他服务一起拖垮。经验法则：快速失败，尽快恢复。

### 三种状态

| 状态 | 请求怎么处理 | 何时切换 |
| ---- | ------------ | -------- |
| Closed(关闭) | 全部放行；统计失败次数 | 失败超过阈值 → **open** |
| Open(打开) | 全部立即拒绝，不调用服务，让它有时间恢复 | 超时时间到 → **half-open** |
| Half-open(半开) | 放行少量请求做试探 | 全部成功 → **closed** · 任何一个失败 → **open**，重新计时 |

![Circuit breaker——三种状态](../assets/images/040.svg "Circuit breaker——三种状态")

- 服务没在时限内响应，这个请求记为**失败**；breaker 自己拒绝的请求不算
- **例子**——时限 300 ms，如果某服务 50% 的请求超过这个时间，breaker 打开；超时后，half-open 放一部分请求过去(比如每秒 100 个里的 25 个)试探

### 为什么能防止级联故障

- 没有 breaker 时，慢服务的调用方一直干等、占着进程，直到没有资源留给其他服务，故障扩散
- 有 breaker 时，调用方立即收到失败而不是干等，可以改道或稍后重试，故障被限制在一个服务内

### Circuit breaker vs rate limiter

- **rate limiter** 限制客户端能发多少流量，不管服务健不健康(见笔记 06)
- **circuit breaker** 根据服务的健康状况反应：切断流量是因为服务在失败，不是因为客户端发得太多
