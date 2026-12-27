# 网络 socket：通信的基础

- RESTful、GraphQL、gRPC 等常见 API 技术工作方式不同，但在最底层都用 socket 接口来做进程识别、连接建立和进程间通信。

## 什么是 socket？

- socket 是一个接口，在不同设备上通信的进程之间建立双向通道。应用层进程把 socket 当接口，借用传输层的服务建立通信。这个接口(IP 地址 + 端口)称为 socket 地址。

![socket 地址 = IP 地址 + 端口](../assets/images/033.svg "socket 地址 = IP 地址 + 端口")

- 1-1024 范围内的端口号是知名端口(well-known ports)，因为它们大多作为特定服务的标准端口。端口 80 和 443 用于 HTTP 和 HTTPS。传输层指定的传输协议(TCP 或 UDP)负责在这些进程间交换数据。

## 多个并发连接

- 一台机器上运行多个进程/服务，与通过网络相连的另一台机器上的不同进程通信

![一台服务器，四个服务，四个端口](../assets/images/034.svg "一台服务器，四个服务，四个端口")


## 网络 socket 的类别

### 流式 socket(Stream sockets)

- 用 TCP、SCTP 等传输协议在两个端点之间建立可靠的端到端连接，在进程间传数据。它还利用 TCP 这类协议的恢复机制，重传数据传播阶段丢失的数据。

- 建立在 TCP 上的 stream socket 可以处于不同状态，带不同 flag

| 类型 | 说明 |
| ---- | ---- |
| SYN | 同步 flag，SYN 前面的数字是正在发送的包的序列号 |
| ACK | 确认 flag，ACK 前面的数字是序列号，表示对端最后成功收到的字节 |
| FIN | 结束 flag，ACK 前面的数字是序列号，表示对端最后成功收到的字节 |

### 数据报 socket(Datagram sockets)

- 不在两个端点之间建立端到端通道来传数据。只管发，期望数据能到达接收端。

![数据报 socket：发出去，听天由命](../assets/images/035.svg "数据报 socket：发出去，听天由命")


## socket 在 API 开发中的角色

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 服务器
    Note over S: socket() → bind() → listen()
    Note over C: socket()
    C->>S: connect()
    Note over S: accept()
    Note over C,S: 连接建立，交给一个进程线程处理
    C->>S: send()
    Note over S: recv()
    S-->>C: send()
    Note over C: recv()
    C->>S: close()
    Note over S: close()，然后回到 listen() 等下一个请求
```

| 函数 | 说明 |
| ---- | ---- |
| socket | 为连接的一个端点创建文件描述符，代表 socket 地址族、socket 类型、传输协议等 |
| bind | 把一个 buffer 关联到 socket 描述符，并赋予唯一的本地名称 |
| listen | 切换为只接受新连接的模式，并关联一个连接队列跟踪待处理连接 |
| connect | 用 stream socket 时建立主动连接；用 datagram 或 raw socket 时指定对端 |
| accept | 定义一个属性相同的新 socket 描述符，接入一个待处理的请求 |
| send | 把 buffer 里的数据写入 socket，传给连接另一端 |
| recv | 从 socket 读取另一端传来的数据，存入 buffer |
| close | 关闭连接，释放 socket 描述符占用的资源 |


### 一个运行中应用的例子

- proto：网络传输使用的协议类型
- local address：源 socket 的地址
- foreign address：目标 socket 的地址
- state：连接状态

```
Active Internet connections (servers and established)
Proto Recv-Q Send-Q Local Address       Foreign Address     State        PID/Program name
tcp        0      0 127.0.0.1:27017     0.0.0.0:*           LISTEN       35/mongod
tcp        0      0 0.0.0.0:8080        0.0.0.0:*           LISTEN       106/node
tcp        0      0 0.0.0.0:8890        0.0.0.0:*           LISTEN       7/./server
tcp        0      0 172.17.0.2:8080     10.128.0.5:37110    ESTABLISHED  106/node
tcp        0      0 127.0.0.1:27017     127.0.0.1:59620     ESTABLISHED  35/mongod
tcp        0      0 172.17.0.2:40606    10.128.0.91:8888    TIME_WAIT    -
tcp        0      0 172.17.0.2:40616    10.128.0.91:8888    TIME_WAIT    -
tcp        0      0 172.17.0.2:8890     10.128.0.56:38750   TIME_WAIT    -
tcp        0      0 127.0.0.1:59620     127.0.0.1:27017     ESTABLISHED  38/node
tcp        0      0 172.17.0.2:8890     10.128.0.5:50498    ESTABLISHED  7/./server
tcp        0      0 172.17.0.2:40610    10.128.0.91:8888    TIME_WAIT    -
tcp        0      0 172.17.0.2:8890     10.128.0.56:38800   TIME_WAIT    -
tcp        0      0 172.17.0.2:8890     10.128.0.5:50512    ESTABLISHED  7/./server
tcp        0      0 172.17.0.2:40614    10.128.0.91:8888    TIME_WAIT    -
tcp6       0      0 :::3000             :::*                LISTEN       38/node
```

- 有些行的 IP 地址是 0.0.0.0，表示该 socket 在设备的所有网络接口上接受连接

| 状态 | 说明 |
| ---- | ---- |
| LISTEN | 服务端 socket 被动监听进来的连接请求 |
| ESTABLISHED | 表示 vue、数据库和 node js 服务器之间的连接 |
| TIME_WAIT | 本地 socket 已关闭连接，正在等远端 socket 发完数据 |
