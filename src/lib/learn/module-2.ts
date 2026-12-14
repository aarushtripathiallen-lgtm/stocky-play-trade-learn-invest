import type { LearningModule } from "./types";

export const MODULE_2: LearningModule = {
  id: 2,
  title: "Understanding Stock Prices and Charts",
  blurb: "Read price data, candlesticks, volume, trends and the indicators traders actually watch.",
  difficulty: "Beginner",
  quizLevel: "novice",
  lessons: [
    {
      slug: "understanding-stock-prices",
      title: "Understanding Stock Prices",
      difficulty: "Beginner",
      minutes: 5,
      intro:
        "The price you see on a screen is a snapshot of constant negotiation. This lesson explains the last traded price, the bid–ask spread, and why the price you receive can differ from the price you saw.",
      sections: [
        {
          heading: "The last traded price and the order book",
          body: "The headline price on any stock is the last traded price (LTP) — the price at which the most recent transaction occurred. Around it sits the order book: a queue of buy orders (bids) below the price and sell orders (asks) above it. The highest bid and lowest ask show what real buyers and sellers are offering right now, and market depth shows how many shares sit at each level.",
        },
        {
          heading: "The bid–ask spread",
          body: "The gap between the best bid and the best ask is the spread. Actively traded stocks often have a spread of a few paise; thinly traded small caps can have spreads of several rupees, meaning you lose value simply crossing it. A wide spread is itself information: fewer participants are willing to trade this stock, so entering and exiting costs more.",
        },
        {
          heading: "Why your fill price can differ",
          body: "Prices move continuously, so between the moment you click buy and the moment your order matches, the price can shift — more so with market orders or in volatile sessions. Exchanges also impose circuit limits, daily bands beyond which trading in a stock is halted or restricted, to curb extreme one-day moves. Using limit orders, as covered in Module 1, keeps this slippage under your control.",
        },
      ],
      facts: [
        { label: "LTP", value: "Last traded price — the most recent transaction" },
        { label: "Bid", value: "The highest price buyers currently offer" },
        { label: "Ask", value: "The lowest price sellers currently accept" },
        { label: "Spread", value: "Ask minus bid; wider means costlier to trade" },
        { label: "Circuit limit", value: "Exchange-imposed daily price band" },
      ],
      example: {
        title: "Reading an order book",
        body: "A stock shows bids at ₹99.95 and asks at ₹100.05, with 5,000 shares at each level. A market buy order fills near ₹100.05. In a small cap, the same order might face asks at ₹102 — an instant 2% cost before the trade even begins.",
      },
      takeaways: [
        "Screen prices are the last trade, not a promise of your fill price.",
        "The bid–ask spread is a real, recurring cost of trading.",
        "Illiquid stocks hide wider spreads and shallower depth.",
        "Circuit limits exist to pause extreme single-day moves.",
      ],
    },
    {
      slug: "ohlc-explained",
      title: "Open, High, Low and Close (OHLC)",
      difficulty: "Beginner",
      minutes: 5,
      intro:
        "Every chart is built from four numbers per period: Open, High, Low and Close. This lesson shows what each represents and which one traders care about most.",
      sections: [
        {
          heading: "The four numbers",
          body: "For any chosen period — a day, a week, an hour — the Open is the first traded price, the High and Low are the extremes reached, and the Close is the final price when the period ends. Together they are written as OHLC. A daily candle for Reliance or any other stock condenses lakhs of individual transactions into these four figures, which is what makes charts readable at all.",
        },
        {
          heading: "Why the close matters most",
          body: "The close is the consensus price after a full session of information and negotiation, and most indicators, returns and news references are computed from closes. A stock that opened at ₹500, spiked to ₹540 and closed at ₹505 tells a different story than one closing at ₹535 — the same high, a very different outcome. Analysts also compare today's open with yesterday's close to detect gaps.",
        },
        {
          heading: "Gaps: when prices jump",
          body: "A gap occurs when a stock opens notably above or below the previous close, usually overnight news or earnings. A gap up means demand arrived before trading resumed; a gap down means selling pressure did. Gaps matter practically because anyone using stop-losses can be filled far beyond their intended price when a stock gaps through it — a real risk the risk-management module revisits.",
        },
      ],
      facts: [
        { label: "O", value: "First traded price of the period" },
        { label: "H / L", value: "Highest and lowest prices traded in the period" },
        { label: "C", value: "Final price; the basis of most indicators and returns" },
        { label: "Gap", value: "Open significantly away from the previous close" },
      ],
      example: {
        title: "Same range, different story",
        body: "Stock A: O ₹500, H ₹540, L ₹495, C ₹535 — buyers dominated into the close. Stock B: O ₹538, H ₹540, L ₹495, C ₹500 — sellers dominated. Identical highs, opposite momentum, which candlesticks make visible at a glance.",
      },
      takeaways: [
        "OHLC compresses a whole period into four interpretable numbers.",
        "The close carries the most weight in analysis and reporting.",
        "Compare today's open with yesterday's close to spot gaps.",
        "Gaps can push fills beyond planned stop-loss levels.",
      ],
    },
    {
      slug: "candlestick-charts",
      title: "Candlestick Charts",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "Candlesticks turn OHLC data into pictures of who won each session — buyers or sellers. This lesson teaches the anatomy of a candle and the meaning of widely cited single-candle patterns.",
      sections: [
        {
          heading: "Anatomy of a candle",
          body: "Each candle has a body spanning open to close, and wicks (shadows) reaching to the high and low. A green (or hollow) candle closes above its open — buyers controlled the session; a red (or filled) candle closes below its open — sellers did. A long body means decisive movement; a small body with long wicks means the session was fought and neither side clearly won.",
        },
        {
          heading: "Wicks tell the intraday story",
          body: "A long lower wick with a small body near the top means the price fell sharply but buyers pushed it back up by the close — evidence of demand absorbing supply. A long upper wick means rallies were sold into. These shapes are why candlesticks carry more information than a simple line chart of closes.",
        },
        {
          heading: "Common single-candle patterns — with caution",
          body: "A doji (open nearly equal to close) signals indecision. A hammer — small body, long lower wick, appearing after a decline — hints buyers stepped in. A shooting star — small body, long upper wick after a rise — hints rallies are being sold. An engulfing candle fully swallows the previous candle's body, suggesting a momentum shift. Treat all patterns as hints that gain meaning only with context: the prevailing trend, volume, and confirmation from the next session. No pattern predicts with certainty.",
        },
      ],
      facts: [
        { label: "Body", value: "Open-to-close range; colour shows who won" },
        { label: "Wicks", value: "High–low extremes; rejected prices" },
        { label: "Doji", value: "Indecision — open ≈ close" },
        { label: "Hammer", value: "Long lower wick after a decline; possible demand" },
        { label: "Confirmation", value: "Patterns require trend context and follow-through" },
      ],
      example: {
        title: "A hammer after a fall",
        body: "A stock in a two-week decline prints a candle: open ₹410, low ₹385, close ₹415. Sellers pushed it down 6% intraday, yet buyers returned it above the open by close. If the next candle closes higher on above-average volume, the hammer has confirmation — still a probability, not a certainty.",
      },
      takeaways: [
        "Candles show open, close, high and low in one glance.",
        "Body size and colour reveal conviction; wicks reveal rejected prices.",
        "Popular patterns are hints, not predictions — demand confirmation.",
        "The same candle means different things depending on the trend around it.",
      ],
    },
    {
      slug: "trading-volume",
      title: "Trading Volume",
      difficulty: "Intermediate",
      minutes: 5,
      intro:
        "Price tells you what happened; volume tells you how much conviction stood behind it. This lesson shows how volume confirms or questions price movement.",
      sections: [
        {
          heading: "What volume measures",
          body: "Volume is the number of shares traded in a period (exchanges also report traded value in rupees). High volume means broad participation; low volume means few traders are active. Volume is typically drawn as bars beneath the price chart, making it easy to compare conviction across sessions.",
        },
        {
          heading: "Volume as confirmation",
          body: "A price move on high volume is more meaningful than the same move on thin volume, because many participants acted on the new information. A breakout above resistance backed by unusually high volume suggests genuine demand; the same breakout on quiet volume often fails and reverses — a 'fakeout'. Similarly, rising prices on steadily falling volume suggest the trend is running out of participants.",
        },
        {
          heading: "Volume spikes and quiet corners",
          body: "Abnormal spikes usually coincide with earnings, news, block deals or index changes. Sustained declines on negligible volume, by contrast, may simply reflect an absence of buyers rather than active panic — but thin stocks carry their own danger: a modest sell order can knock the price down several percent when nobody is bidding. Always check typical daily volume before trading a less-followed stock.",
        },
      ],
      facts: [
        { label: "Volume", value: "Shares traded in the period (value = rupee turnover)" },
        { label: "Confirmed move", value: "Price move on above-average volume" },
        { label: "Suspect move", value: "Move on below-average volume; often reverses" },
        { label: "Volume spike", value: "Usually news, earnings or block-deal driven" },
      ],
      example: {
        title: "Two breakouts, one survives",
        body: "Stock X breaks above ₹300 on triple its normal volume and holds the level. Stock Y breaks above ₹300 on half its normal volume and slides back below within two days. The price pattern was identical; volume told you which move had real participants behind it.",
      },
      takeaways: [
        "Volume measures participation behind a price move.",
        "High volume confirms; low volume warns.",
        "Breakouts without volume frequently fail.",
        "Thinly traded stocks are both hard to exit and easy to move.",
      ],
    },
    {
      slug: "trends-support-resistance",
      title: "Trends, Support and Resistance",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "Markets move in patterns of highs and lows. This lesson defines trends and explains the price levels where traders expect reactions — and why those expectations are tendencies, not laws.",
      sections: [
        {
          heading: "Defining a trend",
          body: "An uptrend is a sequence of higher highs and higher lows; a downtrend is lower highs and lower lows; anything in between is a range or sideways market. 'The trend is your friend' reflects a practical bias: trading in the direction of the prevailing trend aligns you with the dominant flow, while fighting it demands exceptional evidence and discipline.",
        },
        {
          heading: "Support: where buyers reappear",
          body: "Support is a price zone where a falling stock has repeatedly found buyers. Psychologically, investors who missed buying earlier buy the dip; previous buyers defend their cost; short-sellers take profit. Support is rarely one exact number — treat it as a zone, because the exact level varies slightly each time it is tested.",
        },
        {
          heading: "Resistance and breakouts",
          body: "Resistance is the mirror image: a zone where rising prices have repeatedly found sellers — earlier buyers taking profit, or holders waiting to exit at break-even. A breakout occurs when price pushes decisively through such a zone, ideally with rising volume, and the old resistance can then act as new support. Beware false breaks, where price pokes through and snaps back; confirmation from volume and a follow-through session reduces, but never removes, that risk.",
        },
      ],
      facts: [
        { label: "Uptrend", value: "Higher highs and higher lows" },
        { label: "Downtrend", value: "Lower highs and lower lows" },
        { label: "Support", value: "Zone where falling prices historically found buyers" },
        { label: "Resistance", value: "Zone where rising prices historically found sellers" },
        { label: "Breakout", value: "Decisive move through a zone, ideally on rising volume" },
      ],
      example: {
        title: "A level holding three times",
        body: "A stock has bounced off ₹250 three times in six months — ₹250 is clear support. It stalls near ₹300 twice — resistance. When it finally closes above ₹300 on strong volume, traders watch whether pullbacks now find support near ₹300, the old ceiling becoming a floor.",
      },
      takeaways: [
        "Trends are defined by the pattern of highs and lows.",
        "Support and resistance are zones of buyer and seller memory.",
        "Breakouts need volume and follow-through to be trusted.",
        "These are tendencies about crowd behaviour, never guarantees.",
      ],
    },
    {
      slug: "moving-averages",
      title: "Moving Averages",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "Moving averages smooth daily noise into a readable line. This lesson covers simple and exponential averages, the widely watched periods, and the honest limits of lagging tools.",
      sections: [
        {
          heading: "What an average of prices reveals",
          body: "A simple moving average (SMA) is the mean of closing prices over N periods, recomputed each day. A 50-day SMA, for example, is the average of the last 50 closes. Because it averages many days, it filters single-day noise and shows the underlying direction. The exponential moving average (EMA) weights recent prices more heavily, so it turns sooner when momentum changes.",
        },
        {
          heading: "The widely watched periods",
          body: "Traders commonly watch the 20-day (short-term), 50-day (medium-term) and 200-day (long-term) averages. Price above a rising long-term average is conventionally read as a healthy uptrend; price below a falling one as a downtrend. Two famous signals: the golden cross, when the 50-day SMA crosses above the 200-day SMA, and the death cross, when it crosses below — both are trend-change hints, not oracles.",
        },
        {
          heading: "The lag is the trade-off",
          body: "Every moving average is built from past prices, so it always lags the turn it eventually signals. In long, steady trends, averages keep you in; in choppy, sideways markets, the same averages generate whipsaw after whipsaw. Use them to frame context and discipline, not as standalone buy buttons — ideally alongside volume, support levels and fundamental context.",
        },
      ],
      facts: [
        { label: "SMA", value: "Equal-weighted average of the last N closes" },
        { label: "EMA", value: "Recent prices weighted more; reacts faster" },
        { label: "20 / 50 / 200", value: "Common short-, medium- and long-term windows" },
        { label: "Golden cross", value: "50-day SMA crossing above the 200-day SMA" },
        { label: "Limitation", value: "All moving averages lag price turns" },
      ],
      example: {
        title: "Smoothing a choppy month",
        body: "A stock closes at 100, 94, 103, 92, 105, 90 over six sessions — noisy. The 5-day SMA glides from about 99 to 96, revealing that beneath the swings the short-term drift is down. Each individual day lied; the average summarised.",
      },
      takeaways: [
        "Moving averages turn noisy closes into one direction line.",
        "EMAs react faster than SMAs because they weight recent prices.",
        "The 20/50/200-day trio is the most watched combination.",
        "They lag by construction; expect whipsaws in sideways markets.",
      ],
    },
    {
      slug: "rsi-and-macd",
      title: "RSI and MACD",
      difficulty: "Intermediate",
      minutes: 7,
      intro:
        "RSI and MACD are the two most cited momentum indicators. This lesson explains what each computes, how practitioners read them, and where both reliably mislead.",
      sections: [
        {
          heading: "RSI: a speedometer of momentum",
          body: "The Relative Strength Index compares average gains to average losses over a period — 14 bars by default — producing a value between 0 and 100. Readings above 70 are conventionally called overbought and below 30 oversold, hinting a move may be stretched. Crucially, RSI can stay above 70 for weeks in a powerful uptrend, so 'overbought' is not a sell signal by itself.",
        },
        {
          heading: "Divergence: when momentum disagrees with price",
          body: "A divergence appears when price and RSI tell different stories — for example, price makes a new low while RSI makes a higher low (bullish divergence), showing downward momentum is fading. Divergences are among the most useful readings the indicator offers, though they can persist longer than expected before price turns.",
        },
        {
          heading: "MACD: two averages, one signal",
          body: "The Moving Average Convergence Divergence indicator is built from EMAs: the MACD line is the 12-period EMA minus the 26-period EMA; the signal line is a 9-period EMA of that line; the histogram plots their difference. A MACD line crossing above the signal line hints at building bullish momentum; below, bearish. Because both RSI and MACD derive from past prices, both lag — treat crossovers and extremes as evidence to weigh with trend, volume and fundamentals, never as automatic orders.",
        },
      ],
      facts: [
        { label: "RSI", value: "0–100 momentum score; 14-period default" },
        { label: "RSI extremes", value: "Above 70 overbought; below 30 oversold" },
        { label: "MACD line", value: "12-period EMA minus 26-period EMA" },
        { label: "Signal line", value: "9-period EMA of the MACD line" },
        { label: "Shared limit", value: "Both lag; both mislead in sideways markets" },
      ],
      example: {
        title: "An overbought stock that kept rising",
        body: "A stock in a strong uptrend held RSI above 70 for three weeks while gaining 18%. Traders who sold purely because 'RSI is overbought' exited a healthy trend. The reading flagged stretched momentum — direction still belonged to the trend.",
      },
      takeaways: [
        "RSI scores momentum speed on a 0–100 scale.",
        "Overbought can stay overbought in strong trends.",
        "Divergences signal fading momentum before price turns.",
        "MACD crossovers hint momentum shifts; both indicators lag.",
      ],
    },
  ],
};
