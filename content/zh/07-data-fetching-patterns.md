# 数据获取模式

获取数据可以用 **short polling(短轮询)**、**long polling(长轮询)**和 **WebSocket**。

还有**事件驱动协议**：webhook、SSE、WebSub。

> 〔原文未说明〕 WebSocket、webhook、SSE、WebSub 在摘要里只列了名字，没有说明。下面只讲
> short polling 和 long polling。

## Short polling

客户端按固定间隔请求数据，服务器返回更新后的数据，或者返回空消息。

```mermaid
sequenceDiagram
    autonumber
    participant C as 客户端
    participant S as 服务器
    C->>S: 请求数据
    S-->>C: 更新后的数据
    Note over C: 等一个间隔
    C->>S: 请求数据
    S-->>C: 空消息
    Note over C: 等一个间隔
    C->>S: 请求数据
    S-->>C: 更新后的数据
```

### 延迟问题

服务器没有更新时，响应是空的。而且在客户端下一次定时请求到达之前，服务器没法推送更新——所以刚好在一次轮询之后到达的更新，要等完这个间隔剩下的时间。

```mermaid
sequenceDiagram
    autonumber
    participant C as 客户端
    participant S as 服务器
    C->>S: 请求数据
    S-->>C: 空消息
    Note over S: 服务器现在有更新了
    Note over C,S: 服务器无法推送——<br/>更新在这里干等
    C->>S: 下一次定时请求
    S-->>C: 更新后的数据
```

## Long polling

long polling 也叫 **hanging GET**：保持连接打开，直到服务器有新数据。

```mermaid
sequenceDiagram
    autonumber
    participant C as 客户端
    participant S as 服务器
    C->>S: 请求数据 (hanging GET)
    Note over C,S: 连接保持打开
    Note over S: 服务器有新数据
    S-->>C: 更新后的数据
```

### long polling 的问题

- 等待更新或等待超时的过程中有延迟
- 服务器要管理大量连接的未决状态，以及随之而来的超时细节
- 客户端需要多个并发连接，这样现有连接还在等响应或等超时时，仍能发送新信息
