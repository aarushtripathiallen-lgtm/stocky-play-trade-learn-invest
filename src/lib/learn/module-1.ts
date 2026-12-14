import type { LearningModule } from "./types";

export const MODULE_1: LearningModule = {
  id: 1,
  title: "Stock Market Fundamentals",
  blurb:
    "What markets are, how shares work, where companies list and how trading actually happens.",
  difficulty: "Beginner",
  quizLevel: "novice",
  lessons: [
    {
      slug: "what-is-the-stock-market",
      title: "What Is the Stock Market?",
      difficulty: "Beginner",
      minutes: 5,
      intro:
        "Before trading a single rupee, it helps to know what the stock market really is: a regulated marketplace where small pieces of companies change hands every day. This lesson builds that foundation.",
      sections: [
        {
          heading: "A marketplace of ownership",
          body: "A stock market is an organised, regulated venue where shares — small units of ownership in companies — are bought and sold. When you own a share, you own a real slice of that business: its factories, brands, profits and future. The two largest Indian venues are the National Stock Exchange (NSE) and the BSE. Exchanges do not set prices themselves; they simply match buyers with sellers transparently.",
        },
        {
          heading: "Why companies list and people invest",
          body: "Companies list their shares to raise money for growth — building plants, hiring, or entering new markets — without taking on more bank debt. Investors participate because ownership can reward them in two ways: the share price may rise over time (capital appreciation) and profitable companies may share profits as dividends. Neither is guaranteed, which is exactly why education matters before investing.",
        },
        {
          heading: "Why prices move every second",
          body: "Share prices are set by supply and demand. If more people want to buy a stock than sell it, the price is pushed up; if sellers dominate, it falls. Demand reacts to earnings results, interest rates, news headlines, government policy and simple sentiment. Some of these reasons are substantial, others are noise — learning to tell the difference is a skill you will build across this curriculum.",
        },
      ],
      facts: [
        { label: "Buyers outnumber sellers", value: "Price tends to rise" },
        { label: "Sellers outnumber buyers", value: "Price tends to fall" },
        { label: "Regulator in India", value: "SEBI (Securities and Exchange Board of India)" },
        { label: "Major Indian exchanges", value: "NSE and BSE" },
      ],
      example: {
        title: "A day in the market",
        body: "Suppose a software company announces quarterly profit 20% above expectations. Investors rush to buy, demand exceeds supply, and the price gaps up at open. A rival missing its targets sees the opposite. Same market, opposite reactions — both driven by new information.",
      },
      takeaways: [
        "A share is real fractional ownership of a company, not a lottery ticket.",
        "Exchanges match buyers and sellers; supply and demand set prices.",
        "Prices respond to earnings, rates, news and sentiment — not all of it is meaningful.",
        "Investing rewards patience, not urgency; nothing about a share is guaranteed.",
      ],
    },
    {
      slug: "how-stocks-and-shares-work",
      title: "How Stocks and Shares Work",
      difficulty: "Beginner",
      minutes: 5,
      intro:
        "You will learn what you actually hold when you own a share, the two ways owners can benefit, and how a company's total value — its market capitalisation — is calculated.",
      sections: [
        {
          heading: "Ownership, split into units",
          body: "A company divides its ownership into millions or billions of shares. If a company has 100 crore shares and you hold 1,000, you own 0.0001% of it. Ownership brings rights: a claim on profits (often paid as dividends), the right to vote on key matters at shareholder meetings, and a claim on assets if the company is ever wound up. It also brings risk: if the business struggles badly, the value of your holding can fall substantially.",
        },
        {
          heading: "Two ways shareholders gain",
          body: "Shareholders benefit through capital appreciation — buying at ₹500 and later selling at ₹650 — and through dividends, where the company distributes part of its profit, often per share. Growth-focused companies frequently reinvest profits instead of paying dividends, which can still reward owners through a rising share price. Dividends are never guaranteed; boards can cut or pause them when profits fall.",
        },
        {
          heading: "From share price to company value",
          body: "Multiply the current share price by the total number of outstanding shares and you get the market capitalisation — the market's collective opinion of what the whole company is worth today. A ₹2,000 share price means little on its own; 2,000 rupees with only 1 crore shares is a small company, while the same price with 100 crore shares is a giant. This is why per-share numbers must always be read in context.",
        },
      ],
      facts: [
        { label: "Market capitalisation", value: "Share price × total outstanding shares" },
        {
          label: "Dividend",
          value: "A share of profit distributed to owners — optional and not guaranteed",
        },
        { label: "Shareholder rights", value: "Claim on profits and assets; voting rights" },
      ],
      example: {
        title: "Counting your slice",
        body: "A company has 50 crore shares trading at ₹400. Its market cap is ₹20,000 crore. You buy 200 shares for ₹80,000. If the company pays a ₹10 per-share dividend, you receive ₹2,000 — your proportional slice of the profit pool.",
      },
      takeaways: [
        "Shares are divisible ownership with profit claims and voting rights.",
        "Returns come from price appreciation and dividends; both can fail to appear.",
        "Market capitalisation, not share price alone, shows company size.",
        "Per-share figures only make sense alongside the total share count.",
      ],
    },
    {
      slug: "primary-vs-secondary-markets",
      title: "Primary and Secondary Markets",
      difficulty: "Beginner",
      minutes: 5,
      intro:
        "Every trade you place happens in one of two distinct markets. This lesson separates them clearly, because who receives the money is completely different in each.",
      sections: [
        {
          heading: "The primary market: money flows to the company",
          body: "The primary market is where securities are created and sold for the very first time. In an IPO (Initial Public Offering) or a follow-on offering, the issuing company receives the money directly and issues fresh shares to the buyers. Rights issues — where existing shareholders are offered new shares in proportion to their holding — also belong here. The company's balance sheet grows; investors' cash moves to the business.",
        },
        {
          heading: "The secondary market: money flows between investors",
          body: "Once shares are listed, all everyday trading — your buy and sell orders on NSE or BSE — happens in the secondary market. Here the company receives nothing; the money passes from one investor to another. Liquidity is the key benefit: because millions of participants trade daily, you can usually exit a position near the current market price. Without a liquid secondary market, few people would buy in the primary market at all.",
        },
        {
          heading: "Why the distinction matters to you",
          body: "Knowing which market you are in changes how you read information. An IPO application means evaluating a company that has never traded publicly — with prospectus disclosures but no price history. Secondary-market buying means evaluating a live, continuously priced stock. Valuation lessons later in this curriculum apply directly to the secondary market; IPO lessons apply to the primary one.",
        },
      ],
      facts: [
        {
          label: "Primary market",
          value: "Company issues new shares and receives the money (IPO, FPO, rights issue)",
        },
        { label: "Secondary market", value: "Investors trade existing shares among themselves" },
        {
          label: "Who benefits in secondary trades",
          value: "The selling investor — not the company",
        },
      ],
      example: {
        title: "Two very different purchases",
        body: "Asha applies for an IPO at the band of ₹950–975: her money goes to the company and she receives newly issued shares. A year later she sells some shares at ₹1,400 on NSE: the buyer pays her, and the company is untouched. First trade: primary. Second: secondary.",
      },
      takeaways: [
        "Primary market: fresh shares are issued and the company gets the money.",
        "Secondary market: existing shares trade investor-to-investor.",
        "Secondary-market liquidity is what makes listed shares practical to own.",
        "IPO evaluation and listed-stock evaluation use different information.",
      ],
    },
    {
      slug: "indian-exchanges-nse-bse-nifty-sensex",
      title: "NSE, BSE, NIFTY 50 and SENSEX",
      difficulty: "Beginner",
      minutes: 6,
      intro:
        "Indian market news revolves around four names: NSE, BSE, NIFTY 50 and SENSEX. This lesson explains what each one is and what it measures, so headlines finally read clearly.",
      sections: [
        {
          heading: "Two exchanges, one ecosystem",
          body: "The BSE (Bombay Stock Exchange), founded in 1875, is Asia's oldest stock exchange. The NSE (National Stock Exchange), which began electronic trading in 1994, is now India's largest by trading volume and introduced the screen-based system most brokers use today. Both are regulated by SEBI, and most large companies are listed on both, so the same share usually trades at nearly the same price on each.",
        },
        {
          heading: "Indices: the market's report cards",
          body: "An index is a curated basket of stocks that summarises how a segment of the market is performing. The NIFTY 50 tracks the 50 largest companies on the NSE; the SENSEX tracks 30 of the largest on the BSE. These are free-float market-cap weighted, meaning bigger and more widely held companies move the index more. When news says 'the market rose 1%', it means indices like these rose.",
        },
        {
          heading: "Beyond the headline indices",
          body: "Indices also slice the market by size and theme: NIFTY Next 50, NIFTY Midcap 150, NIFTY Smallcap 250, and sector indices such as NIFTY Bank and NIFTY IT. Fund managers are measured against these benchmarks, and index funds simply hold the index constituents. Understanding which index a fund or a headline refers to prevents a very common beginner confusion.",
        },
      ],
      facts: [
        { label: "BSE", value: "Asia's oldest exchange (1875); home of the SENSEX" },
        { label: "NSE", value: "India's largest exchange by volume; home of the NIFTY 50" },
        { label: "SENSEX", value: "30 large, well-established BSE-listed companies" },
        { label: "NIFTY 50", value: "50 large NSE-listed companies; India's benchmark index" },
        { label: "Regulator", value: "SEBI oversees both exchanges" },
      ],
      example: {
        title: "Reading a headline correctly",
        body: "'NIFTY slips 1.2% as IT stocks drag' means the basket of 50 large NSE companies fell 1.2%, led by technology shares. It does not mean every stock in India fell — smaller or unrelated companies may have risen that same day.",
      },
      takeaways: [
        "NSE and BSE are competing venues; most large stocks list on both.",
        "NIFTY 50 and SENSEX are baskets of large companies, not the whole market.",
        "Indices are market-cap weighted, so giants move them most.",
        "Sector and size indices let you measure specific slices of the market.",
      ],
    },
    {
      slug: "how-ipos-work",
      title: "How IPOs Work",
      difficulty: "Beginner",
      minutes: 6,
      intro:
        "An IPO is a private company's first public share sale. You will learn how the offering is structured, who gets allocated shares, and what happens on listing day.",
      sections: [
        {
          heading: "From private to public",
          body: "In an Initial Public Offering, a company offers shares to the public for the first time, using the primary market. It appoints investment banks as book-running lead managers, files a prospectus with SEBI containing audited financials, risk factors and the purpose of raising funds, then announces a price band. Investors bid within the band during a multi-day window — this process is called book building.",
        },
        {
          heading: "Who gets shares, and how much",
          body: "The offering is split into reserved portions: Qualified Institutional Buyers (QIBs), Non-Institutional Investors (HNIs and corporates), and retail investors, with a portion often earmarked for employees. Retail applications are made in lots — a fixed minimum number of shares — and money is blocked in an ASBA-style mechanism rather than deducted upfront. If the issue is oversubscribed, allocation happens by a systematised allotment process rather than first-come-first-served.",
        },
        {
          heading: "Listing day and what it really means",
          body: "After allotment, the shares begin trading on the exchange. A price above the issue band is a 'premium listing'; below it, a 'discount listing'. First-day moves reflect demand imbalances as much as long-term value — heavily subscribed issues often open higher, but studies of IPO cohorts show mixed long-term outcomes. A disciplined investor reads the prospectus, checks the fundamentals and avoids applying just because an issue is 'hot'.",
        },
      ],
      facts: [
        {
          label: "Purpose of the prospectus",
          value: "Full disclosure: financials, risks, and use of funds",
        },
        { label: "Price discovery", value: "Book building within an announced price band" },
        { label: "Retail application", value: "In fixed lots; funds blocked, not debited upfront" },
        {
          label: "Oversubscription",
          value: "Allotment may be proportionate or lottery-based, not first-come",
        },
      ],
      example: {
        title: "Following one IPO",
        body: "A company files its prospectus, sets a ₹400–420 band, and is subscribed 40 times overall. You apply for one lot of 35 shares at ₹420. Funds are blocked, then released if you receive no allotment. On listing day the stock opens at ₹505 — a premium driven by strong demand, which the company's future results must now justify.",
      },
      takeaways: [
        "An IPO raises fresh money for the company in the primary market.",
        "Book building lets the market discover the final issue price.",
        "Allotment is systematic when oversubscribed — applying fast does not help.",
        "Listing-day premiums reflect demand, not guaranteed long-term value.",
      ],
    },
    {
      slug: "trading-and-demat-accounts",
      title: "Trading and Demat Accounts",
      difficulty: "Beginner",
      minutes: 5,
      intro:
        "To act on everything you learn, you need the right account structure. This lesson explains demat and trading accounts, how orders settle, and the basic order types.",
      sections: [
        {
          heading: "The two accounts, and the broker between them",
          body: "A demat (dematerialised) account holds your securities electronically — shares, ETFs, bonds — the way a bank account holds money. A trading account is the gateway used to place buy and sell orders on an exchange. Both are opened through a SEBI-registered broker, who routes your orders to the exchange and reports your holdings and transactions. Your shares never sit with a paper certificate anymore; they exist as electronic records.",
        },
        {
          heading: "How a trade settles",
          body: "When you buy, the exchange matches your order with a seller, and settlement transfers the shares into your demat account and the money out of yours — in India, typically on a T+1 cycle, meaning the next trading day. Until settlement completes you do not yet hold the shares formally. Charges typically include brokerage, exchange transaction charges, SEBI fees, stamp duty and taxes such as STT.",
        },
        {
          heading: "Basic order types",
          body: "A market order buys or sells immediately at the best available price — fast, but the exact fill price can differ from the last quote, especially in thinly traded stocks. A limit order executes only at your specified price or better, giving price control but no execution guarantee. Beginners holding for the long term usually prefer limit orders for anything but the most liquid stocks, and should double-check every order before confirming.",
        },
      ],
      facts: [
        { label: "Demat account", value: "Holds securities electronically" },
        { label: "Trading account", value: "Places orders on the exchange via a broker" },
        { label: "Indian settlement cycle", value: "T+1 for most equity trades" },
        { label: "Market order", value: "Immediate execution, no price guarantee" },
        { label: "Limit order", value: "Executes only at your price or better" },
      ],
      example: {
        title: "One buy order, end to end",
        body: "You place a limit order to buy 10 shares at ₹1,005. The exchange matches a seller at ₹1,004, so you save ₹10. On T+1 the shares appear in your demat account, the money leaves yours, and your broker's contract note lists every fee involved.",
      },
      takeaways: [
        "Demat holds securities; the trading account moves orders.",
        "Brokers are SEBI-registered intermediaries, not owners of your shares.",
        "Indian equity trades typically settle on T+1.",
        "Market orders buy speed; limit orders buy price control.",
      ],
    },
  ],
};
