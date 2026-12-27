# 互联网的细腰

## 分层架构
- 在 M 层的分层架构中，任意第 N 层向第 N - 1 层提供服务，并从第 N + 1 层获取服务。
- 优点：
    - 提供模块化，每层只做自己的操作
    - 网络排障更容易
    - 改动某一层不影响其他层
    - 灵活，能容纳不同类型的应用

![分层架构——协议横向对话，接口上下传递](../assets/images/029.svg "分层架构——协议横向对话，接口上下传递")

- 每层至少有一个协议，它决定以下信息：
    - 消息在网络上的顺序
    - 消息传输时要执行的动作
    - 消息的结构
    - 消息的接收确认
    - 错误检测与纠正

## 分层模型
- 全球通用的标准体系，保证通信和互操作性

### OSI 模型
- open system interconnection 由七层组成

![OSI——每层加上自己的 header](../assets/images/030.svg "OSI——每层加上自己的 header")

| 层 | 说明 |
| -- | ---- |
| data | 负责数据处理 |
| presentation | 加上表示层 header |
| session | 管理通信期间的会话 |
| transport | 把数据切成 segment，加上发送方和接收方端口号 |
| network | 把 segment 转成 packet，加上发送方和接收方 IP 地址 |
| data link | 把 packet 转成 frame，加上路径中下一跳的 MAC 地址；加数据链路层 header 和 trailer 来界定 frame 边界 |
| physical | 把 frame 转成比特流 |

应用层(Application)：发送方与应用层交互，这层包含多种协议，如 HTTP、SMTP。

表示层(Presentation)：处理发送端和接收端的数据格式，保证接收端能理解数据。也可能对数据做加密、解密和压缩。

会话层(Session)：建立、管理、终止端到端设备之间的会话，也负责认证和重连。

传输层(Transport)：负责数据的顺序、可靠性和错误检查。

网络层(Network)：IP 寻址和路由是网络层的职责。连上互联网的节点需要有 IP 地址才能和对端通信。

数据链路层(Data link)：负责 frame 传输、局域网(LAN)寻址和逻辑链路控制。在 OSI 模型里，数据单元在网络层叫 packet，在数据链路层叫 frame。

物理层(Physical)：在发送方和下一跳接收方之间的物理链路上传输比特流。物理链路可以是 Ethernet、DSL 等。

## TCP/IP 模型

![TCP/IP 模型](../assets/images/031.svg "TCP/IP 模型")

- 物理层和数据链路层合并为网络接入层(network access layer)，包含 Ethernet 等多种网络技术。
- 网际层(internet layer)负责网络上的逻辑数据传输。
- 传输层用端口号确定应用，把数据发给远端对应的应用。
- 应用层有多种协议——如 HTTP、SMTP、FTP 等——用来解释数据并显示到屏幕上。

## 互联网的新细腰
![互联网的新细腰](../assets/images/032.svg "互联网的新细腰")
