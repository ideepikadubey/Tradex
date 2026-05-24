import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Activity, BarChart2, Target } from 'lucide-react';
import { useTradeX } from '../context/TradeXContext';

export function LiveMarket() {
  const chartContainer = useRef<HTMLDivElement>(null);
  const tickerContainer = useRef<HTMLDivElement>(null);
  const screenerContainer = useRef<HTMLDivElement>(null);
  const technicalContainer = useRef<HTMLDivElement>(null);
  const heatmapContainer = useRef<HTMLDivElement>(null);
  
  const { theme } = useTradeX();
  const tvTheme = theme === 'light' ? 'light' : 'dark';

  useEffect(() => {
    // 1. Ticker Tape Widget (Top)
    const tickerScript = document.createElement("script");
    tickerScript.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    tickerScript.type = "text/javascript";
    tickerScript.async = true;
    tickerScript.innerHTML = JSON.stringify({
      "symbols": [
        { "proName": "FX_IDC:EURUSD", "title": "EUR/USD" },
        { "proName": "FX_IDC:GBPUSD", "title": "GBP/USD" },
        { "proName": "FX_IDC:USDJPY", "title": "USD/JPY" },
        { "proName": "FX_IDC:AUDUSD", "title": "AUD/USD" },
        { "proName": "FX_IDC:USDCAD", "title": "USD/CAD" },
        { "proName": "FX_IDC:USDCHF", "title": "USD/CHF" },
        { "proName": "FX_IDC:NZDUSD", "title": "NZD/USD" }
      ],
      "showSymbolLogo": true,
      "colorTheme": tvTheme,
      "isTransparent": true,
      "displayMode": "regular",
      "locale": "en"
    });

    if (tickerContainer.current) {
      tickerContainer.current.innerHTML = '';
      tickerContainer.current.appendChild(tickerScript);
    }

    // 2. Advanced Interactive Chart (Main focus)
    const chartScript = document.createElement("script");
    chartScript.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    chartScript.type = "text/javascript";
    chartScript.async = true;
    chartScript.innerHTML = JSON.stringify({
      "autosize": true,
      "symbol": "FX:EURUSD",
      "interval": "15",
      "timezone": "Etc/UTC",
      "theme": tvTheme,
      "style": "1",
      "locale": "en",
      "enable_publishing": false,
      "backgroundColor": theme === 'light' ? "rgba(255, 255, 255, 1)" : "rgba(0, 0, 0, 1)",
      "gridColor": theme === 'light' ? "rgba(0, 0, 0, 0.06)" : "rgba(255, 255, 255, 0.06)",
      "hide_top_toolbar": false,
      "hide_legend": false,
      "save_image": false,
      "container_id": "tradingview_widget",
      "support_host": "https://www.tradingview.com"
    });

    if (chartContainer.current) {
      chartContainer.current.innerHTML = '';
      chartContainer.current.appendChild(chartScript);
    }

    // 3. Forex Cross Rates Widget (Side or extra info)
    const screenerScript = document.createElement("script");
    screenerScript.src = "https://s3.tradingview.com/external-embedding/embed-widget-forex-cross-rates.js";
    screenerScript.type = "text/javascript";
    screenerScript.async = true;
    screenerScript.innerHTML = JSON.stringify({
      "width": "100%",
      "height": "100%",
      "currencies": [
        "EUR",
        "USD",
        "JPY",
        "GBP",
        "CHF",
        "AUD",
        "CAD",
        "NZD"
      ],
      "isTransparent": true,
      "colorTheme": tvTheme,
      "locale": "en"
    });

    if (screenerContainer.current) {
      screenerContainer.current.innerHTML = '';
      screenerContainer.current.appendChild(screenerScript);
    }

    // 4. Technical Analysis Widget (Speedometer Dial)
    const techScript = document.createElement("script");
    techScript.src = "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js";
    techScript.type = "text/javascript";
    techScript.async = true;
    techScript.innerHTML = JSON.stringify({
      "interval": "15m",
      "width": "100%",
      "isTransparent": true,
      "height": "100%",
      "symbol": "FX:EURUSD",
      "showIntervalTabs": true,
      "displayMode": "single",
      "locale": "en",
      "colorTheme": tvTheme
    });
    if (technicalContainer.current) {
      technicalContainer.current.innerHTML = '';
      technicalContainer.current.appendChild(techScript);
    }

    // 5. Forex Heatmap Widget
    const heatmapScript = document.createElement("script");
    heatmapScript.src = "https://s3.tradingview.com/external-embedding/embed-widget-forex-heat-map.js";
    heatmapScript.type = "text/javascript";
    heatmapScript.async = true;
    heatmapScript.innerHTML = JSON.stringify({
      "width": "100%",
      "height": "100%",
      "currencies": [
        "EUR",
        "USD",
        "JPY",
        "GBP",
        "CHF",
        "AUD",
        "CAD",
        "NZD",
        "CNY"
      ],
      "isTransparent": true,
      "colorTheme": tvTheme,
      "locale": "en"
    });
    if (heatmapContainer.current) {
      heatmapContainer.current.innerHTML = '';
      heatmapContainer.current.appendChild(heatmapScript);
    }

    return () => {
      // Cleanup on unmount
      if (tickerContainer.current) tickerContainer.current.innerHTML = '';
      if (chartContainer.current) chartContainer.current.innerHTML = '';
      if (screenerContainer.current) screenerContainer.current.innerHTML = '';
      if (technicalContainer.current) technicalContainer.current.innerHTML = '';
      if (heatmapContainer.current) heatmapContainer.current.innerHTML = '';
    }
  }, [theme, tvTheme]);

  return (
    <div key={tvTheme} className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto flex flex-col pb-24">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/20 rounded-lg">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Live <span className="text-primary glow-cyan">Forex Market</span></h2>
        </div>
        <p className="text-muted-foreground">Monitor real-time, original global 4x exchange rates, heatmaps, and technical signals.</p>
      </motion.div>

      {/* Ticker Tape - Fixed clipping by removing adaptive mode and using React Key for unmount cleanup */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full glass-panel rounded-lg overflow-hidden border border-border shadow-sm block relative z-10"
      >
        <div className="tradingview-widget-container" ref={tickerContainer}>
          <div className="tradingview-widget-container__widget"></div>
        </div>
      </motion.div>

      {/* Row 1: Chart & Cross Rates */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:min-h-[600px]">
        {/* Main Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="xl:col-span-2 glass-panel rounded-xl overflow-hidden shadow-lg border border-border min-h-[400px] relative"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 z-10"></div>
          <div className="w-full h-full relative z-0" id="tradingview_widget" ref={chartContainer}></div>
        </motion.div>

        {/* Forex Cross Rates */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-panel rounded-xl overflow-hidden shadow-lg border border-border min-h-[400px] flex flex-col relative"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>
          <div className="p-4 border-b border-border/50 bg-muted/20 flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm w-full">Cross Rates Matrix</h3>
          </div>
          <div className="w-full flex-1 p-1" ref={screenerContainer}></div>
        </motion.div>
      </div>

      {/* Row 2: Heatmap & Technicals */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:min-h-[450px]">
        {/* Forex Heatmap */}
         <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="xl:col-span-2 glass-panel rounded-xl overflow-hidden shadow-lg border border-border min-h-[400px] flex flex-col relative bg-muted/5"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent opacity-50"></div>
           <div className="p-4 border-b border-border/50 bg-muted/20 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-green-400" />
            <h3 className="font-semibold text-sm w-full">Global Forex Heatmap</h3>
          </div>
          <div className="w-full flex-1 p-1" ref={heatmapContainer}></div>
        </motion.div>

        {/* Technical Analysis Gauge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-panel rounded-xl overflow-hidden shadow-lg border border-border min-h-[400px] flex flex-col relative bg-muted/5"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>
          <div className="p-4 border-b border-border/50 bg-muted/20 flex items-center gap-2">
            <Target className="w-4 h-4 text-purple-400" />
            <h3 className="font-semibold text-sm w-full">EUR/USD Signals</h3>
          </div>
          <div className="w-full flex-1 p-1" ref={technicalContainer}></div>
        </motion.div>
      </div>
    </div>
  );
}
