const dataset = [
  {year:2012,creator:'MrBeast',subscribers:0,likes:0,comments:0,growth:0,engagement:0},
  {year:2013,creator:'MrBeast',subscribers:1000,likes:5000,comments:300,growth:0,engagement:5.3},
  {year:2014,creator:'MrBeast',subscribers:20000,likes:100000,comments:5000,growth:1900,engagement:5.25},
  {year:2015,creator:'MrBeast',subscribers:100000,likes:800000,comments:40000,growth:400,engagement:8.4},
  {year:2016,creator:'MrBeast',subscribers:500000,likes:5000000,comments:250000,growth:400,engagement:10.5},
  {year:2017,creator:'MrBeast',subscribers:5000000,likes:60000000,comments:3000000,growth:900,engagement:12.6},
  {year:2018,creator:'MrBeast',subscribers:10000000,likes:150000000,comments:8000000,growth:100,engagement:15.8},
  {year:2019,creator:'MrBeast',subscribers:28000000,likes:450000000,comments:20000000,growth:180,engagement:16.8},
  {year:2020,creator:'MrBeast',subscribers:50000000,likes:900000000,comments:45000000,growth:78.6,engagement:18.9},
  {year:2021,creator:'MrBeast',subscribers:85000000,likes:1800000000,comments:90000000,growth:70,engagement:22.2},
  {year:2022,creator:'MrBeast',subscribers:120000000,likes:3200000000,comments:150000000,growth:41.2,engagement:27.9},
  {year:2023,creator:'MrBeast',subscribers:220000000,likes:7000000000,comments:350000000,growth:83.3,engagement:33.4},
  {year:2024,creator:'MrBeast',subscribers:330000000,likes:12000000000,comments:600000000,growth:50,engagement:38.2},
  {year:2025,creator:'MrBeast',subscribers:450000000,likes:18000000000,comments:900000000,growth:36.4,engagement:42},
  {year:2026,creator:'MrBeast',subscribers:500000000,likes:22000000000,comments:1100000000,growth:11.1,engagement:46.2},
  {year:2021,creator:'ZackDFilms',subscribers:100000,likes:1000000,comments:50000,growth:0,engagement:10.5},
  {year:2022,creator:'ZackDFilms',subscribers:5000000,likes:100000000,comments:5000000,growth:4900,engagement:21},
  {year:2023,creator:'ZackDFilms',subscribers:12000000,likes:500000000,comments:20000000,growth:140,engagement:43.3},
  {year:2024,creator:'ZackDFilms',subscribers:20000000,likes:1200000000,comments:50000000,growth:66.7,engagement:62.5},
  {year:2025,creator:'ZackDFilms',subscribers:25000000,likes:2000000000,comments:80000000,growth:25,engagement:83.2},
  {year:2026,creator:'ZackDFilms',subscribers:28000000,likes:2500000000,comments:100000000,growth:12,engagement:92.9}
];

const state = { creator: 'MrBeast', targetYear: 2029, growth: 18, engagement: null, metric: 'subscribers' };
const creatorInfo = {
  MrBeast: {
    name: 'James Stephen “Jimmy” Donaldson', birthday: 'May 7, 1998',
    origin: 'Wichita, Kansas, USA', started: '2012',
    description: 'American YouTuber known for large-scale challenges, giveaways, and philanthropy.'
  },
  ZackDFilms: {
    name: 'Zack D. Films (public name)', birthday: 'December 28, 1992 (reported)',
    origin: 'United States', started: '2021',
    description: 'American creator known for fast-paced 3D animated shorts about facts, history, and how things work.'
  }
};
const $ = selector => document.querySelector(selector);
const creatorRows = creator => dataset.filter(d => d.creator === creator).sort((a,b) => a.year-b.year);
const latest = creator => creatorRows(creator).at(-1);
const compact = n => new Intl.NumberFormat('en-US', { notation:'compact', maximumFractionDigits: n >= 1e9 ? 2 : 1 }).format(n);
const full = n => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);

function calculate() {
  const base = latest(state.creator);
  const rows = creatorRows(state.creator);
  const years = state.targetYear - base.year;
  const projectedSubs = base.subscribers * Math.pow(1 + state.growth / 100, years);
  const cagr = field => {
    const periods = field === 'comments' ? 1 : 3;
    const start = rows[Math.max(0, rows.length-1-periods)];
    const trendYears = Math.max(1, base.year-start.year);
    return Math.pow(base[field]/Math.max(1,start[field]), 1/trendYears)-1;
  };
  const blendedRate = field => Math.max(-.95, (state.growth/100+cagr(field))/2);
  let likeRate = blendedRate('likes');
  let commentRate = blendedRate('comments');
  const likeShare = base.likes / (base.likes + base.comments || 1);
  const commentShare = base.comments / (base.likes + base.comments || 1);
  let projectedLikes = base.likes*Math.pow(1+likeRate,years);
  let projectedComments = base.comments*Math.pow(1+commentRate,years);
  if (state.engagement !== null) {
    const targetInteractions = projectedSubs*state.engagement;
    projectedLikes = targetInteractions*likeShare;
    projectedComments = targetInteractions*commentShare;
    likeRate = Math.pow(projectedLikes/base.likes,1/years)-1;
    commentRate = Math.pow(projectedComments/base.comments,1/years)-1;
  }
  return { base, years, projectedSubs, projectedLikes, projectedComments, likeRate, commentRate };
}

function updateDashboard() {
  const result = calculate();
  $('#dashboard-creator').textContent = state.creator;
  $('#hero-subs').textContent = `${compact(result.projectedSubs)} subscribers`;
  $('#scenario-summary').textContent = `${state.growth}% annual growth through ${state.targetYear}, compounded from the ${result.base.year} dataset baseline.`;
  $('#current-subs-year').textContent = result.base.year;
  $('#predicted-subs-year').textContent = state.targetYear;
  $('#current-subs').textContent = compact(result.base.subscribers);
  $('#projected-subs').textContent = compact(result.projectedSubs);
  $('#current-likes-year').textContent = result.base.year;
  $('#predicted-likes-year').textContent = state.targetYear;
  $('#current-likes').textContent = compact(result.base.likes);
  $('#projected-likes').textContent = compact(result.projectedLikes);
  $('#current-comments-year').textContent = result.base.year;
  $('#predicted-comments-year').textContent = state.targetYear;
  $('#current-comments').textContent = compact(result.base.comments);
  $('#projected-comments').textContent = compact(result.projectedComments);
  renderChart(result);
}

function renderChart(result) {
  const host = $('#chart');
  const metricConfig = {
    subscribers: { field:'subscribers', label:'Subscribers', title:'Subscriber trajectory', color:'#23644c', forecast:'#ff7657', fill:'#c9f04b', intervals:5 },
    likes: { field:'likes', label:'Likes', title:'Like trajectory', color:'#e6533b', forecast:'#f4a62a', fill:'#ff9179', intervals:8 },
    comments: { field:'comments', label:'Comments', title:'Comment trajectory', color:'#356fc7', forecast:'#8055c7', fill:'#91c8ff', intervals:3 }
  }[state.metric];
  const history = creatorRows(state.creator).map(d => ({...d, chartValue:d[metricConfig.field]}));
  const forecast = [];
  const span = state.targetYear-result.base.year;
  const sampleStep = Math.max(1, Math.ceil(span/100));
  for (let year=result.base.year; year<=state.targetYear; year+=sampleStep) {
    const yearSubs = result.base.subscribers * Math.pow(1+state.growth/100, year-result.base.year);
    const elapsed = year-result.base.year;
    const values = {
      subscribers:yearSubs,
      likes:result.base.likes*Math.pow(1+result.likeRate,elapsed),
      comments:result.base.comments*Math.pow(1+result.commentRate,elapsed)
    };
    forecast.push({ year, chartValue:values[state.metric], forecast:true });
  }
  const finalValues = {subscribers:result.projectedSubs, likes:result.projectedLikes, comments:result.projectedComments};
  if (forecast.at(-1).year !== state.targetYear) forecast.push({year:state.targetYear, chartValue:finalValues[state.metric], forecast:true});
  const all = [...history, ...forecast.slice(1)];
  const width = Math.max(host.clientWidth || 700, 320), height = host.clientHeight || 310;
  const pad = {top:20,right:12,bottom:34,left:54};
  const minYear = history[0].year, maxYear = state.targetYear;
  const maxVal = Math.max(...all.map(d=>d.chartValue))*1.08 || 1;
  const x = year => pad.left+(year-minYear)/(maxYear-minYear||1)*(width-pad.left-pad.right);
  const y = value => height-pad.bottom-(value/maxVal)*(height-pad.top-pad.bottom);
  const points = rows => rows.map(d=>`${x(d.year)},${y(d.chartValue)}`).join(' ');
  const ticks = Array.from({length:metricConfig.intervals+1}, (_,i) => {
    const ratio = i/metricConfig.intervals;
    return {v:maxVal*ratio,y:y(maxVal*ratio)};
  });
  const yearStep = Math.max(1, Math.ceil((maxYear-minYear)/6));
  const years = all.filter((d,i)=>i===0 || d.year===maxYear || (d.year-minYear)%yearStep===0).map(d=>d.year).filter((v,i,a)=>a.indexOf(v)===i);
  const historyArea = `${x(history[0].year)},${height-pad.bottom} ${points(history)} ${x(history.at(-1).year)},${height-pad.bottom}`;
  const forecastArea = `${x(forecast[0].year)},${height-pad.bottom} ${points(forecast)} ${x(forecast.at(-1).year)},${height-pad.bottom}`;
  host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="metric-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${metricConfig.fill}" stop-opacity=".32"/><stop offset="1" stop-color="${metricConfig.fill}" stop-opacity=".02"/></linearGradient></defs>
    ${ticks.map(t=>`<line x1="${pad.left}" y1="${t.y}" x2="${width-pad.right}" y2="${t.y}" stroke="#e2e5dc"/><text x="${pad.left-9}" y="${t.y+4}" text-anchor="end" fill="#778179" font-size="10">${compact(t.v)}</text>`).join('')}
    ${years.map(v=>`<text x="${x(v)}" y="${height-9}" text-anchor="middle" fill="#778179" font-size="10">${v}</text>`).join('')}
    <polygon class="series-area" points="${historyArea}" fill="url(#metric-fill)"/>
    <polygon class="series-area" points="${forecastArea}" fill="${metricConfig.forecast}" fill-opacity=".07"/>
    <polyline class="series-line" points="${points(history)}" fill="none" stroke="${metricConfig.color}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    <polyline class="series-line" points="${points(forecast)}" fill="none" stroke="${metricConfig.forecast}" stroke-width="4" stroke-dasharray="9 7" stroke-linejoin="round" stroke-linecap="round"/>
    ${all.map(d=>`<circle class="data-point" data-year="${d.year}" data-value="${d.chartValue}" data-label="${metricConfig.label}" cx="${x(d.year)}" cy="${y(d.chartValue)}" r="5" fill="${d.forecast?metricConfig.forecast:metricConfig.color}" stroke="#fffef8" stroke-width="2"/>`).join('')}
  </svg>`;
  $('#chart-title').textContent = metricConfig.title;
  $('.chart-card').dataset.metric = state.metric;
  $('.dot.historical').style.background = metricConfig.color;
  $('.dot.forecast').style.background = metricConfig.forecast;
  host.setAttribute('aria-label', `${state.creator} ${metricConfig.label.toLowerCase()} trajectory line chart`);
  host.querySelectorAll('.data-point').forEach(point => {
    point.addEventListener('mouseenter', e => showTooltip(e.currentTarget));
    point.addEventListener('mouseleave', hideTooltip);
  });
}

function showTooltip(point) {
  const tip = $('#chart-tooltip'), chartBox = $('.chart-card').getBoundingClientRect(), pointBox = point.getBoundingClientRect();
  tip.innerHTML = `<strong>${point.dataset.year}</strong><br>${full(Number(point.dataset.value))} ${point.dataset.label.toLowerCase()}`;
  tip.hidden = false;
  tip.style.left = `${pointBox.left-chartBox.left+pointBox.width/2}px`;
  tip.style.top = `${pointBox.top-chartBox.top}px`;
}
function hideTooltip() { $('#chart-tooltip').hidden = true; }

function renderComparison() {
  const host = $('#comparison');
  const years = [...new Set(dataset.map(d=>d.year))].sort((a,b)=>a-b);
  const max = Math.max(...dataset.map(d=>d.subscribers));
  host.innerHTML = years.map(year => {
    const rows = dataset.filter(d=>d.year===year);
    return rows.map(d=>`<div class="comparison-row ${d.creator==='ZackDFilms'?'zack':''}" title="${d.creator}: ${full(d.subscribers)} subscribers">
      <img class="mini-avatar${d.creator==='MrBeast'?' mini-logo':''}" src="${d.creator==='MrBeast'?'assets/mrbeast-logo.png':'assets/zackdfilms.jpg'}" alt="${d.creator}">
      <span>${year} · ${d.creator==='ZackDFilms'?'Zack':'MrBeast'}</span>
      <div class="comparison-track"><div class="comparison-bar" style="width:${Math.max(.25,d.subscribers/max*100)}%"></div></div>
      <strong>${compact(d.subscribers)}</strong>
    </div>`).join('');
  }).join('');
}

function setCreator(creator) {
  state.creator = creator;
  $('#creator').value = creator;
  const isMrBeast = creator === 'MrBeast';
  const photo = isMrBeast ? 'assets/mrbeast-logo.png' : 'assets/zackdfilms.jpg';
  $('#selected-channel').innerHTML = `<img class="creator-photo creator-photo-small${isMrBeast?' logo-image':''}" src="${photo}" alt=""><span><strong>${creator}</strong><small>Forecast baseline: ${latest(creator).year}</small></span>`;
  $('#dashboard-portrait').src = photo;
  $('#dashboard-portrait').classList.toggle('logo-image', isMrBeast);
  $('#dashboard-portrait').alt = isMrBeast ? 'MrBeast channel logo' : 'ZackDFilms';
  const info = creatorInfo[creator];
  $('#info-name').textContent = info.name;
  $('#info-birthday').textContent = info.birthday;
  $('#info-origin').textContent = info.origin;
  $('#info-started').textContent = info.started;
  $('#creator-description').textContent = info.description;
  document.querySelectorAll('.toggle').forEach(btn => {
    const active = btn.dataset.creator === creator;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  updateDashboard();
}

$('#prediction-form').addEventListener('submit', event => {
  event.preventDefault();
  const targetYear = Number($('#target-year').value);
  const growth = Number($('#growth-rate').value);
  const engagementText = $('#engagement').value.trim();
  const error = $('#form-error');
  if (targetYear <= latest($('#creator').value).year) {
    error.textContent = `Choose a year after ${latest($('#creator').value).year}.`;
    error.hidden = false;
    return;
  }
  const preview = latest($('#creator').value).subscribers * Math.pow(1 + growth / 100, targetYear-latest($('#creator').value).year);
  if (!Number.isFinite(preview)) {
    error.textContent = 'That year and growth combination produces a number too large to display. Try a lower growth rate.';
    error.hidden = false;
    return;
  }
  error.hidden = true;
  state.creator = $('#creator').value;
  state.targetYear = targetYear;
  state.growth = growth;
  state.engagement = engagementText === '' ? null : Number(engagementText);
  setCreator(state.creator);
});

document.querySelectorAll('.toggle').forEach(btn => btn.addEventListener('click', () => setCreator(btn.dataset.creator)));
document.querySelectorAll('.metric-card').forEach(btn => btn.addEventListener('click', () => {
  state.metric = btn.dataset.metric;
  document.querySelectorAll('.metric-card').forEach(card => {
    const selected = card === btn;
    card.classList.toggle('is-selected', selected);
    card.setAttribute('aria-pressed', String(selected));
  });
  renderChart(calculate());
}));
window.addEventListener('resize', () => renderChart(calculate()));
renderComparison();
updateDashboard();
