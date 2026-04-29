from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
from datetime import datetime
import xml.etree.ElementTree as ET
from urllib.parse import quote

app = Flask(__name__)
CORS(app)

API_KEY = "7RN8O25L2SSPYGZB"

POWER_BI_URL = "PASTE_YOUR_POWER_BI_STREAMING_DATASET_URL_HERE"

stock_symbols = {
    "tesla": {"name": "Tesla Inc.", "symbol": "TSLA", "currency": "USD"},
    "oracle": {"name": "Oracle Corporation", "symbol": "ORCL", "currency": "USD"},
    "accenture": {"name": "Accenture plc", "symbol": "ACN", "currency": "USD"},
    "hal": {"name": "Hindustan Aeronautics Ltd", "symbol": "HAL.BSE", "currency": "INR"},
    "google": {"name": "Alphabet Inc.", "symbol": "GOOGL", "currency": "USD"},
    "amazon": {"name": "Amazon.com Inc.", "symbol": "AMZN", "currency": "USD"},
    "apple": {"name": "Apple Inc.", "symbol": "AAPL", "currency": "USD"},
    "microsoft": {"name": "Microsoft Corporation", "symbol": "MSFT", "currency": "USD"}
}

@app.route("/")
def home():
    return "Python Flask Server is Running"

def send_to_powerbi(stock):
    try:
        if POWER_BI_URL == "PASTE_YOUR_POWER_BI_STREAMING_DATASET_URL_HERE":
            return

        row = [{
            "name": stock["name"],
            "symbol": stock["symbol"],
            "price": float(stock["price"]),
            "currency": stock["currency"],
            "time": datetime.now().isoformat()
        }]

        requests.post(POWER_BI_URL, json=row)
    except Exception as e:
        print("Power BI error:", e)

@app.route("/stock")
def get_stock():
    keyword = request.args.get("name", "").lower().strip()

    if keyword == "":
        return jsonify({"error": "Enter company name"})

    if keyword not in stock_symbols:
        return jsonify({"error": "Stock not found"})

    stock_info = stock_symbols[keyword]
    symbol = stock_info["symbol"]

    url = f"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={symbol}&apikey={API_KEY}"

    try:
        response = requests.get(url, timeout=10)
        data = response.json()

        quote_data = data.get("Global Quote", {})

        if "05. price" not in quote_data:
            return jsonify({"error": "API limit reached. Wait 1 minute and try again."})

        stock_result = {
            "name": stock_info["name"],
            "symbol": symbol,
            "price": quote_data["05. price"],
            "currency": stock_info["currency"],
            "source": "live"
        }

        send_to_powerbi(stock_result)
        return jsonify(stock_result)

    except Exception as e:
        print("Error:", e)
        return jsonify({"error": "Server error"})

@app.route("/news")
def get_news():
    topic = request.args.get("topic", "crypto stock finance")
    url = f"https://news.google.com/rss/search?q={quote(topic)}&hl=en-IN&gl=IN&ceid=IN:en"

    try:
        response = requests.get(url, timeout=10)
        root = ET.fromstring(response.content)

        news_list = []

        for item in root.findall(".//item")[:12]:
            title = item.find("title").text if item.find("title") is not None else "No title"
            link = item.find("link").text if item.find("link") is not None else "#"
            date = item.find("pubDate").text if item.find("pubDate") is not None else "No date"

            news_list.append({
                "title": title,
                "link": link,
                "date": date
            })

        return jsonify(news_list)

    except Exception as e:
        print("News error:", e)
        return jsonify([])

if __name__ == "__main__":
    app.run(debug=True)