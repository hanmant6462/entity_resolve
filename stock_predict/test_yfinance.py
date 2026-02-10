import yfinance as yf

tickers = ["TATAMOTORS.NS", "RELIANCE.NS", "TATAMOTORS.BO", "AAPL"]

for ticker in tickers:
    print(f"\n--- Testing {ticker} ---")
    stock = yf.Ticker(ticker)
    try:
        hist = stock.history(period="1y")
        print(f"History (First 5 rows):\n{hist.head()}")
        print(f"History Shape: {hist.shape}")
        if hist.empty:
            print("History is empty!")
            # Try 1mo period just in case
            hist_short = stock.history(period="1mo")
            if not hist_short.empty:
                 print("Found data with period='1mo'")
            else:
                 print("Still empty with period='1mo'")
    except Exception as e:
        print(f"Error fetching history: {e}")

    try:
        info = stock.info
        keys = list(info.keys())
        if keys:
            print(f"Info keys (first 5): {keys[:5]}")
        else:
            print("Info is empty")
    except Exception as e:
        print(f"Error fetching info: {e}")
