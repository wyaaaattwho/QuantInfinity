# Manual V1.0

# Project QuantInfinity: 私人多模态 AI 量化交易系统技术手册

**版本号：** V1.0
**日期：** 2025年12月
**目标市场：** A股市场 (QMT/XtQuant) 

---

## 1. 项目概述 (Executive Summary)

本项目旨在搭建一套**企业级标准、个人化部署**的高性能量化交易系统。该系统区别于传统散户系统的核心在于引入了\*\*“双脑架构”\*\*：

1. **System 1 (快系统)：** 基于深度神经网络 (LSTM/Transformer) 的毫秒级技术面推理。
2. **System 2 (慢系统)：** 基于本地大语言模型 (LLM) 的非结构化数据（新闻/舆情）分析与宏观决策。

系统将部署在高性能边缘计算节点上，实现 7x24 小时无人值守运行，具备低延迟、高吞吐、强风控的特点。

---

## 2. 硬件基础设施架构 (Hardware Infrastructure)

### 2.1 核心计算节点 (Primary Compute Node)

承担核心交易网关、行情清洗、System 1 推理任务。

- **选型方案：** 高性能 Mini-PC（推荐：ROG NUC 猛禽峡谷 或 定制 ITX 主机）。
- **关键配置：**
    - **CPU:** Intel Core i9-13900K / 14900K (高主频优化单线程回测与交易)。
    - **GPU:** NVIDIA RTX 4090 D (24GB VRAM) —— 负责 AI 训练与实时推理。
    - **RAM:** 64GB DDR5 (双通道)。
    - **Storage:** 2TB NVMe SSD (PCIe 4.0/5.0) —— 组建 RAID 0 提升 I/O。

### 2.2 辅助计算节点 (Secondary Node - Optional)

承担 System 2 (LLM) 运行、数据库持久化存储、远程开发环境。

- **选型方案：** Mac Studio (M2/M4 Ultra) 或 现有实验室服务器资源。
- **作用：** 如果单台 4090 显存吃紧，将 LLM 部署在此节点，通过局域网 API 提供服务。

### 2.3 网络与电力保障

- **网络：** 双千兆/万兆网口。
    - LAN 1: 专门连接行情/交易专线（如有）。
    - LAN 2: 外网数据抓取与远程 SSH 管理。
- **电力：** 在线式 UPS 不间断电源（断电续航 \> 30分钟），配置断电自动平仓脚本。

---

## 3. 软件系统架构 (Software Architecture)

系统采用微服务化设计，各模块通过 Docker 容器隔离，通过高速总线通信。

### 3.1 操作系统与虚拟化

- **OS:** Ubuntu 22.04 LTS Server (去 GUI 化，保证稳定性)。
- **Container:** Docker + Docker Compose (一键部署全套环境)。

### 3.2 核心交易引擎 (The Core)

- **框架：** **VeighNa ([vn.py](http://vn.py/))**。
- **功能模块：**
    - **Event Engine:** 异步事件驱动引擎，处理行情与订单回调。
    - **Gateway:** CTP (期货), XtQuant (股票), Binance (加密货币)。
    - **Data Recorder:** 实时行情录制器。

### 3.3 数据持久化层 (Data Layer)

- **时序数据库 (TSDB):** **ClickHouse**。
    - 存储清洗后的 Tick/Bar 数据，用于深度学习训练。
- **高速缓存/通信:** **Redis**。
    - 用于 System 1 与 System 2 之间的信号交换（如 `Sentiment_Score`）。
    - 存储系统实时状态标志（如 `Risk_Level`）。
- **向量数据库:** **ChromaDB**。
    - 存储历史新闻与对应行情走势，供 RAG (检索增强生成) 使用。

---

## 4. 策略算法体系 (Algorithm & Logic)

### 4.1 数据流与特征工程 (Data Pipeline)

- **实时流 (Real-time):** 交易所 Tick -\> 内存环形缓冲区 -\> 归一化/技术指标计算 -\> Tensor生成。
- **数据源:** 价格、成交量、持仓量、盘口挂单 (L1/L2)。

### 4.2 System 1: 快速推理引擎 (The Fast Brain)

- **技术栈:** PyTorch + ONNX Runtime (GPU加速)。
- **模型架构:** LSTM / GRU / Temporal Convolutional Network (TCN)。
- **输入:** 过去 N 个时间步的特征 Tensor。
- **输出:** 价格涨跌概率分布 / 预期收益率。
- **频率:** Tick 级或 K 线级 (毫秒响应)。

### 4.3 System 2: 情绪与决策引擎 (The Slow Brain)

- **技术栈:** vLLM / Ollama + LangChain。
- **模型:** Qwen-2.5-14B (Int4 量化) 或 Llama-3。
- **输入:** 爬虫抓取的财经快讯、股吧舆情、宏观日历。
- **机制:** RAG (检索增强) + CoT (思维链推理)。
- **输出:** 市场情绪评分 (-1 到 1)、风险厌恶系数调整建议。
- **频率:** 分钟级或事件触发。

### 4.4 融合决策模块 (Decision Fusion)

- **逻辑:** \* `Final_Signal` = `Tech_Signal` (Sys 1) \* `Sentiment_Weight` (Sys 2)。
    - 当 System 2 提示“极度风险”时，强制触发 `Kill Switch` 停止开仓。

---

## 5. 风控与执行系统 (Risk & Execution)

### 5.1 本地硬风控 (Pre-trade Risk)

在订单发出前进行拦截，这是系统的“保险丝”。

- **流速限制:** 限制每秒最大报单次数。
- **资金限制:** 单笔/总持仓最大保证金占用率。
- **价格限制:** 防止偏离最新价过大的异常报单（乌龙指）。

### 5.2 异常熔断机制 (System Circuit Breaker)

- **策略熔断:** 单策略当日回撤 \> X% -\> 自动停止并平仓。
- **账户熔断:** 总权益单日回撤 \> Y% -\> 清仓所有策略。

### 5.3 监控报警 (Monitoring)

- **工具:** Prometheus (监控系统指标) + Grafana (可视化仪表盘)。
- **通知:** 集成钉钉/飞书 Bot，实时推送成交回报与错误报警。

---

## 6\. 实施路线图 (Implementation Roadmap)

### Phase 1: 基础设施搭建 (Month 1)

- [ ]  采购并组装硬件 (NUC/Workstation)。
- [ ]  部署 Ubuntu, Docker, NVIDIA Drivers, CUDA。
- [ ]  搭建 [vn.py](http://vn.py/) 环境，连接 SimNow 仿真柜台进行通信测试。
- [ ]  搭建 ClickHouse 与 Redis 数据库。

### Phase 2: 数据积累与清洗 (Month 1-2)

- [ ]  编写并运行 DataRecorder，开始积累实盘 Tick 数据。
- [ ]  编写新闻爬虫，开始积累文本数据并存入 ChromaDB。
- [ ]  建立从 ClickHouse 到 Python DataLoader 的高效管道。

### Phase 3: System 1 研发与回测 (Month 2-3)

- [ ]  定义特征工程逻辑。
- [ ]  训练基准神经网络模型 (Baseline Model)。
- [ ]  在 [vn.py](http://vn.py/) Backtester 中进行向量化回测，验证夏普比率。

### Phase 4: System 2 接入与联调 (Month 3-4)

- [ ]  部署本地 LLM 服务 (vLLM)。
- [ ]  调试 Prompt Engineering，确保 LLM 输出稳定的 JSON 格式。
- [ ]  联调：实现 [vn.py](http://vn.py/) 读取 Redis 中的情绪指标并影响下单逻辑。

### Phase 5: 仿真实盘与上线 (Month 4+)

- [ ]  **仿真期:** 在 SimNow 环境挂机 2 周，观察稳定性与滑点。
- [ ]  **小资金实盘:** 投入 \<5% 资金上线，仅运行 System 1。
- [ ]  **完全体上线:** 开启 System 2 辅助，逐步增加资金。

---

## 7\. 附录：核心文件结构规划

```
DeepQuant_System/
├── database/               # 数据库初始化脚本与Docker配置
├── docker-compose.yml      # 系统编排文件
├── llm_agent/              # System 2: LLM服务与爬虫
│   ├── crawler/            # 新闻爬虫
│   ├── prompts/            # 提示词模板
│   └── sentiment_engine.py # 情绪打分服务
├── strategies/             # 交易策略代码
│   ├── algo_trading/       # 执行算法
│   └── neural_net/         # System 1: 神经网络模型文件(.onnx)
└── vnpy_app/               # System 1: vn.py主程序
    ├── run.py              # 启动脚本
    └── risk_manager.py     # 风控模块

```