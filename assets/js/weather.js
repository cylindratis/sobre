(() => {
  'use strict';
  const tile = document.querySelector('[data-weather-tile]');
  if (!tile) return;
  const root = document.documentElement;
  const refresh = tile.querySelector('[data-weather-refresh]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.querySelector('.weather-scene');
  const context = canvas.getContext('2d');
  const interval = 15 * 60 * 1000;
  const cacheKey = 'cylindratis.weather.poa.v1';
  const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=America%2FSao_Paulo&timeformat=unixtime';
  const formatTime = timestamp => new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).format(new Date(timestamp * 1000));
  let cached, pending = false, lastAttempt = 0, scene = 'unknown', isDay = true, frame = 0, lastFrame = 0;
  const descriptions = {
    0:'Céu limpo', 1:'Predominantemente limpo', 2:'Parcialmente nublado', 3:'Nublado',
    45:'Neblina', 48:'Neblina', 51:'Garoa leve', 53:'Garoa', 55:'Garoa intensa', 56:'Garoa congelante', 57:'Garoa congelante',
    61:'Chuva leve', 63:'Chuva', 65:'Chuva forte', 66:'Chuva congelante', 67:'Chuva congelante',
    71:'Neve leve', 73:'Neve', 75:'Neve intensa', 77:'Grãos de neve', 80:'Pancadas de chuva', 81:'Pancadas de chuva', 82:'Chuva intensa',
    85:'Pancadas de neve', 86:'Neve intensa', 95:'Trovoadas', 96:'Trovoadas com granizo', 97:'Trovoadas fortes', 99:'Trovoadas com granizo'
  };

  function valid(data) {
    return data && Number.isFinite(data.temperature) && data.temperature > -70 && data.temperature < 70 &&
      Number.isFinite(data.time) && data.time > 0 && Object.hasOwn(descriptions, data.code) && [0,1].includes(data.day);
  }
  try { const item = JSON.parse(localStorage.getItem(cacheKey)); if (valid(item) && Date.now() - item.saved < 6 * 60 * 60 * 1000) cached = item; } catch (_) { /* Network remains usable without storage. */ }

  function category(code) {
    if (code >= 95) return 'storm';
    if ([71,73,75,77,85,86].includes(code)) return 'snow';
    if (code >= 51) return 'rain';
    if ([45,48].includes(code)) return 'fog';
    return code <= 1 ? 'clear' : 'cloud';
  }

  function render(data, stale = false) {
    tile.dataset.state = stale ? 'stale' : 'ready';
    tile.setAttribute('aria-busy', 'false');
    tile.querySelector('[data-weather-temp]').replaceChildren(document.createTextNode(String(Math.round(data.temperature))));
    const unit = document.createElement('small'); unit.textContent = '°C'; tile.querySelector('[data-weather-temp]').append(unit);
    tile.querySelector('[data-weather-condition]').textContent = descriptions[data.code];
    tile.querySelector('[data-weather-extra]').textContent = `Sensação ${Math.round(data.feels)}° · vento ${Math.round(data.wind)} km/h`;
    tile.querySelector('[data-weather-time]').textContent = `${stale ? 'Salvo' : 'Leitura'} às ${formatTime(data.time)}`;
    tile.querySelector('[data-weather-status]').textContent = stale ? 'Sem atualização. Mostrando a última leitura salva.' : `Porto Alegre: ${Math.round(data.temperature)} graus, ${descriptions[data.code].toLowerCase()}.`;
    scene = category(data.code);
    isDay = data.day === 1;
    const icon = scene === 'clear' ? (isDay ? 'sun' : 'moon') : scene;
    tile.querySelector('.weather-icon use').setAttribute('href', `#weather-${icon}`);
    root.dataset.weather = scene;
    root.dataset.daylight = isDay ? 'day' : 'night';
    drawScene();
  }

  async function update() {
    if (pending) return;
    pending = true;
    lastAttempt = Date.now();
    refresh.disabled = true;
    tile.setAttribute('aria-busy', 'true');
    if (!cached) tile.querySelector('[data-weather-condition]').textContent = 'Consultando o clima…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(endpoint, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const current = payload.current;
      const data = { temperature: current?.temperature_2m, feels: current?.apparent_temperature, wind: current?.wind_speed_10m,
        code: current?.weather_code, day: current?.is_day, time: current?.time, saved: Date.now() };
      if (!valid(data) || !Number.isFinite(data.feels) || !Number.isFinite(data.wind)) throw new Error('Invalid weather response');
      cached = data;
      try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch (_) { /* Optional cache. */ }
      render(data);
    } catch (_) {
      if (cached && Date.now() - cached.saved < 6 * 60 * 60 * 1000) render(cached, true);
      else {
        tile.dataset.state = 'error';
        tile.setAttribute('aria-busy', 'false');
        tile.querySelector('[data-weather-temp]').textContent = '—';
        tile.querySelector('[data-weather-condition]').textContent = 'Clima indisponível';
        tile.querySelector('[data-weather-extra]').textContent = '';
        tile.querySelector('[data-weather-time]').textContent = 'Tente atualizar ↗';
        tile.querySelector('[data-weather-status]').textContent = 'Não foi possível consultar o clima. Use Atualizar clima para tentar novamente.';
        scene = 'unknown';
        root.dataset.weather = scene;
        drawScene();
      }
    } finally { clearTimeout(timeout); pending = false; refresh.disabled = false; }
  }

  function resizeScene() {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawScene();
  }
  function paint(timestamp) {
    const w = innerWidth, h = innerHeight;
    context.clearRect(0, 0, w, h);
    if (scene === 'unknown') return;
    const t = reduced.matches ? 0 : timestamp / 1000;
    if (scene === 'clear' && isDay) {
      const glow = context.createRadialGradient(w * .8, h * .12, 5, w * .8, h * .12, w * .55);
      glow.addColorStop(0, '#ffdda355'); glow.addColorStop(1, '#ffdda300');
      context.fillStyle = glow; context.fillRect(0, 0, w, h);
    }
    if (!isDay) {
      context.fillStyle = '#dae6ff';
      for (let i = 0; i < 32; i++) { const x = ((i * 137.51) % w), y = ((i * 79.17) % (h * .68)); context.globalAlpha = .1 + (i % 4) * .04; context.fillRect(x, y, 1, 1); }
      context.globalAlpha = 1;
    }
    if (['cloud','rain','storm','fog'].includes(scene)) {
      for (let i = 0; i < 4; i++) {
        const x = ((i * w * .37 + t * (scene === 'fog' ? 2 : 4)) % (w * 1.5)) - w * .25;
        const y = h * (.1 + i * .14);
        const cloud = context.createRadialGradient(x, y, 0, x, y, w * .48);
        cloud.addColorStop(0, scene === 'storm' ? '#64718d22' : '#b9c9e61c'); cloud.addColorStop(1, '#b9c9e600');
        context.fillStyle = cloud; context.fillRect(0, 0, w, h);
      }
    }
    if (['rain','storm','snow'].includes(scene)) {
      context.strokeStyle = '#c5d6ff66'; context.fillStyle = '#e5edff77'; context.lineWidth = .8;
      const count = Math.min(72, Math.round(w / 18));
      for (let i = 0; i < count; i++) {
        const x = (i * 83.7 + Math.sin(i) * 27 + t * 15) % w;
        const y = (i * 67.3 + t * (scene === 'snow' ? 18 : 210)) % h;
        if (scene === 'snow') { context.beginPath(); context.arc(x, y, 1.6, 0, Math.PI * 2); context.fill(); }
        else { context.beginPath(); context.moveTo(x, y); context.lineTo(x - 4, y + 14); context.stroke(); }
      }
    }
  }
  function tick(timestamp) {
    if (timestamp - lastFrame >= 40) { paint(timestamp); lastFrame = timestamp; }
    frame = requestAnimationFrame(tick);
  }
  function drawScene() {
    cancelAnimationFrame(frame);
    paint(performance.now());
    if (!document.hidden && !reduced.matches && ['cloud','rain','storm','snow','fog'].includes(scene)) frame = requestAnimationFrame(tick);
  }
  refresh.addEventListener('click', update);
  window.addEventListener('resize', resizeScene);
  document.addEventListener('visibilitychange', () => {
    drawScene();
    if (!document.hidden && Date.now() - lastAttempt >= interval) update();
  });
  reduced.addEventListener('change', drawScene);
  setInterval(() => { if (!document.hidden) update(); }, interval);
  resizeScene();
  if (cached) render(cached, Date.now() - cached.saved > interval);
  update();
})();
