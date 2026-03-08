const BASE_URL = "https://open.er-api.com/v6/latest";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector(".convert-btn");
const swapBtn = document.querySelector(".swap-btn");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");
const amount = document.querySelector(".amount input");

for (let select of dropdowns) {
  for (let currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;
    if (select.name === "from" && currCode === "USD") {
      newOption.selected = "selected";
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = "selected";
    }
    select.append(newOption);
  }

  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
  });
}

const updateExchangeRate = async () => {
  let amtVal = Number.parseFloat(amount.value);
  if (Number.isNaN(amtVal) || amtVal < 1) {
    amtVal = 1;
    amount.value = "1";
  }

  try {
    btn.disabled = true;
    btn.innerText = "Loading...";
    msg.innerText = "Fetching exchange rate...";

    const URL = `${BASE_URL}/${fromCurr.value}`;
    let response = await fetch(URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    let data = await response.json();
    if (data?.result !== "success") {
      throw new Error("API returned failure");
    }

    const rate = data?.rates?.[toCurr.value];
    let finalAmount = Number(rate) * amtVal;

    if (typeof finalAmount !== "number") {
      throw new Error("Invalid response format");
    }

    msg.innerText = `${amtVal.toFixed(2)} ${fromCurr.value} = ${finalAmount.toFixed(2)} ${toCurr.value}`;
  } catch (error) {
    msg.innerText = "Unable to fetch exchange rate. Please try again.";
    console.error("Exchange rate fetch failed:", error);
  } finally {
    btn.disabled = false;
    btn.innerText = "Get Exchange Rate";
  }
};

const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode];
  let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
  let img = element.parentElement.querySelector("img");
  img.src = newSrc;
};

btn.addEventListener("click", (evt) => {
  evt.preventDefault();
  updateExchangeRate();
});

swapBtn.addEventListener("click", () => {
  const tempCode = fromCurr.value;
  fromCurr.value = toCurr.value;
  toCurr.value = tempCode;
  updateFlag(fromCurr);
  updateFlag(toCurr);
  updateExchangeRate();
});

amount.addEventListener("input", () => {
  if (amount.value === "" || Number.parseFloat(amount.value) < 1) {
    return;
  }
  updateExchangeRate();
});

fromCurr.addEventListener("change", updateExchangeRate);
toCurr.addEventListener("change", updateExchangeRate);

window.addEventListener("load", () => {
  updateExchangeRate();
});