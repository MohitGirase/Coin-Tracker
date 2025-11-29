let coinsData = [];

document.getElementById("sort-by-mkt-cap").addEventListener("click", () => {
  coinsData.sort((a,b) => b.market_cap - a.market_cap);
  renderTable(coinsData);
});

document.getElementById("sort-by-percentage").addEventListener("click", () => {
  coinsData.sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h);
  renderTable(coinsData);
});

function searchCoin() {
  const searchVal = document.getElementById("search").value.toLowerCase();
  const rows = document.querySelectorAll(".row");

  rows.forEach(row => {
    const name = row.querySelector(".name")?.textContent.toLowerCase() || "";
    const symbol = row.querySelector(".symbol")?.textContent.toLowerCase() || "";

    const match =
      searchVal === "" ||
      name.includes(searchVal) ||
      symbol.includes(searchVal);

    row.style.display = match ? "" : "none";
  });
}

document.getElementById("search").addEventListener("input", searchCoin);

const fmtCurrency = (n) => {
  if (n === null || n === undefined) return "-";
  return "$" + Number(n).toLocaleString(undefined, { maximumFractionDigits: n < 1000 ? 2 : 0 });
};

const fmtPercent = (p) => {
  if (p === null || p === undefined) return "-";
  return (p > 0 ? "+" : "") + Number(p).toFixed(2) + "%";
};

function renderTable(data){
  const table = document.getElementById('marketTable');
  table.innerHTML = "";  // important!!

  data.forEach(coin => {
      const row = document.createElement('div');
      row.className = 'row';

      row.innerHTML = `
        <div class="cell coin">
          <img src="${coin.image}" />
          <div class="meta">
            <div class="name">${coin.name}</div>
          </div>
        </div>

        <div class="cell symbol">${coin.symbol.toUpperCase()}</div>

        <div class="cell price">${fmtCurrency(coin.current_price)}</div>

        <div class="cell volume">${fmtCurrency(coin.total_volume)}</div>

        <div class="cell change ${coin.price_change_percentage_24h >= 0 ? "up" : "down"}">
          ${fmtPercent(coin.price_change_percentage_24h)}
        </div>

        <div class="cell mcap">Mkt Cap: ${fmtCurrency(coin.market_cap)}</div>
      `;

      table.appendChild(row);
  });

  searchCoin();   
}

async function init(){
  const apiUrl = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false';
  try {
    const resp = await fetch(apiUrl);
    if (!resp.ok) throw new Error('network');
    coinsData = await resp.json();
    renderTable(coinsData);
  } catch (e) {
    console.warn('Could not fetch live API, falling back to sampleData.', e);
    const resp = await fetch("data.json");
    coinsData = await resp.json();
    console.log('Sample data:', coinsData);
    renderTable(coinsData);
  }
};

init(); 