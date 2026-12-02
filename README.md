# 电压扰动的拓扑定位与下一次观测布设

园区配电接线、巡查记录和不同观测方式的采样资料。 设备、标识和数值均为本地联调用的合成资料。

## 环境与联调

需要 Node.js 22.23.4 至 24.x 及自带的 npm，仅使用 Node.js 标准库。运行 `npm ci --offline --ignore-scripts --no-audit --no-fund` 准备环境，运行 `npm test` 核对资料的关联、时序和本机设备传输。

`tools/device-link.mjs` 提供一个可独立启动和退出的设备连接。它接受一个本机监听端口作为唯一参数，从标准输入发送 UTF-8 数据，接收到的数据写到标准输出。联调帧每行一个 JSON 对象，设备 ID、时间或代次由各类观测记录带入。同一设备换次连接后可用新的进程送报文。设备连接只面向回环地址。

## 资料

`fixtures/feeder-map.json`、`fixtures/disturbance.json`、`fixtures/campaign.json`。

线路数组依次为标识及两端节点，波形的电流极性沿线路表从左到右，负值代表反向。电压和电流数组是一一对应的采样点。wave 的 t 是触发样本在设备时钟上的毫秒值，preSamples 是触发点之前已经写下的样本数。summary 的 t 是覆盖窗首端。校验偏移加到设备时间上得到参考时钟范围，driftPpm 是距本班开始后可能累计的偏差率。changedWithinMs 是在同一参考时钟上的确认边界，数组中的两种 reported 状态分别对应边界前后。 receivedAtMs 是中心首次收到记录的参考时间。waveWindows 内 locked 是仪器已经受理的观察窗，available 仅表示现场有人能操作该仪器的窗口。

campaign.json 的 bytes 以带符号 16 位小端整数交替存储电压、电流，vScale、aScale 为刻度。firstSeq 是分片首个样本序号，partBoot 是生成数据时的启动代次。mount 是现场装入回执，迟发帧可能属于上次的接法和时钟。
