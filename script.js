
const searchInput    = document.getElementById('searchInput');
const searchBtn      = document.getElementById('searchBtn');
const locateBtn      = document.getElementById('locateBtn');
const liveClock      = document.getElementById('liveClock');
const themeToggle    = document.getElementById('themeToggle');
const toggleIcon     = document.getElementById('toggleIcon');
const tabNav         = document.getElementById('tabNav');
const tabBtns        = document.querySelectorAll('.tab-btn');
const stateLoading   = document.getElementById('stateLoading');
const stateError     = document.getElementById('stateError');
const stateWelcome   = document.getElementById('stateWelcome');
const errorText      = document.getElementById('errorText');
const cityName       = document.getElementById('cityName');
const countryName    = document.getElementById('countryName');
const tempVal        = document.getElementById('tempVal');
const feelsLike      = document.getElementById('feelsLike');
const descText       = document.getElementById('descText');
const weatherEmoji   = document.getElementById('weatherEmoji');
const minMaxBadge    = document.getElementById('minMaxBadge');
const qsHumidity     = document.getElementById('qsHumidity');
const qsWind         = document.getElementById('qsWind');
const qsVis          = document.getElementById('qsVis');
const qsPress        = document.getElementById('qsPress');
const sunriseVal     = document.getElementById('sunriseVal');
const sunsetVal      = document.getElementById('sunsetVal');
const arcDot         = document.getElementById('arcDot');
const compassNeedle  = document.getElementById('compassNeedle');
const windSpd        = document.getElementById('windSpd');
const windDirText    = document.getElementById('windDirText');
const windGust       = document.getElementById('windGust');
const uvBig          = document.getElementById('uvBig');
const uvDesc         = document.getElementById('uvDesc');
const uvPin          = document.getElementById('uvPin');
const aqiNumber      = document.getElementById('aqiNumber');
const aqiCategory    = document.getElementById('aqiCategory');
const aqiEmoji       = document.getElementById('aqiEmoji');
const aqiNeedle      = document.getElementById('aqiNeedle');
const aqiAdvice      = document.getElementById('aqiAdvice');
const mapFrame       = document.getElementById('mapFrame');
const mapPlaceholder = document.getElementById('mapPlaceholder');
const mapCtrlBtns    = document.querySelectorAll('.map-ctrl-btn');

let hourlyChartInst   = null;
let forecastChartInst = null;
let currentLat        = null;
let currentLon        = null;
let isDark            = true;
let activeMapLayer    = 'temp';


const WMO = {
  0:  { desc:'Clear Sky',           e:'☀️',  n:'🌙'  },
  1:  { desc:'Mainly Clear',        e:'🌤️',  n:'🌙'  },
  2:  { desc:'Partly Cloudy',       e:'⛅',   n:'🌙'  },
  3:  { desc:'Overcast',            e:'☁️',   n:'☁️'  },
  45: { desc:'Foggy',               e:'🌫️',  n:'🌫️' },
  48: { desc:'Depositing Rime Fog', e:'🌫️',  n:'🌫️' },
  51: { desc:'Light Drizzle',       e:'🌦️',  n:'🌦️' },
  53: { desc:'Moderate Drizzle',    e:'🌦️',  n:'🌦️' },
  55: { desc:'Heavy Drizzle',       e:'🌧️',  n:'🌧️' },
  61: { desc:'Light Rain',          e:'🌧️',  n:'🌧️' },
  63: { desc:'Moderate Rain',       e:'🌧️',  n:'🌧️' },
  65: { desc:'Heavy Rain',          e:'🌧️',  n:'🌧️' },
  71: { desc:'Light Snow',          e:'🌨️',  n:'🌨️' },
  73: { desc:'Moderate Snow',       e:'❄️',   n:'❄️'  },
  75: { desc:'Heavy Snow',          e:'❄️',   n:'❄️'  },
  77: { desc:'Snow Grains',         e:'🌨️',  n:'🌨️' },
  80: { desc:'Light Showers',       e:'🌦️',  n:'🌧️' },
  81: { desc:'Moderate Showers',    e:'🌧️',  n:'🌧️' },
  82: { desc:'Heavy Showers',       e:'🌧️',  n:'🌧️' },
  85: { desc:'Snow Showers',        e:'🌨️',  n:'🌨️' },
  86: { desc:'Heavy Snow Showers',  e:'❄️',   n:'❄️'  },
  95: { desc:'Thunderstorm',        e:'⛈️',   n:'⛈️'  },
  96: { desc:'Thunderstorm + Hail', e:'⛈️',   n:'⛈️'  },
  99: { desc:'Heavy Thunderstorm',  e:'⛈️',   n:'⛈️'  },
};

function wmoGet(code, night) {
  const w = WMO[code] || { desc:'Unknown', e:'🌡️', n:'🌡️' };
  return { desc: w.desc, emoji: night ? w.n : w.e };
}


function updateClock() {
  const now = new Date();
  liveClock.textContent =
    now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}) +
    '  ·  ' +
    now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
}
setInterval(updateClock, 1000);
updateClock();


function applyThemeMode(dark) {
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  toggleIcon.textContent = dark ? '☀' : '🌙';
  isDark = dark;
}
themeToggle.addEventListener('click', () => applyThemeMode(!isDark));

(function buildAtmosphere() {
  const sl = document.getElementById('starsLayer');
  for (let i = 0; i < 180; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const sz = Math.random() < .25 ? 3 : Math.random() < .5 ? 2 : 1.5;
    s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;width:${sz}px;height:${sz}px;--dur:${2+Math.random()*4}s;--delay:${-Math.random()*5}s;`;
    sl.appendChild(s);
  }
  const rl = document.getElementById('rainLayer');
  for (let i = 0; i < 90; i++) {
    const r = document.createElement('div');
    r.className = 'raindrop';
    r.style.cssText = `left:${Math.random()*100}%;height:${14+Math.random()*20}px;animation-duration:${.5+Math.random()*.7}s;animation-delay:${-Math.random()*2}s;`;
    rl.appendChild(r);
  }
  const snl = document.getElementById('snowLayer');
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('div');
    s.className = 'snowflake';
    const sz = 3 + Math.random()*5;
    s.style.cssText = `left:${Math.random()*100}%;width:${sz}px;height:${sz}px;animation-duration:${4+Math.random()*6}s;animation-delay:${-Math.random()*8}s;`;
    snl.appendChild(s);
  }
  const pl = document.getElementById('particlesLayer');
  ['rgba(125,211,252,1)','rgba(251,191,36,1)','rgba(192,132,252,1)','rgba(134,239,172,1)','rgba(251,146,60,1)']
    .forEach(col => {
      for (let i = 0; i < 4; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const sz = 5 + Math.random()*7;
        p.style.cssText = `left:${Math.random()*100}%;width:${sz}px;height:${sz}px;background:${col};animation-duration:${18+Math.random()*20}s;animation-delay:${-Math.random()*25}s;`;
        pl.appendChild(p);
      }
    });
})();


function applyBodyTheme(wmoCode, hour) {
  document.body.classList.remove('theme-day','theme-sunrise','theme-sunset','theme-night','theme-cloudy','theme-rain','theme-snow');
  const rain  = [51,53,55,61,63,65,80,81,82,95,96,99];
  const snow  = [71,73,75,77,85,86];
  const cloud = [2,3,45,48];
  if (rain.includes(wmoCode))  { document.body.classList.add('theme-rain');   return; }
  if (snow.includes(wmoCode))  { document.body.classList.add('theme-snow');   return; }
  if (cloud.includes(wmoCode)) { document.body.classList.add('theme-cloudy'); return; }
  if (hour >= 5  && hour < 8)  { document.body.classList.add('theme-sunrise'); return; }
  if (hour >= 18 && hour < 21) { document.body.classList.add('theme-sunset');  return; }
  if (hour >= 8  && hour < 18) { document.body.classList.add('theme-day');     return; }
  document.body.classList.add('theme-night');
}

function uvLabel(v) {
  if (v <= 2)  return 'Low';
  if (v <= 5)  return 'Moderate';
  if (v <= 7)  return 'High';
  if (v <= 10) return 'Very High';
  return 'Extreme';
}

function degToCompass(d) {
  return ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(d/22.5)%16];
}

function bezierPoint(t, p0, p1, p2) {
  const mt = 1 - t;
  return { x: mt*mt*p0.x+2*mt*t*p1.x+t*t*p2.x, y: mt*mt*p0.y+2*mt*t*p1.y+t*t*p2.y };
}

function fmtTime(isoStr) {
  return new Date(isoStr).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
}

function aqiInfo(aqi) {
  if (aqi <= 50)  return { cat:'Good',                    emoji:'🌿', advice:'Air quality is excellent. Great for outdoor activities!',                         color:'#22c55e' };
  if (aqi <= 100) return { cat:'Moderate',                emoji:'😊', advice:'Acceptable. Unusually sensitive people should consider limiting outdoor exertion.', color:'#eab308' };
  if (aqi <= 150) return { cat:'Unhealthy (Sensitive)',   emoji:'😷', advice:'Sensitive groups (children, elderly, asthma) should limit outdoor activity.',      color:'#f97316' };
  if (aqi <= 200) return { cat:'Unhealthy',               emoji:'🤧', advice:'Everyone may experience effects. Limit prolonged outdoor exertion.',               color:'#ef4444' };
  if (aqi <= 300) return { cat:'Very Unhealthy',          emoji:'🚨', advice:'Health alert: Avoid outdoor activity. Wear a mask if going outside.',             color:'#7c3aed' };
  return                  { cat:'Hazardous',              emoji:'☠️', advice:'Emergency conditions. Stay indoors with windows closed!',                         color:'#4c0070' };
}


function showState(s) {
  stateLoading.classList.remove('active');
  stateError.classList.remove('active');
  stateWelcome.classList.remove('active');
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  tabNav.classList.remove('visible');
  if (s === 'loading') stateLoading.classList.add('active');
  else if (s === 'error')   stateError.classList.add('active');
  else if (s === 'welcome') stateWelcome.classList.add('active');
  else if (s === 'data')    { tabNav.classList.add('visible'); switchTab('today'); }
}

function switchTab(name) {
  tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('hidden', p.id !== `tab-${name}`));
  if (name === 'map' && currentLat) loadMap();
}
tabBtns.forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));

// ─── WEATHER TIP ─────────────────────────────
function getWeatherTip(wmoCode, uvIndex, humidity, windSpeed, aqi) {
  const rain  = [51,53,55,61,63,65,80,81,82,95,96,99];
  const snow  = [71,73,75,77,85,86];
  const fog   = [45,48];
  const storm = [95,96,99];
  const clear = [0,1];
  const cloud = [2,3];

  if (storm.includes(wmoCode))
    return { icon:'⛈️', text:'Severe thunderstorm expected! Stay indoors, avoid open areas and tall trees. Do NOT go out unless absolutely necessary.' };
  if (rain.includes(wmoCode)) {
    const heavy = [65,82,99].includes(wmoCode);
    return heavy
      ? { icon:'🌧️', text:'Heavy rain alert! Carry an umbrella and wear waterproof footwear. Expect waterlogging and slower traffic — plan extra travel time.' }
      : { icon:'☂️', text:'Rain expected today. Don\'t forget your umbrella before heading out! Roads may be slippery, so drive carefully.' };
  }
  if (snow.includes(wmoCode))
    return { icon:'❄️', text:'Snowfall expected! Wear warm, layered clothing and waterproof boots. Roads may be icy — drive slowly and allow extra travel time.' };
  if (fog.includes(wmoCode))
    return { icon:'🌫️', text:'Dense fog advisory. Visibility is low — use fog lights while driving and allow extra time for your commute. Be extra cautious on the road.' };

  if (clear.includes(wmoCode) || cloud.includes(wmoCode)) {
    if (uvIndex >= 8)
      return { icon:'🧴', text:`UV Index is very high (${uvIndex}). Apply SPF 50+ sunscreen before going out, wear sunglasses and a hat. Avoid direct sun between 11am–3pm.` };
    if (uvIndex >= 5)
      return { icon:'☀️', text:`UV Index is moderate (${uvIndex}). Apply sunscreen before heading out and reapply every 2 hours if staying outdoors.` };
    if (windSpeed >= 50)
      return { icon:'💨', text:`Very strong winds today (${Math.round(windSpeed)} km/h)! Secure loose outdoor items, and be careful while driving or biking.` };
    if (humidity >= 85)
      return { icon:'💦', text:`High humidity (${humidity}%) makes it feel muggy. Stay hydrated, wear light breathable clothing and take breaks in shaded areas.` };
    if (clear.includes(wmoCode))
      return { icon:'🌞', text:'Clear skies and great conditions today! A perfect day to enjoy outdoors — just stay hydrated and apply sunscreen if out for long.' };
    return { icon:'🌤️', text:'Partly cloudy and comfortable. A good day to step out — light layers recommended if breezy.' };
  }

  
  if (aqi && aqi > 150)
    return { icon:'😷', text:`Air quality is poor (AQI ${aqi}). Wear an N95 mask outdoors, limit strenuous activity outside, and keep windows closed.` };

  return { icon:'🌡️', text:'Check conditions before heading out and dress appropriately for the weather.' };
}


function renderToday(geo, weather, airQ) {
  const now     = new Date();
  const hour    = now.getHours();
  const isNight = hour < 6 || hour >= 20;
  const cur     = weather.current;
  const daily   = weather.daily;
  const wmo     = wmoGet(cur.weather_code, isNight);

  applyBodyTheme(cur.weather_code, hour);

  cityName.textContent     = geo.city;
  countryName.textContent  = geo.country;
  tempVal.textContent      = Math.round(cur.temperature_2m);
  feelsLike.textContent    = `Feels ${Math.round(cur.apparent_temperature)}°C`;
  descText.textContent     = wmo.desc;
  weatherEmoji.textContent = wmo.emoji;
  minMaxBadge.textContent  = `↓${Math.round(daily.temperature_2m_min[0])}°  ↑${Math.round(daily.temperature_2m_max[0])}°`;

  qsHumidity.textContent = cur.relative_humidity_2m + '%';
  qsWind.textContent     = Math.round(cur.wind_speed_10m) + ' km/h';
  qsVis.textContent      = cur.visibility >= 1000
    ? (cur.visibility / 1000).toFixed(1) + ' km'
    : cur.visibility + ' m';
  qsPress.textContent    = Math.round(cur.surface_pressure) + ' hPa';


  const sr = fmtTime(daily.sunrise[0]);
  const ss = fmtTime(daily.sunset[0]);
  sunriseVal.textContent = sr;
  sunsetVal.textContent  = ss;

  
  const srMs = new Date(daily.sunrise[0]).getTime();
  const ssMs = new Date(daily.sunset[0]).getTime();
  const prog = Math.max(0, Math.min(1, (now.getTime() - srMs) / (ssMs - srMs)));
  const pt   = bezierPoint(prog, {x:20,y:95}, {x:220,y:-15}, {x:420,y:95});
  arcDot.setAttribute('cx', pt.x.toFixed(1));
  arcDot.setAttribute('cy', pt.y.toFixed(1));

  
  const wDir = cur.wind_direction_10m;
  compassNeedle.style.transform = `rotate(${wDir}deg)`;
  windSpd.textContent           = Math.round(cur.wind_speed_10m);
  windDirText.textContent       = `${degToCompass(wDir)} (${wDir}°)`;
  windGust.textContent          = cur.wind_gusts_10m
    ? `Gust: ${Math.round(cur.wind_gusts_10m)} km/h` : '';

  
  const uv = Math.round(cur.uv_index !== undefined ? cur.uv_index : (daily.uv_index_max[0] || 0));
  uvBig.textContent  = uv;
  uvDesc.textContent = uvLabel(uv);
  uvPin.style.left   = Math.min((uv / 12) * 100, 100) + '%';

 
  if (airQ) renderAQI(airQ);

  
  const eAQI = airQ?.current?.european_aqi || 0;
  const tip  = getWeatherTip(cur.weather_code, Math.round(cur.uv_index || daily.uv_index_max[0] || 0), cur.relative_humidity_2m, cur.wind_speed_10m, eAQI);
  document.getElementById('tipIcon').textContent = tip.icon;
  document.getElementById('tipText').textContent = tip.text;
  document.getElementById('weatherTipBanner').style.display = 'flex';
}

function renderHourly(weather) {
  const hourly    = weather.hourly;
  const now       = new Date();
  const curHour   = now.getHours();

  const todayStr  = now.toISOString().slice(0,13);
  let startIdx    = hourly.time.findIndex(t => t.startsWith(todayStr));
  if (startIdx < 0) startIdx = 0;

  const container = document.getElementById('hourlyScroll');
  container.innerHTML = '';
  const labels = [], temps = [], rains = [];

  for (let i = startIdx; i < startIdx + 24 && i < hourly.time.length; i++) {
    const t       = new Date(hourly.time[i]);
    const hh      = t.getHours();
    const isNight = hh < 6 || hh >= 20;
    const temp    = Math.round(hourly.temperature_2m[i]);
    const rain    = Math.round(hourly.precipitation_probability[i] || 0);
    const wmo     = wmoGet(hourly.weather_code[i], isNight);
    const isNow   = i === startIdx;
    const label   = isNow ? 'Now' : t.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
    const shortL  = isNow ? 'Now' : t.toLocaleTimeString('en-US',{hour:'2-digit'});

    labels.push(shortL);
    temps.push(temp);
    rains.push(rain);

    const item = document.createElement('div');
    item.className = 'hourly-item' + (isNow ? ' current' : '');
    item.innerHTML = `
      <div class="h-time">${label}</div>
      <div class="h-emoji">${wmo.emoji}</div>
      <div class="h-temp">${temp}°</div>
      <div class="h-rain">${rain > 0 ? '💧'+rain+'%' : ''}</div>
    `;
    container.appendChild(item);
  }

  const ctx = document.getElementById('hourlyChart').getContext('2d');
  if (hourlyChartInst) hourlyChartInst.destroy();
  hourlyChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label:'Temp °C', data:temps, borderColor:'#7dd3fc', backgroundColor:'rgba(125,211,252,0.12)', borderWidth:2.5, fill:true, tension:0.4, pointBackgroundColor:'#7dd3fc', pointRadius:4, pointHoverRadius:7, yAxisID:'y' },
        { label:'Rain %',  data:rains, borderColor:'#c084fc', backgroundColor:'rgba(192,132,252,0.10)', borderWidth:2,   fill:true, tension:0.4, pointBackgroundColor:'#c084fc', pointRadius:3, borderDash:[5,4], yAxisID:'y1' }
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      interaction:{ mode:'index', intersect:false },
      plugins:{ legend:{ labels:{ color:'rgba(240,244,255,.5)', font:{family:'DM Mono',size:11}, boxWidth:12 }}},
      scales:{
        x:  { ticks:{ color:'rgba(240,244,255,.4)', font:{family:'DM Mono',size:10}, maxTicksLimit:8 }, grid:{ color:'rgba(255,255,255,.06)' }},
        y:  { ticks:{ color:'rgba(240,244,255,.4)', font:{family:'DM Mono',size:10}, callback:v=>`${v}°` }, grid:{ color:'rgba(255,255,255,.06)' }, position:'left' },
        y1: { ticks:{ color:'rgba(192,132,252,.6)', font:{family:'DM Mono',size:10}, callback:v=>`${v}%` }, grid:{ display:false }, position:'right' },
      }
    }
  });
}


function renderForecast(weather) {
  const daily   = weather.daily;
  const hourly  = weather.hourly;
  const list    = document.getElementById('forecastList');
  list.innerHTML = '';
  const days    = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const labF=[], minsF=[], maxsF=[];

  daily.time.forEach((dateStr, i) => {
    const date = new Date(dateStr + 'T12:00:00');
    const dName = i === 0 ? 'Today' : days[date.getDay()];
    const minC  = Math.round(daily.temperature_2m_min[i]);
    const maxC  = Math.round(daily.temperature_2m_max[i]);
    const rain  = Math.round(daily.precipitation_probability_max[i] || 0);
    const uv    = Math.round(daily.uv_index_max[i] || 0);
    const wmo   = wmoGet(daily.weather_code[i], false);

    labF.push(dName); minsF.push(minC); maxsF.push(maxC);

 
    const dayHours = [];
    if (hourly && hourly.time) {
      hourly.time.forEach((t, hi) => {
        if (t.startsWith(dateStr)) {
          const hh = new Date(t).getHours();
          const isNight = hh < 6 || hh >= 20;
          dayHours.push({
            label: new Date(t).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}),
            temp: Math.round(hourly.temperature_2m[hi]),
            rain: Math.round(hourly.precipitation_probability[hi] || 0),
            wmo: wmoGet(hourly.weather_code[hi], isNight),
          });
        }
      });
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'forecast-item-wrap';

    const item = document.createElement('div');
    item.className = 'forecast-item';
    item.innerHTML = `
      <div class="f-day">${dName}<br/><small style="color:var(--text-muted);font-size:.68rem">${dateStr.slice(5)}</small></div>
      <div class="f-emoji">${wmo.emoji}</div>
      <div class="f-desc">${wmo.desc}</div>
      <div style="font-size:.75rem;color:var(--text-muted);min-width:50px">☀ UV ${uv}</div>
      <div class="f-range"><span class="f-min">${minC}°</span> / <span class="f-max">${maxC}°</span></div>
      <div class="f-rain-chance">💧${rain}%</div>
      <div class="forecast-expand-arrow">▶</div>
    `;

   
    const hourlyRow = document.createElement('div');
    hourlyRow.className = 'forecast-hourly-row';
    const scroll = document.createElement('div');
    scroll.className = 'fh-scroll';
    dayHours.forEach(h => {
      const fhItem = document.createElement('div');
      fhItem.className = 'fh-item';
      fhItem.innerHTML = `
        <div class="fh-time">${h.label}</div>
        <div class="fh-emoji">${h.wmo.emoji}</div>
        <div class="fh-temp">${h.temp}°</div>
        ${h.rain > 0 ? `<div class="fh-rain">💧${h.rain}%</div>` : '<div class="fh-rain"></div>'}
      `;
      scroll.appendChild(fhItem);
    });
    hourlyRow.appendChild(scroll);

 
    item.addEventListener('click', () => {
      const isOpen = hourlyRow.classList.contains('open');

      document.querySelectorAll('.forecast-hourly-row.open').forEach(r => {
        r.classList.remove('open');
        r.previousSibling?.classList.remove('expanded');
      });
      if (!isOpen) {
        hourlyRow.classList.add('open');
        item.classList.add('expanded');
      }
    });

    wrapper.appendChild(item);
    wrapper.appendChild(hourlyRow);
    list.appendChild(wrapper);
  });

  const ctx2 = document.getElementById('forecastChart').getContext('2d');
  if (forecastChartInst) forecastChartInst.destroy();
  forecastChartInst = new Chart(ctx2, {
    type:'bar',
    data:{
      labels:labF,
      datasets:[
        { label:'Max °C', data:maxsF, backgroundColor:'rgba(251,146,60,0.75)', borderColor:'#fb923c', borderWidth:2, borderRadius:8, borderSkipped:false },
        { label:'Min °C', data:minsF, backgroundColor:'rgba(125,211,252,0.55)', borderColor:'#7dd3fc', borderWidth:2, borderRadius:8, borderSkipped:false },
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ labels:{ color:'rgba(240,244,255,.5)', font:{family:'DM Mono',size:11}, boxWidth:12 }}},
      scales:{
        x:{ ticks:{ color:'rgba(240,244,255,.4)', font:{family:'DM Mono',size:10} }, grid:{ color:'rgba(255,255,255,.06)' }},
        y:{ ticks:{ color:'rgba(240,244,255,.4)', font:{family:'DM Mono',size:10}, callback:v=>`${v}°` }, grid:{ color:'rgba(255,255,255,.06)' }},
      }
    }
  });
}


function renderAQI(airQ) {
  const cur = airQ.current;

  const eAQI = Math.round(cur.european_aqi || 0);
  const info = aqiInfo(eAQI);

  aqiNumber.textContent   = eAQI;
  aqiNumber.style.color   = info.color;
  aqiCategory.textContent = info.cat;
  aqiEmoji.textContent    = info.emoji;
  aqiAdvice.textContent   = info.advice;
  aqiNeedle.style.left    = Math.min((eAQI / 300) * 100, 100) + '%';

  const fmt = (v, unit) => v != null ? v.toFixed(1) + ' ' + unit : '—';
  document.getElementById('aqiPm25').textContent = fmt(cur.pm2_5,            'μg/m³');
  document.getElementById('aqiPm10').textContent = fmt(cur.pm10,             'μg/m³');
  document.getElementById('aqiO3').textContent   = fmt(cur.ozone,            'μg/m³');
  document.getElementById('aqiNo2').textContent  = fmt(cur.nitrogen_dioxide, 'μg/m³');
  document.getElementById('aqiSo2').textContent  = fmt(cur.sulphur_dioxide,  'μg/m³');
  document.getElementById('aqiCo').textContent   = cur.carbon_monoxide != null
    ? (cur.carbon_monoxide / 1000).toFixed(2) + ' mg/m³' : '—';
}


function loadMap() {
  if (!currentLat) return;
  mapPlaceholder.style.display = 'none';
  const layers = { temp:'temp', wind:'wind', clouds:'clouds', rain:'rain' };
  const layer  = layers[activeMapLayer] || 'temp';
  mapFrame.src = `https://embed.windy.com/embed2.html?lat=${currentLat}&lon=${currentLon}&detailLat=${currentLat}&detailLon=${currentLon}&zoom=9&level=surface&overlay=${layer}&product=ecmwf&menu=&message=true&marker=true&metricWind=km%2Fh&metricTemp=%C2%B0C`;
}
mapCtrlBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    mapCtrlBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeMapLayer = btn.dataset.layer;
    loadMap();
  });
});


async function geocodeCity(city) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1&addressdetails=1`,
    { headers:{ 'Accept-Language':'en' } }
  );
  const data = await res.json();
  if (!data.length) throw new Error('City not found');
  const d    = data[0];
  const addr = d.address;
  return {
    lat: parseFloat(d.lat),
    lon: parseFloat(d.lon),
    city:    addr.city || addr.town || addr.village || addr.county || addr.state || city,
    country: addr.country || '',
  };
}


async function fetchWeather(city) {
  showState('loading');
  try {
    
    const geo = await geocodeCity(city);
    currentLat = geo.lat;
    currentLon = geo.lon;

   
    const [wRes, aRes] = await Promise.all([
      fetch(
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${geo.lat}&longitude=${geo.lon}` +
        `&current=temperature_2m,apparent_temperature,relative_humidity_2m,` +
        `wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,` +
        `surface_pressure,visibility,uv_index` +
        `&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,` +
        `sunrise,sunset,uv_index_max,precipitation_probability_max` +
        `&wind_speed_unit=kmh&timezone=auto&forecast_days=7`
      ),
      fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality` +
        `?latitude=${geo.lat}&longitude=${geo.lon}` +
        `&current=european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide` +
        `&timezone=auto`
      )
    ]);

    if (!wRes.ok) throw new Error('Weather API failed');
    const weather = await wRes.json();
    const airQ    = aRes.ok ? await aRes.json() : null;

    renderToday(geo, weather, airQ);
    renderHourly(weather);
    renderForecast(weather);
    if (!airQ) {
  
      aqiNumber.textContent   = 'N/A';
      aqiCategory.textContent = 'Data unavailable';
      aqiEmoji.textContent    = '❓';
      aqiAdvice.textContent   = 'Air quality data could not be loaded for this location.';
    }

    showState('data');
  } catch (err) {
    console.error(err);
    errorText.textContent = `⚠  "${city}" not found. Please check the spelling.`;
    showState('error');
  }
}


window.searchCity = function(city) {
  searchInput.value = city;
  fetchWeather(city);
};


async function detectLocation() {
  if (!navigator.geolocation) { showState('welcome'); return; }
  showState('loading');
  navigator.geolocation.getCurrentPosition(
    async pos => {
      currentLat = pos.coords.latitude;
      currentLon = pos.coords.longitude;
      try {
        const res  = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${currentLat}&lon=${currentLon}&format=json&addressdetails=1`,
          { headers:{ 'Accept-Language':'en' } }
        );
        const g    = await res.json();
        const addr = g.address;
        const city = addr.city || addr.town || addr.village || addr.county || 'London';
        searchInput.value = city;
        fetchWeather(city);
      } catch {
        fetchWeather('New Delhi');
      }
    },
    () => showState('welcome')
  );
}


searchBtn.addEventListener('click', () => {
  const c = searchInput.value.trim();
  if (c) fetchWeather(c);
});
searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const c = searchInput.value.trim();
    if (c) fetchWeather(c);
  }
});
locateBtn.addEventListener('click', detectLocation);


showState('welcome');
detectLocation();