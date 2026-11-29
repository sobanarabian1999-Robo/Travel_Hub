/* ===== GLOBAL DATA ===== */
let APP_DATA = null;

async function loadData() {
  try {
    const res = await fetch('data.json');
    APP_DATA = await res.json();
    initApp();
  } catch (e) {
    console.error('data.json load nahi hui:', e);
    alert('data.json file nahi mili. Same folder mein rakhein.');
  }
}

/* ===== INIT ===== */
function initApp() {
  // Theme Toggle
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeToggle.textContent = isDark ? '🌙 Dark Mode' : '☀️ Light Mode';
  });

  // Tabs Navigation
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('panel-' + tab.dataset.panel).classList.add('active');
    });
  });

  // Set Default Dates (Tomorrow & +4 Days)
  const today = new Date();
  const d1 = new Date(today); d1.setDate(d1.getDate() + 1);
  const d2 = new Date(today); d2.setDate(d2.getDate() + 4);
  const fmt = d => d.toISOString().split('T')[0];
  document.getElementById('hotelCheckin').value = fmt(d1);
  document.getElementById('hotelCheckout').value = fmt(d2);
  document.getElementById('ticketDate').value = fmt(d1);
}

/* ===== HELPERS ===== */
function randomPrice(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function nightsBetween(a, b) {
  const diff = Math.ceil((new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}
function bookingId(prefix) {
  return prefix + '-' + Math.floor(Math.random() * 900000 + 100000);
}
function renderBarcode(svgId) {
  JsBarcode('#' + svgId, APP_DATA.contact, {
    format: 'CODE128', width: 2, height: 70,
    displayValue: true, fontSize: 14, margin: 8
  });
}
function contactBlock() {
  return `
    <div class="contact-box">
      <div style="font-size:0.8rem;opacity:0.7;margin-bottom:6px;">Booking / Contact</div>
      <div class="num">${APP_DATA.contact}</div>
      <div class="barcode-wrap">
        <svg id="bc_${Date.now()}"></svg>
        <small>Scan barcode for contact</small>
      </div>
    </div>`;
}

/* ===== HOTEL BOOKING ===== */
function searchHotels() {
  const dest = document.getElementById('hotelDest').value.trim() || 'Dubai';
  const ci = document.getElementById('hotelCheckin').value;
  const co = document.getElementById('hotelCheckout').value;
  const adults = parseInt(document.getElementById('hotelAdults').value) || 1;
  const children = parseInt(document.getElementById('hotelChildren').value) || 0;
  const infants = parseInt(document.getElementById('hotelInfants').value) || 0;

  if (!ci || !co) { alert('Please enter check-in and check-out dates'); return; }

  const nights = nightsBetween(ci, co);
  const hotel = pick(APP_DATA.hotels);
  const perNight = randomPrice(APP_DATA.hotel_price_range.min, APP_DATA.hotel_price_range.max);
  const total = perNight * nights;
  const bId = bookingId('HTL');

  const html = `
    <div class="receipt">
      <h3>✅ Booking Confirmed (Demo)</h3>
      <div class="receipt-row"><span>Booking ID</span><span>${bId}</span></div>
      <div class="receipt-row"><span>Hotel</span><span>${hotel}</span></div>
      <div class="receipt-row"><span>Destination</span><span>${dest}</span></div>
      <div class="receipt-row"><span>Check-in</span><span>${ci}</span></div>
      <div class="receipt-row"><span>Check-out</span><span>${co}</span></div>
      <div class="receipt-row"><span>Nights</span><span>${nights}</span></div>
      <div class="receipt-row"><span>Guests</span><span>${adults} Adults, ${children} Children, ${infants} Infants</span></div>
      <div class="receipt-row"><span>Price / Night</span><span>$${perNight}</span></div>
      <div class="receipt-total"><span>Total</span><span>$${total}</span></div>
      ${contactBlock()}
    </div>`;
  document.getElementById('hotelResult').innerHTML = html;
  const svg = document.querySelector('#hotelResult svg');
  if (svg) renderBarcode(svg.id);
}

/* ===== TICKET BOOKING ===== */
function searchTickets() {
  const from = document.getElementById('ticketFrom').value.trim() || 'Karachi';
  const to = document.getElementById('ticketTo').value.trim() || 'Dubai';
  const date = document.getElementById('ticketDate').value;
  const adults = parseInt(document.getElementById('ticketAdults').value) || 1;
  const children = parseInt(document.getElementById('ticketChildren').value) || 0;
  const infants = parseInt(document.getElementById('ticketInfants').value) || 0;

  if (!date) { alert('Please enter departure date'); return; }

  const airline = pick(APP_DATA.airlines);
  const price = randomPrice(APP_DATA.ticket_price_range.min, APP_DATA.ticket_price_range.max);
  const total = Math.round(price * (adults + children * 0.75));
  const bId = bookingId('FLT');
  const flightNo = airline.substring(0, 2).toUpperCase() + randomPrice(100, 999);

  const html = `
    <div class="receipt">
      <h3>✅ Flight Confirmed (Demo)</h3>
      <div class="receipt-row"><span>Booking ID</span><span>${bId}</span></div>
      <div class="receipt-row"><span>Airline</span><span>${airline} (${flightNo})</span></div>
      <div class="receipt-row"><span>Route</span><span>${from} → ${to}</span></div>
      <div class="receipt-row"><span>Departure</span><span>${date}</span></div>
      <div class="receipt-row"><span>Passengers</span><span>${adults} Adults, ${children} Children, ${infants} Infants</span></div>
      <div class="receipt-row"><span>Price / Person</span><span>$${price}</span></div>
      <div class="receipt-total"><span>Total</span><span>$${total}</span></div>
      ${contactBlock()}
    </div>`;
  document.getElementById('ticketResult').innerHTML = html;
  const svg = document.querySelector('#ticketResult svg');
  if (svg) renderBarcode(svg.id);
}

/* ===== AI CHAT (Multi-Language Support) ===== */
function sendChat() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  addMsg(text, 'user');
  input.value = '';
  
  // Typing indicator
  const typingDiv = document.createElement('div');
  typingDiv.className = 'msg ai';
  typingDiv.id = 'typingIndicator';
  typingDiv.textContent = 'Typing...';
  document.getElementById('chatBox').appendChild(typingDiv);
  document.getElementById('chatBox').scrollTop = document.getElementById('chatBox').scrollHeight;

  setTimeout(() => {
    document.getElementById('typingIndicator').remove();
    addMsg(generatePlan(text), 'ai');
  }, 800);
}

function addMsg(text, who) {
  const box = document.getElementById('chatBox');
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function generatePlan(q) {
  // Detect language
  const isUrduScript = /[\u0600-\u06FF]/.test(q); // Checks for Arabic/Urdu characters
  const isRomanUrdu = /(din|raat|kahan|jana|hai|ka|ki|ke|mein|aur|kitne|log|adult|bachay|kya)/i.test(q);
  
  const daysMatch = q.match(/(\d+)\s*(din|days?|raat|nights?)/i);
  const days = daysMatch ? parseInt(daysMatch[1]) : 3;
  
  const destMatch = q.match(/(dubai|istanbul|paris|london|makkah|madinah|bangkok|karachi|lahore|delhi|tokyo|new york)/i);
  const dest = destMatch ? destMatch[1] : 'your destination';
  
  const activities = APP_DATA.activities;

  // 1. PURE URDU SCRIPT
  if (isUrduScript) {
    let plan = `📋 ${dest} کے لیے ${days} دن کا ٹرپ پلان:\n\n`;
    for (let i = 1; i <= days; i++) {
      plan += `دن ${i}: ${activities[(i - 1) % activities.length]}\n`;
    }
    plan += `\n💡 مشورہ: صبح سویرے نکلیں اور پانی پیتے رہیں۔`;
    plan += `\n📞 بکنگ کے لیے رابطہ کریں: ${APP_DATA.contact}`;
    return plan;
  }
  
  // 2. ROMAN URDU
  else if (isRomanUrdu) {
    let plan = `📋 ${dest} ke liye ${days} din ka trip plan:\n\n`;
    for (let i = 1; i <= days; i++) {
      plan += `Din ${i}: ${activities[(i - 1) % activities.length]}\n`;
    }
    plan += `\n💡 Tip: Subah jaldi uthein aur hydration rakhein.`;
    plan += `\n📞 Booking ke liye contact karein: ${APP_DATA.contact}`;
    return plan;
  }
  
  // 3. DEFAULT ENGLISH
  else {
    let plan = `📋 ${days}-Day Trip Plan for ${dest}:\n\n`;
    for (let i = 1; i <= days; i++) {
      plan += `Day ${i}: ${activities[(i - 1) % activities.length]}\n`;
    }
    plan += `\n💡 Tip: Start early morning and stay hydrated.`;
    plan += `\n📞 Contact for booking: ${APP_DATA.contact}`;
    return plan;
  }
}

/* ===== CURRENCY CONVERTER ===== */
async function convertCurrency() {
  const amt = parseFloat(document.getElementById('currAmount').value) || 1;
  const from = document.getElementById('currFrom').value.toUpperCase();
  const to = document.getElementById('currTo').value.toUpperCase();
  const box = document.getElementById('currResult');
  box.innerHTML = '⏳ Loading live rate...';
  
  try {
    const res = await fetch(APP_DATA.currency_api + from);
    const data = await res.json();
    if (!data.rates || !data.rates[to]) throw new Error('Rate not found');
    const rate = data.rates[to];
    const converted = (amt * rate).toFixed(2);
    box.innerHTML = `💱 <b>${amt} ${from}</b> = <span class="price">${converted} ${to}</span>\n\n1 ${from} = ${rate} ${to}\n📅 Updated: ${data.time_last_update_utc}`;
  } catch (e) {
    box.innerHTML = '❌ Rate fetch failed. Please check your internet.';
  }
}

/* ===== WEATHER ===== */
async function getWeather() {
  const city = document.getElementById('weatherCity').value.trim();
  const box = document.getElementById('weatherResult');
  box.innerHTML = '⏳ Loading...';
  
  try {
    const geo = await fetch(`${APP_DATA.geocode_api}?name=${encodeURIComponent(city)}&count=1`);
    const gd = await geo.json();
    if (!gd.results || !gd.results.length) throw new Error('City not found');
    
    const { latitude, longitude, name, country } = gd.results[0];
    const w = await fetch(`${APP_DATA.weather_api}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`);
    const wd = await w.json();
    const cur = wd.current;
    
    box.innerHTML = `🌤️ <b>${name}, ${country}</b>\n\nTemperature: <span class="price">${cur.temperature_2m}°C</span>\nWind: ${cur.wind_speed_10m} km/h\nWeather code: ${cur.weather_code}\n\nToday Max: ${wd.daily.temperature_2m_max[0]}°C, Min: ${wd.daily.temperature_2m_min[0]}°C`;
  } catch (e) {
    box.innerHTML = '❌ Weather data not found. Please check the city name.';
  }
}

/* ===== EXPLORE DESTINATIONS (Dynamic Language) ===== */
async function exploreDestination() {
  const city = document.getElementById('exploreCity').value.trim();
  const box = document.getElementById('exploreResult');
  box.innerHTML = '⏳ Loading...';
  
  try {
    // Auto-detect user browser language (e.g. 'en', 'ur', 'ar', 'hi')
    const userLang = navigator.language.split('-')[0]; 
    
    // First try in user's language
    let res = await fetch(`https://${userLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`);
    let data = await res.json();
    
    // Fallback to English if not found or disambiguation
    if (data.type === 'disambiguation' || !data.extract) {
      res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`);
      data = await res.json();
    }
    
    if (data.type === 'disambiguation' || !data.extract) throw new Error('Not found');
    
    box.innerHTML = `🌍 <b>${data.title}</b>\n\n${data.extract}\n\n🔗 ${data.content_urls?.desktop?.page || ''}`;
  } catch (e) {
    box.innerHTML = '❌ Destination info not found. Please check the spelling.';
  }
}

/* ===== START ===== */
window.addEventListener('DOMContentLoaded', loadData);
