let cryptoData = [];
let cryptoInterval = null;

let priceChartObj = null;
let marketChartObj = null;
let pieChartObj = null;

let selectedCoin = "all";

const cryptoURL =
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,ripple,solana,dogecoin,cardano,litecoin,polkadot";

function login() {
    let u = document.getElementById("username").value;
    let p = document.getElementById("password").value;

    if (u === "admin" && p === "1234") {
        localStorage.setItem("loggedIn", "true");
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboardPage").style.display = "block";
        startAutoUpdates();
    } else {
        alert("Invalid username or password");
    }
}

function logout() {
    localStorage.removeItem("loggedIn");
    if (cryptoInterval) clearInterval(cryptoInterval);

    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
}

function hideAllPages() {
    document.getElementById("mainDashboard").style.display = "none";
    document.getElementById("converterPage").style.display = "none";
    document.getElementById("analyticsPage").style.display = "none";
    document.getElementById("newsPage").style.display = "none";
}

function showDashboard() {
    hideAllPages();
    document.getElementById("mainDashboard").style.display = "block";
}

function showConverter() {
    hideAllPages();
    document.getElementById("converterPage").style.display = "block";
}

function showAnalytics() {
    hideAllPages();
    document.getElementById("analyticsPage").style.display = "block";
    getCryptoPrices();
}

function showNews() {
    hideAllPages();
    document.getElementById("newsPage").style.display = "block";
    loadNews("crypto stock finance");
}

function toggleTheme() {
    document.body.classList.toggle("light-mode");
}

async function getCryptoPrices() {
    const container = document.getElementById("crypto-container");

    const backupData = [
        { id:"bitcoin", name:"Bitcoin", current_price:77221, market_cap_rank:1, market_cap:1545960000000, total_volume:34170000000, high_24h:77343, low_24h:75706 },
        { id:"ethereum", name:"Ethereum", current_price:2324.91, market_cap_rank:2, market_cap:280570000000, total_volume:13410000000, high_24h:2336.29, low_24h:2263.65 },
        { id:"ripple", name:"XRP", current_price:1.39, market_cap_rank:4, market_cap:85960000000, total_volume:1700000000, high_24h:1.40, low_24h:1.37 },
        { id:"solana", name:"Solana", current_price:84.85, market_cap_rank:7, market_cap:48880000000, total_volume:2500000000, high_24h:84.95, low_24h:83.05 },
        { id:"dogecoin", name:"Dogecoin", current_price:0.101667, market_cap_rank:10, market_cap:15660000000, total_volume:1650000000, high_24h:0.10233, low_24h:0.098145 },
        { id:"cardano", name:"Cardano", current_price:0.249316, market_cap_rank:15, market_cap:9220000000, total_volume:280000000, high_24h:0.249888, low_24h:0.244772 },
        { id:"litecoin", name:"Litecoin", current_price:55.94, market_cap_rank:25, market_cap:4310000000, total_volume:270000000, high_24h:56.01, low_24h:54.8 },
        { id:"polkadot", name:"Polkadot", current_price:1.24, market_cap_rank:43, market_cap:2090000000, total_volume:120000000, high_24h:1.25, low_24h:1.22 }
    ];

    try {
        if (container.innerHTML.trim() === "") {
            container.innerHTML = "<div class='spinner'></div><p class='loading'>Loading crypto...</p>";
        }

        let res = await fetch(cryptoURL);

        if (!res.ok) {
            throw new Error("API failed");
        }

        cryptoData = await res.json();

    } catch {
        cryptoData = backupData;
    }

    displayCrypto(cryptoData);

    if (document.getElementById("analyticsPage").style.display === "block") {
        loadCharts();
    }
}

function displayCrypto(data) {
    const container = document.getElementById("crypto-container");
    container.innerHTML = "";

    data.forEach((coin, index) => {
        container.innerHTML += `
            <div class="card">
                <h2>${coin.name}</h2>
                <p class="price">Price: $${coin.current_price}</p>
                <p class="rank">Rank: #${coin.market_cap_rank}</p>
                <p class="market-cap">Market Cap: $${(coin.market_cap / 1e9).toFixed(2)}B</p>
                <p class="volume">Volume: $${(coin.total_volume / 1e9).toFixed(2)}B</p>
                <p class="high">24h High: $${coin.high_24h}</p>
                <p class="low">24h Low: $${coin.low_24h}</p>

                <input type="number" id="usd-${index}" value="${coin.current_price}">
                <button class="convert-card-btn" onclick="convertInsideCard(${index})">
                    Convert Currency
                </button>
                <p id="result-${index}" class="card-result"></p>
            </div>
        `;
    });
}

function searchCrypto() {
    let value = document.getElementById("searchBox").value.toLowerCase();

    let filtered = cryptoData.filter(coin =>
        coin.name.toLowerCase().includes(value)
    );

    displayCrypto(filtered);
}

async function convertInsideCard(index) {
    let usd = document.getElementById(`usd-${index}`).value;
    let result = document.getElementById(`result-${index}`);

    if (usd === "" || usd <= 0) {
        result.innerHTML = "Please enter valid USD amount";
        return;
    }

    try {
        let res = await fetch("https://api.exchangerate-api.com/v4/latest/USD");
        let data = await res.json();
        let inr = usd * data.rates.INR;

        result.innerHTML = `$${usd} = ₹ ${inr.toLocaleString("en-IN")}`;
    } catch {
        let inr = usd * 83;
        result.innerHTML = `$${usd} = ₹ ${inr.toLocaleString("en-IN")} <br><small>Backup rate used</small>`;
    }
}

async function convertCurrency() {
    let usd = document.getElementById("usdAmount").value;
    let result = document.getElementById("conversionResult");

    if (usd === "" || usd <= 0) {
        result.innerHTML = "Please enter valid USD amount";
        return;
    }

    try {
        let res = await fetch("https://api.exchangerate-api.com/v4/latest/USD");
        let data = await res.json();
        let inr = usd * data.rates.INR;

        result.innerHTML = `$${usd} = ₹ ${inr.toLocaleString("en-IN")}`;
    } catch {
        let inr = usd * 83;
        result.innerHTML = `$${usd} = ₹ ${inr.toLocaleString("en-IN")} <br><small>Backup rate used</small>`;
    }
}

function searchLiveStock() {
    let keyword = document.getElementById("stockSearchBox").value.trim().toLowerCase();

    if (keyword === "") {
        document.getElementById("stock-container").innerHTML =
            "<p class='loading'>Enter company name</p>";
        return;
    }

    fetchStockData(keyword);
}

async function fetchStockData(keyword) {
    const container = document.getElementById("stock-container");
    container.innerHTML = "<div class='spinner'></div><p class='loading'>Loading live stock...</p>";

    try {
        let res = await fetch(`http://127.0.0.1:5000/stock?name=${keyword}`);
        let stock = await res.json();

        if (stock.error) {
            container.innerHTML = `<p class='loading'>${stock.error}</p>`;
            return;
        }

        container.innerHTML = `
            <div class="stock-card">
                <h2>${stock.name}</h2>
                <p>Symbol: ${stock.symbol}</p>
                <p class="stock-price">Price: ${stock.currency} ${stock.price}</p>
                <p style="color:lightgreen;">Live stock data from Python API</p>
            </div>
        `;
    } catch {
        container.innerHTML = "<p class='loading'>Python server not running</p>";
    }
}

async function loadNews(topic) {
    const container = document.getElementById("news-container");
    container.innerHTML = "<div class='spinner'></div><p class='loading'>Loading latest news...</p>";

    try {
        let res = await fetch(`http://127.0.0.1:5000/news?topic=${encodeURIComponent(topic)}`);
        let news = await res.json();

        container.innerHTML = "";

        if (!news || news.length === 0) {
            container.innerHTML = "<p class='loading'>No news found.</p>";
            return;
        }

        news.forEach(item => {
            container.innerHTML += `
                <div class="news-card">
                    <h3>${item.title}</h3>
                    <p>${item.date}</p>
                    <a href="${item.link}" target="_blank">Read More</a>
                </div>
            `;
        });
    } catch {
        container.innerHTML = "<p class='loading'>News loading failed. Start Python server.</p>";
    }
}

function startAutoUpdates() {
    getCryptoPrices();

    if (cryptoInterval) clearInterval(cryptoInterval);

    cryptoInterval = setInterval(() => {
        getCryptoPrices();
    }, 5000);
}

function loadCharts() {
    if (cryptoData.length === 0) {
        getCryptoPrices();
        return;
    }

    createTabs(cryptoData);

    let filteredData =
        selectedCoin === "all"
            ? cryptoData
            : cryptoData.filter(c => c.id === selectedCoin);

    updateKPIs(filteredData);
    updateTable(filteredData);
    drawCharts(filteredData);
}

function createTabs(data) {
    const tabs = document.getElementById("coinTabs");

    tabs.innerHTML = `
        <button class="${selectedCoin === "all" ? "active" : ""}" onclick="selectCoin('all')">
            All
        </button>
    `;

    data.forEach(coin => {
        tabs.innerHTML += `
            <button class="${selectedCoin === coin.id ? "active" : ""}" onclick="selectCoin('${coin.id}')">
                ${coin.name}
            </button>
        `;
    });
}

function selectCoin(id) {
    selectedCoin = id;
    loadCharts();
}

function updateKPIs(data) {
    let prices = data.map(c => c.current_price);
    let marketCaps = data.map(c => c.market_cap);

    document.getElementById("maxPrice").innerText = formatNumber(Math.max(...prices));
    document.getElementById("minPrice").innerText = formatNumber(Math.min(...prices));
    document.getElementById("sumMarketCap").innerText = formatBigNumber(marketCaps.reduce((a, b) => a + b, 0));
    document.getElementById("avgPrice").innerText = formatNumber(prices.reduce((a, b) => a + b, 0) / prices.length);
}

function updateTable(data) {
    const table = document.getElementById("cryptoTable");
    table.innerHTML = "";

    data.forEach(coin => {
        table.innerHTML += `
            <tr>
                <td>${coin.name}</td>
                <td>${coin.current_price}</td>
                <td>${coin.market_cap_rank}</td>
                <td>${coin.market_cap.toLocaleString()}</td>
                <td>${coin.total_volume.toLocaleString()}</td>
                <td>${coin.high_24h}</td>
                <td>${coin.low_24h}</td>
            </tr>
        `;
    });
}

function drawCharts(data) {
    let names = data.map(c => c.name);
    let prices = data.map(c => c.current_price);
    let marketCaps = data.map(c => c.market_cap);
    let volumes = data.map(c => c.total_volume);

    if (priceChartObj) priceChartObj.destroy();
    if (marketChartObj) marketChartObj.destroy();
    if (pieChartObj) pieChartObj.destroy();

    priceChartObj = new Chart(document.getElementById("priceChart"), {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Comparison Of Prices",
                data: prices,
                backgroundColor: "#f97316"
            }]
        },
        options: chartOptions()
    });

    marketChartObj = new Chart(document.getElementById("marketChart"), {
        type: "line",
        data: {
            labels: names,
            datasets: [{
                label: "Highest Market Cap",
                data: marketCaps,
                borderColor: "#f97316",
                backgroundColor: "rgba(249,115,22,0.5)",
                fill: true,
                tension: 0.4
            }]
        },
        options: chartOptions()
    });

    pieChartObj = new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels: names,
            datasets: [{
                label: "Volume Share",
                data: volumes,
                backgroundColor: [
                    "#f97316", "#3b82f6", "#22c55e", "#a855f7",
                    "#ef4444", "#eab308", "#06b6d4", "#6366f1"
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: {
                legend: {
                    position: "right",
                    labels: { color: "#f97316" }
                }
            }
        }
    });
}

function chartOptions() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
            legend: {
                labels: { color: "#f97316" }
            }
        },
        scales: {
            x: {
                ticks: { color: "#f97316" },
                grid: { color: "#111" }
            },
            y: {
                ticks: { color: "#f97316" },
                grid: { color: "#111" }
            }
        }
    };
}

function formatNumber(num) {
    if (num >= 1000) return (num / 1000).toFixed(2) + "K";
    return num.toFixed(2);
}

function formatBigNumber(num) {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + "T";
    if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
    return num.toLocaleString();
}

window.onload = function () {
    if (localStorage.getItem("loggedIn") === "true") {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboardPage").style.display = "block";
        startAutoUpdates();
    }
};