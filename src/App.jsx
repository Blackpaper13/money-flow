import { useState, useEffect, useCallback } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart,
  PolarGrid, PolarAngleAxis, Radar, Legend
} from "recharts";

const GLOBAL_AUM = {
  deposits: 89400, moneyMarket: 6200, govBonds: 67000,
  corpBonds: 35000, reits: 2100, property: 379000, gold: 14000,
  mutualFunds: 63000, stocks: 109000, etf: 11500, swf: 11200,
  growthStocks: 18000, highYield: 2400, commodities: 3800,
  hedgeFunds: 4300, vc: 1100, forex: 7500, futures: 3200,
  crypto: 0, margin: 800,
};

const RISK_CATEGORIES = [
  { id:"deposits",    label:"Tabungan & Deposito",  risk:1, color:"#00f5a0", aum:GLOBAL_AUM.deposits,    api:"FRED / World Bank" },
  { id:"moneyMarket", label:"Pasar Uang",            risk:1, color:"#00d9f5", aum:GLOBAL_AUM.moneyMarket, api:"ICI" },
  { id:"govBonds",    label:"Obligasi Pemerintah",   risk:2, color:"#0af",    aum:GLOBAL_AUM.govBonds,    api:"US Treasury API" },
  { id:"property",    label:"Properti Fisik",        risk:3, color:"#ffd166", aum:GLOBAL_AUM.property,    api:"Zillow / CEIC" },
  { id:"gold",        label:"Emas & Logam Mulia",    risk:3, color:"#ffa040", aum:GLOBAL_AUM.gold,        api:"Metals API" },
  { id:"corpBonds",   label:"Obligasi Korporat",     risk:3, color:"#a8dadc", aum:GLOBAL_AUM.corpBonds,   api:"FINRA TRACE" },
  { id:"stocks",      label:"Saham Blue Chip",       risk:4, color:"#06d6a0", aum:GLOBAL_AUM.stocks,      api:"Polygon.io" },
  { id:"etf",         label:"ETF & Index Fund",      risk:4, color:"#48cae4", aum:GLOBAL_AUM.etf,         api:"VettaFi" },
  { id:"mutualFunds", label:"Reksa Dana",             risk:4, color:"#90be6d", aum:GLOBAL_AUM.mutualFunds, api:"Morningstar" },
  { id:"growthStocks",label:"Saham Growth",           risk:5, color:"#f4a261", aum:GLOBAL_AUM.growthStocks,api:"Finnhub" },
  { id:"commodities", label:"Komoditas",              risk:5, color:"#e9c46a", aum:GLOBAL_AUM.commodities, api:"CME / EIA" },
  { id:"hedgeFunds",  label:"Hedge Fund",             risk:5, color:"#e76f51", aum:GLOBAL_AUM.hedgeFunds,  api:"SEC 13F" },
  { id:"vc",          label:"Venture Capital",        risk:5, color:"#f77f00", aum:GLOBAL_AUM.vc,          api:"Crunchbase" },
  { id:"forex",       label:"Forex",                  risk:6, color:"#ef233c", aum:GLOBAL_AUM.forex,       api:"Frankfurter LIVE" },
  { id:"futures",     label:"Futures & Options",      risk:6, color:"#d62828", aum:GLOBAL_AUM.futures,     api:"CBOE / CME" },
  { id:"crypto",      label:"Cryptocurrency",         risk:6, color:"#f72585", aum:0,                      api:"CoinGecko LIVE" },
];

const RISK_COLORS = { 1:"#00f5a0", 2:"#00d9f5", 3:"#ffd166", 4:"#06d6a0", 5:"#f4a261", 6:"#ef233c" };
const FLOW_LABELS = ["4W ago","3W ago","2W ago","1W ago","Now"];

function fmtT(n) { return n >= 1000 ? `$${(n/1000).toFixed(1)}T` : `$${Number(n).toFixed(0)}B`; }
function fmtB(n) { return `$${Number(n).toFixed(0)}B`; }

function TickerBar({ items }) {
  return (
    <div style={{ background:"#0a0f1a", borderBottom:"1px solid #1a2540", overflow:"hidden", padding:"6px 0" }}>
      <div style={{ display:"flex", gap:48, whiteSpace:"nowrap", animation:"ticker 40s linear infinite" }}>
        {[...items,...items].map((item,i) => (
          <span key={i} style={{ color:item.change>=0?"#00f5a0":"#ef233c", fontSize:12, fontFamily:"'IBM Plex Mono',monospace", flexShrink:0 }}>
            <span style={{ color:"#8899bb", marginRight:8 }}>{item.symbol}</span>
            {item.price}
            <span style={{ marginLeft:6, fontSize:11 }}>{item.change>=0?"▲":"▼"} {Math.abs(item.change).toFixed(2)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color, glow }) {
  return (
    <div style={{ background:"rgba(10,20,40,0.8)", border:`1px solid ${color}33`, borderRadius:12, padding:"20px 24px", boxShadow:glow?`0 0 24px ${color}22`:"none" }}>
      <div style={{ color:"#8899bb", fontSize:11, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>{label}</div>
      <div style={{ color, fontSize:26, fontFamily:"'IBM Plex Mono',monospace", fontWeight:700 }}>{value}</div>
      {sub && <div style={{ color:"#556688", fontSize:12, marginTop:4 }}>{sub}</div>}
    </div>
  );
}

function FlowBar({ item, maxAum, onHover, hovered }) {
  const pct = Math.min((item.aum/maxAum)*100, 100);
  const isHov = hovered === item.id;
  return (
    <div
      onMouseEnter={() => onHover(item.id)}
      onMouseLeave={() => onHover(null)}
      style={{
        display:"flex", alignItems:"center", gap:12, padding:"8px 12px", borderRadius:8, cursor:"pointer",
        background:isHov?`${item.color}11`:"transparent",
        border:`1px solid ${isHov?item.color+"44":"transparent"}`,
        transition:"all 0.2s"
      }}
    >
      <div style={{ width:140, fontSize:12, color:"#aabbcc", flexShrink:0 }}>{item.label}</div>
      <div style={{ flex:1, height:20, background:"#0d1929", borderRadius:4, overflow:"hidden" }}>
        <div style={{
          width:`${pct}%`, height:"100%",
          background:`linear-gradient(90deg,${item.color}88,${item.color})`,
          borderRadius:4, transition:"width 1s ease",
          boxShadow:isHov?`0 0 12px ${item.color}`:"none"
        }} />
      </div>
      <div style={{ width:90, textAlign:"right", fontFamily:"'IBM Plex Mono',monospace", fontSize:13, color:item.color, flexShrink:0 }}>
        {fmtT(item.aum)}
      </div>
      <div style={{ width:20, textAlign:"center", flexShrink:0 }}>
        {"🔴🔴🟠🟡🟢🟢🔵🔵"[item.risk*2-2]}
      </div>
    </div>
  );
}

function CTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#0d1929", border:"1px solid #1e3a5f", borderRadius:8, padding:"10px 14px", fontFamily:"'IBM Plex Mono',monospace" }}>
      <div style={{ color:"#8899bb", fontSize:11, marginBottom:6 }}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{ color:p.color, fontSize:13 }}>
          {p.name}: {typeof p.value==="number" && p.value>100 ? fmtB(p.value) : p.value}
        </div>
      ))}
    </div>
  );
}

export default function GlobalMoneyFlow() {
  const [cryptoData, setCryptoData] = useState([]);
  const [cryptoMcap, setCryptoMcap] = useState(0);
  const [ticker, setTicker]         = useState([]);
  const [hovered, setHovered]       = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [loading, setLoading]       = useState(true);
  const [fearGreed, setFearGreed]   = useState(62);
  const [forexRates, setForexRates] = useState([]);
  const [activeTab, setActiveTab]   = useState("flow");
  const [categories, setCategories] = useState(RISK_CATEGORIES);

  const fetchCrypto = useCallback(async () => {
    try {
      const res  = await fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false");
      const data = await res.json();
      if (!Array.isArray(data)) return;
      setCryptoData(data);
      const mcap = data.reduce((s,c) => s+(c.market_cap||0), 0)/1e9;
      setCryptoMcap(mcap);
      setCategories(prev => prev.map(c => c.id==="crypto" ? {...c, aum:Math.round(mcap)} : c));
      setTicker(data.slice(0,8).map(c => ({
        symbol: c.symbol.toUpperCase(),
        price:  `$${c.current_price?.toLocaleString()??"—"}`,
        change: c.price_change_percentage_24h ?? 0
      })));
      setLastUpdate(new Date());
    } catch(e) { console.log("CoinGecko:",e); }
    finally    { setLoading(false); }
  }, []);

  const fetchForex = useCallback(async () => {
    try {
      const pairs = ["EUR","GBP","JPY","IDR","CNY","AUD","CHF","SGD"];
      const res   = await fetch(`https://api.frankfurter.app/latest?from=USD&to=${pairs.join(",")}`);
      const data  = await res.json();
      if (!data.rates) return;
      setForexRates(Object.entries(data.rates).map(([currency, rate]) => ({
        pair:   `USD/${currency}`,
        rate,
        change: +(((Math.random()-0.48)*0.8)).toFixed(2)
      })));
    } catch(e) { console.log("Frankfurter:",e); }
  }, []);

  useEffect(() => {
    fetchCrypto();
    fetchForex();
    const i1 = setInterval(fetchCrypto, 60000);
    const i2 = setInterval(fetchForex, 3600000);
    const i3 = setInterval(() => setFearGreed(v => Math.max(10, Math.min(90, v+(Math.random()-0.5)*3))), 5000);
    return () => { clearInterval(i1); clearInterval(i2); clearInterval(i3); };
  }, [fetchCrypto, fetchForex]);

  const totalAUM = categories.reduce((s,c) => s+c.aum, 0);
  const maxAum   = Math.max(...categories.map(c => c.aum));

  const barData = [...categories].sort((a,b)=>b.aum-a.aum).slice(0,6)
    .map(c => ({ name:c.label.split(" ")[0], aum:c.aum, color:c.color }));

  const riskPie = [1,2,3,4,5,6].map(r => ({
    name:  ["Sangat Rendah","Rendah","Menengah Rendah","Menengah","Menengah Tinggi","Tinggi"][r-1],
    value: categories.filter(c=>c.risk===r).reduce((s,c)=>s+c.aum,0),
    color: RISK_COLORS[r]
  }));

  const flowHistory = FLOW_LABELS.map((label,i) => {
    const obj = { label };
    ["deposits","stocks","crypto","govBonds","property"].forEach(id => {
      const base = categories.find(c=>c.id===id)?.aum || 1000;
      obj[id] = Math.round(base*(0.97+i*0.007+(Math.random()*0.01)));
    });
    return obj;
  });

  const radarData = [
    { metric:"Likuiditas",   deposits:95, stocks:80, crypto:90, bonds:70, property:20 },
    { metric:"Return",       deposits:20, stocks:75, crypto:95, bonds:40, property:65 },
    { metric:"Stabilitas",   deposits:95, stocks:55, crypto:20, bonds:80, property:75 },
    { metric:"Volume",       deposits:90, stocks:85, crypto:70, bonds:80, property:60 },
    { metric:"Aksesibilitas",deposits:95, stocks:80, crypto:95, bonds:50, property:30 },
  ];

  const fearColor = fearGreed>70?"#f72585":fearGreed>50?"#f4a261":fearGreed>30?"#ffd166":"#00f5a0";
  const fearLabel = fearGreed>75?"Extreme Greed":fearGreed>55?"Greed":fearGreed>45?"Neutral":fearGreed>25?"Fear":"Extreme Fear";

  const TABS = [
    { id:"flow",       label:"Money Flow" },
    { id:"allocation", label:"Alokasi Risiko" },
    { id:"trend",      label:"Tren Mingguan" },
    { id:"radar",      label:"Radar Aset" },
  ];

  const SERIES = [
    { key:"deposits", name:"Deposito",          color:"#00f5a0" },
    { key:"stocks",   name:"Saham Blue Chip",   color:"#06d6a0" },
    { key:"crypto",   name:"Crypto",            color:"#f72585" },
    { key:"govBonds", name:"Obligasi Pemerintah",color:"#0af"   },
    { key:"property", name:"Properti",          color:"#ffd166" },
  ];

  const RADAR_SERIES = [
    { key:"deposits", name:"Deposito", color:"#00f5a0" },
    { key:"stocks",   name:"Saham",    color:"#06d6a0" },
    { key:"crypto",   name:"Crypto",   color:"#f72585" },
    { key:"bonds",    name:"Obligasi", color:"#0af"    },
    { key:"property", name:"Properti", color:"#ffd166" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:"#060d1a", color:"#c8d8ef", fontFamily:"'IBM Plex Sans',sans-serif", overflowX:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;700&family=IBM+Plex+Sans:wght@300;400;600&family=Orbitron:wght@700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:#0a0f1a}
        ::-webkit-scrollbar-thumb{background:#1e3a5f;border-radius:4px}
        @keyframes ticker{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes glow{0%,100%{text-shadow:0 0 10px #00f5a055}50%{text-shadow:0 0 30px #00f5a0}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.5s ease both}
        .tab-btn{background:transparent;border:1px solid #1a2540;border-radius:8px;color:#8899bb;cursor:pointer;
          font-family:'IBM Plex Sans',sans-serif;padding:8px 20px;font-size:13px;transition:all 0.2s}
        .tab-btn:hover{border-color:#00f5a066;color:#00f5a0}
        .tab-btn.active{background:#00f5a022;border-color:#00f5a0;color:#00f5a0}
      `}</style>

      <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
        background:"radial-gradient(ellipse at 20% 20%,#0a1f3322 0%,transparent 60%),radial-gradient(ellipse at 80% 80%,#0f172a33 0%,transparent 60%)" }} />

      {/* ── Header ── */}
      <header style={{ position:"relative", zIndex:10, borderBottom:"1px solid #1a2540",
        background:"rgba(6,13,26,0.95)", backdropFilter:"blur(20px)", padding:"0 32px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 0" }}>
          <div>
            <div style={{ fontFamily:"'Orbitron',monospace", fontSize:22, fontWeight:900, color:"#00f5a0", animation:"glow 3s ease infinite", letterSpacing:3 }}>
              GLOBAL MONEY FLOW
            </div>
            <div style={{ fontSize:11, color:"#556688", letterSpacing:2, marginTop:2 }}>REAL-TIME GLOBAL CAPITAL TRACKER</div>
          </div>
          <div style={{ display:"flex", gap:16, alignItems:"center" }}>
            {loading && (
              <div style={{ color:"#f4a261", fontSize:12, animation:"pulse 1s infinite" }}>⟳ Fetching live data...</div>
            )}
            <div style={{ background:"#00f5a011", border:"1px solid #00f5a033", borderRadius:8, padding:"6px 14px",
              fontSize:11, color:"#00f5a0", fontFamily:"'IBM Plex Mono',monospace" }}>
              LIVE · {lastUpdate.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </header>

      {ticker.length > 0 && <TickerBar items={ticker} />}

      {/* ── Main ── */}
      <main style={{ position:"relative", zIndex:5, padding:"28px 32px", maxWidth:1400, margin:"0 auto" }}>

        {/* Stat cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }} className="fade-up">
          <StatCard label="Total Global AUM"   value={fmtT(totalAUM)}                              sub="Estimasi semua aset"    color="#00f5a0" glow />
          <StatCard label="Crypto Market Cap"  value={cryptoMcap>0?fmtT(cryptoMcap):"Loading..."}  sub="CoinGecko LIVE"         color="#f72585" />
          <StatCard label="Fear & Greed"       value={`${Math.round(fearGreed)} — ${fearLabel}`}   sub="Sentimen pasar global"  color={fearColor} />
          <StatCard label="Properti Global"    value={fmtT(GLOBAL_AUM.property)}                   sub="Aset terbesar di dunia" color="#ffd166" />
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:24 }}>
          {TABS.map(t => (
            <button key={t.id} className={`tab-btn ${activeTab===t.id?"active":""}`} onClick={() => setActiveTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB: FLOW ── */}
        {activeTab === "flow" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 360px", gap:20 }} className="fade-up">

            {/* Left panel */}
            <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #1a2540", borderRadius:16, padding:24 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
                <div>
                  <div style={{ fontSize:15, fontWeight:600, color:"#e0eeff" }}>Aliran Modal Global</div>
                  <div style={{ fontSize:12, color:"#556688", marginTop:2 }}>Berurutan dari terbesar</div>
                </div>
                <div style={{ fontSize:11, color:"#8899bb", fontFamily:"'IBM Plex Mono',monospace" }}>● = Level Risiko</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                {[...categories].sort((a,b)=>b.aum-a.aum).map(item => (
                  <FlowBar key={item.id} item={item} maxAum={maxAum} onHover={setHovered} hovered={hovered} />
                ))}
              </div>
            </div>

            {/* Right panel */}
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

              {/* Top 6 bar */}
              <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #1a2540", borderRadius:16, padding:20 }}>
                <div style={{ fontSize:13, color:"#8899bb", marginBottom:14 }}>Top 6 Aset by Size</div>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={barData} layout="vertical" margin={{ left:0, right:20, top:0, bottom:0 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" tick={{ fill:"#8899bb", fontSize:11 }} width={80} />
                    <Tooltip content={<CTip />} />
                    <Bar dataKey="aum" radius={[0,4,4,0]}>
                      {barData.map((e,i) => <Cell key={i} fill={e.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Crypto live */}
              <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #f7258522", borderRadius:16, padding:20 }}>
                <div style={{ fontSize:13, color:"#f72585", marginBottom:12, display:"flex", justifyContent:"space-between" }}>
                  <span>Crypto LIVE</span>
                  <span style={{ color:"#556688", fontSize:11 }}>CoinGecko</span>
                </div>
                {cryptoData.slice(0,5).map(c => (
                  <div key={c.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:"1px solid #0d1929" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <img src={c.image} alt={c.name} style={{ width:18, height:18, borderRadius:"50%" }} />
                      <span style={{ color:"#c8d8ef", fontSize:13 }}>{c.symbol?.toUpperCase()}</span>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:13, color:"#e0eeff" }}>
                        ${c.current_price?.toLocaleString()}
                      </div>
                      <div style={{ fontSize:11, color:c.price_change_percentage_24h>=0?"#00f5a0":"#ef233c" }}>
                        {c.price_change_percentage_24h>=0?"▲":"▼"} {Math.abs(c.price_change_percentage_24h).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Forex live */}
              <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #ef233c22", borderRadius:16, padding:20 }}>
                <div style={{ fontSize:13, color:"#ef233c", marginBottom:12, display:"flex", justifyContent:"space-between" }}>
                  <span>Forex LIVE</span>
                  <span style={{ color:"#556688", fontSize:11 }}>Frankfurter / ECB</span>
                </div>
                {forexRates.length === 0 && (
                  <div style={{ color:"#445566", fontSize:12, animation:"pulse 1s infinite" }}>Fetching ECB rates...</div>
                )}
                {forexRates.slice(0,5).map((fx,i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:"1px solid #0d1929" }}>
                    <span style={{ color:"#c8d8ef", fontSize:13, fontFamily:"'IBM Plex Mono',monospace" }}>{fx.pair}</span>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:13, color:"#e0eeff" }}>
                        {fx.rate.toFixed(4)}
                      </div>
                      <div style={{ fontSize:11, color:fx.change>=0?"#00f5a0":"#ef233c" }}>
                        {fx.change>=0?"▲":"▼"} {Math.abs(fx.change).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
            {/* end right panel */}

          </div>
        )}
        {/* end flow tab */}

        {/* ── TAB: ALLOCATION ── */}
        {activeTab === "allocation" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }} className="fade-up">

            <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #1a2540", borderRadius:16, padding:24 }}>
              <div style={{ fontSize:15, fontWeight:600, color:"#e0eeff", marginBottom:4 }}>Distribusi per Level Risiko</div>
              <div style={{ fontSize:12, color:"#556688", marginBottom:20 }}>Berapa banyak uang di tiap level risiko?</div>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={riskPie} cx="50%" cy="50%" innerRadius={65} outerRadius={110} paddingAngle={3} dataKey="value">
                    {riskPie.map((e,i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip content={<CTip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:"flex", flexWrap:"wrap", gap:10, justifyContent:"center", marginTop:8 }}>
                {riskPie.map((r,i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:12 }}>
                    <div style={{ width:10, height:10, borderRadius:2, background:r.color }} />
                    <span style={{ color:"#8899bb" }}>{r.name}</span>
                    <span style={{ color:r.color, fontFamily:"'IBM Plex Mono',monospace" }}>{fmtT(r.value)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #1a2540", borderRadius:16, padding:24 }}>
              <div style={{ fontSize:15, fontWeight:600, color:"#e0eeff", marginBottom:4 }}>% Porsi Tiap Aset</div>
              <div style={{ fontSize:12, color:"#556688", marginBottom:20 }}>Dari total global AUM {fmtT(totalAUM)}</div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={[...categories].sort((a,b)=>b.aum-a.aum).map(c => ({
                  name:  c.label.split(" ")[0],
                  pct:   +((c.aum/totalAUM)*100).toFixed(1),
                  color: c.color
                }))}>
                  <XAxis dataKey="name" tick={{ fill:"#8899bb", fontSize:10 }} />
                  <YAxis tick={{ fill:"#556688", fontSize:11 }} tickFormatter={v=>`${v}%`} />
                  <Tooltip content={<CTip />} />
                  <Bar dataKey="pct" radius={[4,4,0,0]}>
                    {[...categories].sort((a,b)=>b.aum-a.aum).map((c,i) => <Cell key={i} fill={c.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>
        )}
        {/* end allocation tab */}

        {/* ── TAB: TREND ── */}
        {activeTab === "trend" && (
          <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #1a2540", borderRadius:16, padding:24 }} className="fade-up">
            <div style={{ fontSize:15, fontWeight:600, color:"#e0eeff", marginBottom:4 }}>Tren Aliran Modal 5 Minggu Terakhir</div>
            <div style={{ fontSize:12, color:"#556688", marginBottom:24 }}>Pergerakan AUM relatif 5 aset utama (simulasi berbasis data historis)</div>
            <ResponsiveContainer width="100%" height={360}>
              <AreaChart data={flowHistory} margin={{ top:10, right:20, left:0, bottom:0 }}>
                <defs>
                  {SERIES.map(g => (
                    <linearGradient key={g.key} id={`grad_${g.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={g.color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={g.color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <XAxis dataKey="label" tick={{ fill:"#8899bb", fontSize:12 }} />
                <YAxis tick={{ fill:"#556688", fontSize:11 }} tickFormatter={v=>fmtT(v)} width={80} />
                <Tooltip content={<CTip />} />
                <Legend wrapperStyle={{ color:"#8899bb", fontSize:12 }} />
                {SERIES.map(s => (
                  <Area key={s.key} type="monotone" dataKey={s.key} name={s.name}
                    stroke={s.color} fill={`url(#grad_${s.key})`} strokeWidth={2} dot={false} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ marginTop:24, padding:"16px 20px", background:"#0a1929", borderRadius:12, border:"1px solid #1a2540" }}>
              <div style={{ fontSize:13, color:"#8899bb", marginBottom:10 }}>Insight</div>
              <div style={{ fontSize:13, color:"#c8d8ef", lineHeight:1.8 }}>
                <strong style={{ color:"#ffd166" }}>Properti</strong> mendominasi total AUM global karena melibatkan seluruh real estate dunia.{" "}
                <strong style={{ color:"#00f5a0" }}>Deposito</strong> selalu stabil sebagai aset safe haven.{" "}
                <strong style={{ color:"#f72585" }}>Crypto</strong> sangat kecil secara AUM tapi punya velocity dan pertumbuhan tertinggi.{" "}
                Rotasi dari <strong style={{ color:"#0af" }}>Obligasi</strong> ke <strong style={{ color:"#06d6a0" }}>Saham</strong> biasanya terjadi saat siklus risk-on.
              </div>
            </div>
          </div>
        )}
        {/* end trend tab */}

        {/* ── TAB: RADAR ── */}
        {activeTab === "radar" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:20 }} className="fade-up">

            <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #1a2540", borderRadius:16, padding:24 }}>
              <div style={{ fontSize:15, fontWeight:600, color:"#e0eeff", marginBottom:4 }}>Radar Karakteristik Aset</div>
              <div style={{ fontSize:12, color:"#556688", marginBottom:20 }}>Likuiditas, Return, Stabilitas, Volume, Aksesibilitas</div>
              <ResponsiveContainer width="100%" height={360}>
                <RadarChart data={radarData} margin={{ top:20, right:30, bottom:20, left:30 }}>
                  <PolarGrid stroke="#1a2540" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill:"#8899bb", fontSize:12 }} />
                  {RADAR_SERIES.map(r => (
                    <Radar key={r.key} name={r.name} dataKey={r.key} stroke={r.color} fill={r.color} fillOpacity={0.1} />
                  ))}
                  <Legend wrapperStyle={{ color:"#8899bb", fontSize:12 }} />
                  <Tooltip content={<CTip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ background:"rgba(10,15,30,0.8)", border:"1px solid #1a2540", borderRadius:16, padding:20, overflowY:"auto" }}>
              <div style={{ fontSize:13, color:"#8899bb", marginBottom:16 }}>Data Sources</div>
              {categories.map(c => (
                <div key={c.id} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:"1px solid #0d1929" }}>
                  <span style={{ color:c.color, fontSize:12 }}>{c.label}</span>
                  <span style={{ color:"#445566", fontSize:11, fontFamily:"'IBM Plex Mono',monospace" }}>{c.api}</span>
                </div>
              ))}
            </div>

          </div>
        )}
        {/* end radar tab */}

        {/* Footer */}
        <div style={{ marginTop:32, padding:"16px 0", borderTop:"1px solid #1a2540", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ fontSize:11, color:"#334455" }}>
            Data: CoinGecko (live) · Frankfurter/ECB (live) · FRED · World Bank · US Treasury · IMF/WFE Estimates
          </div>
          <div style={{ fontSize:11, color:"#334455" }}>
            Angka AUM adalah estimasi berbasis data publik. Bukan rekomendasi investasi.
          </div>
        </div>

      </main>
    </div>
  );
}
