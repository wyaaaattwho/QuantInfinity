import { useState } from "react";
import { dashboardData } from "./data/dashboard";

function App() {
  const [activeEndpoint, setActiveEndpoint] = useState(0);
  const responsePayload = JSON.stringify(
    dashboardData.endpoints[activeEndpoint].payload,
    null,
    2
  );

  return (
    <div className="app-shell">
      <div className="ambient ambient-one"></div>
      <div className="ambient ambient-two"></div>

      <header className="topbar glass-panel">
        <div>
          <p className="eyebrow">QuantInfinity / Personal Trading Console</p>
          <h1>为自用量化平台设计的交易工作台</h1>
        </div>
        <div className="topbar-actions">
          <button className="ghost-button">Live Feed</button>
          <button className="ghost-button active">Paper Mode</button>
        </div>
      </header>

      <main className="dashboard-grid">
        <section className="hero-card glass-panel">
          <div className="hero-copy">
            <p className="section-label">Overview</p>
            <h2>暗色、高密度、可调试的量化操作界面</h2>
            <p className="hero-text">
              聚合持仓、K 线、指标、新闻和接口返回值，先建立稳定的操盘体验，再逐步接入
              moomoo、财经资讯和策略执行模块。
            </p>
            <div className="hero-metrics">
              {dashboardData.overview.map((item) => (
                <MetricCard key={item.label} label={item.label} value={item.value} />
              ))}
            </div>
          </div>

          <div className="spotlight-card">
            <div className="spotlight-head">
              <span className="signal-dot"></span>
              <span>System Pulse</span>
            </div>
            <div className="pulse-value">Stable</div>
            <div className="pulse-grid">
              {dashboardData.pulse.map((item) => (
                <MetricCompact key={item.label} label={item.label} value={item.value} />
              ))}
            </div>
          </div>
        </section>

        <section className="positions-card glass-panel">
          <CardHeader label="Positions" title="持仓与账户状态" badge="Moomoo Ready" />
          <div className="positions-table">
            {dashboardData.positions.map((position) => (
              <PositionRow key={position.symbol} position={position} />
            ))}
          </div>
        </section>

        <section className="chart-card glass-panel">
          <div className="card-header">
            <div>
              <p className="section-label">Market</p>
              <h3>价格与 K 线轮廓</h3>
            </div>
            <div className="chart-tabs">
              <button className="chart-tab active">1D</button>
              <button className="chart-tab">1W</button>
              <button className="chart-tab">1M</button>
            </div>
          </div>

          <div className="chart-stage">
            <div className="price-line"></div>
            <div className="candles">
              {dashboardData.candles.map((height, index) => (
                <div
                  key={`${height}-${index}`}
                  className={`candle ${index % 4 === 1 ? "down" : ""}`.trim()}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>

          <div className="chart-footer">
            {dashboardData.chartStats.map((item) => (
              <MetricCard key={item.label} label={item.label} value={item.value} />
            ))}
          </div>
        </section>

        <section className="indicators-card glass-panel">
          <CardHeader label="Indicators" title="技术指标快照" />
          <div className="indicator-grid">
            {dashboardData.indicators.map((item) => (
              <IndicatorCard key={item.label} label={item.label} value={item.value} />
            ))}
          </div>
        </section>

        <section className="news-card glass-panel">
          <CardHeader label="News Flow" title="当日新闻与事件" badge="LLM Enrichment" muted />
          <div className="news-list">
            {dashboardData.news.map((item) => (
              <NewsItem key={`${item.time}-${item.title}`} item={item} />
            ))}
          </div>
        </section>

        <section className="api-card glass-panel">
          <CardHeader label="API Lab" title="接口调试台" />
          <div className="api-layout">
            <aside className="endpoint-list">
              {dashboardData.endpoints.map((endpoint, index) => (
                <button
                  key={endpoint.name}
                  className={`endpoint-item ${activeEndpoint === index ? "active" : ""}`.trim()}
                  onClick={() => setActiveEndpoint(index)}
                  type="button"
                >
                  <div>
                    <strong>{endpoint.name}</strong>
                    <small>{endpoint.description}</small>
                  </div>
                  <span>{endpoint.method}</span>
                </button>
              ))}
            </aside>

            <div className="response-panel">
              <div className="response-toolbar">
                <span>Latest Response</span>
                <button className="ghost-button small" type="button">Run</button>
              </div>
              <pre>{responsePayload}</pre>
            </div>
          </div>
        </section>

        <section className="strategy-card glass-panel">
          <CardHeader label="Strategy" title="策略与风控状态" />
          <div className="strategy-stack">
            {dashboardData.strategies.map((item) => (
              <StrategyItem key={item.name} item={item} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function CardHeader({ label, title, badge, muted = false }) {
  return (
    <div className="card-header">
      <div>
        <p className="section-label">{label}</p>
        <h3>{title}</h3>
      </div>
      {badge ? <span className={`badge ${muted ? "muted" : ""}`.trim()}>{badge}</span> : null}
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function MetricCompact({ label, value }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function IndicatorCard({ label, value }) {
  return (
    <div className="indicator-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PositionRow({ position }) {
  const pnlClass = position.pnl.startsWith("+") ? "positive" : "negative";

  return (
    <div className="position-row">
      <div className="position-main">
        <span>{position.symbol} / {position.name}</span>
        <strong>{position.last}</strong>
        <div className="position-meta">{position.qty} shares · Avg {position.avg}</div>
      </div>
      <div className="position-pnl">
        <span>Unrealized</span>
        <strong className={pnlClass}>{position.pnl}</strong>
      </div>
    </div>
  );
}

function NewsItem({ item }) {
  const scoreClass = item.score.startsWith("+") ? "positive" : "negative";

  return (
    <article className="news-item">
      <div className="news-copy">
        <div className="news-meta">{item.time}</div>
        <h4>{item.title}</h4>
        <p>{item.summary}</p>
      </div>
      <div className={`news-score ${scoreClass}`.trim()}>{item.score}</div>
    </article>
  );
}

function StrategyItem({ item }) {
  return (
    <div className="strategy-item">
      <div>
        <span>{item.name}</span>
        <p>{item.detail}</p>
      </div>
      <strong>{item.status}</strong>
    </div>
  );
}

export default App;
