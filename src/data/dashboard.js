export const dashboardData = {
  overview: [
    { label: "Total Equity", value: "$1.82M" },
    { label: "Daily PnL", value: "+$24,380" },
    { label: "Win Rate", value: "62.4%" }
  ],
  pulse: [
    { label: "Market Regime", value: "Risk-On" },
    { label: "News Sentiment", value: "+0.42" },
    { label: "Execution Latency", value: "19 ms" },
    { label: "Open Orders", value: "03" }
  ],
  positions: [
    { symbol: "NVDA", name: "NVIDIA", qty: 240, avg: "$821.12", last: "$845.34", pnl: "+2.95%" },
    { symbol: "TSLA", name: "Tesla", qty: 180, avg: "$171.44", last: "$176.02", pnl: "+2.67%" },
    { symbol: "AAPL", name: "Apple", qty: 320, avg: "$214.08", last: "$210.36", pnl: "-1.74%" },
    { symbol: "QQQ", name: "Nasdaq ETF", qty: 90, avg: "$486.14", last: "$492.52", pnl: "+1.31%" }
  ],
  candles: [42, 58, 47, 74, 63, 54, 82, 68, 72, 61, 88, 76, 57, 69],
  chartStats: [
    { label: "Last", value: "$845.34" },
    { label: "VWAP", value: "$838.17" },
    { label: "Volume", value: "18.2M" },
    { label: "ATR", value: "12.48" }
  ],
  indicators: [
    { label: "RSI 14", value: "63.8" },
    { label: "MACD", value: "+4.21" },
    { label: "ADX", value: "28.3" },
    { label: "Beta", value: "1.18" }
  ],
  news: [
    {
      time: "09:42",
      title: "NVIDIA receives fresh hyperscaler order updates",
      summary: "Supply chain checks point to stronger Q2 AI server demand, lifting semiconductor momentum across the session.",
      score: "+0.73"
    },
    {
      time: "11:08",
      title: "Treasury yields hold near intraday high",
      summary: "Rate-sensitive growth names remain selective while index breadth stays constructive.",
      score: "-0.18"
    },
    {
      time: "13:14",
      title: "Mega-cap tech leads afternoon rebound",
      summary: "Momentum screens improve after midday pullback, with options flow skewing toward upside calls.",
      score: "+0.36"
    }
  ],
  endpoints: [
    {
      name: "Moomoo / positions",
      method: "GET",
      description: "账户持仓与实时盈亏",
      payload: {
        account_id: "paper_us_001",
        status: "ok",
        positions: [
          { symbol: "NVDA", qty: 240, market_value: 202881.6, unrealized_pnl: 5812.8 },
          { symbol: "AAPL", qty: 320, market_value: 67315.2, unrealized_pnl: -1190.4 }
        ]
      }
    },
    {
      name: "Market / indicators",
      method: "GET",
      description: "K 线与技术指标",
      payload: {
        symbol: "NVDA",
        timeframe: "1m",
        indicators: {
          rsi14: 63.8,
          macd: 4.21,
          ema20: 839.52,
          ema50: 824.18
        }
      }
    },
    {
      name: "News / feed",
      method: "GET",
      description: "财经新闻与事件摘要",
      payload: {
        source: "aggregated_news",
        sentiment_engine: "llm_enrichment_v1",
        items: [
          { id: "n-104", headline: "Semiconductor demand stays strong", score: 0.73 },
          { id: "n-105", headline: "Rates cap high-growth expansion", score: -0.18 }
        ]
      }
    },
    {
      name: "Strategy / signal",
      method: "POST",
      description: "策略信号与风控判定",
      payload: {
        strategy: "momentum_fusion_v0",
        tech_signal: 0.81,
        sentiment_weight: 0.72,
        final_signal: 0.58,
        risk_gate: "pass"
      }
    }
  ],
  strategies: [
    {
      name: "Momentum Fusion",
      status: "Running",
      detail: "结合价格动量与新闻情绪评分，当前允许加仓。"
    },
    {
      name: "Intraday Mean Reversion",
      status: "Paused",
      detail: "日内波动压缩，暂不满足入场阈值。"
    },
    {
      name: "Risk Circuit Breaker",
      status: "Armed",
      detail: "账户回撤、订单流速和异常滑点均在监控中。"
    }
  ]
};
