const cities = {
  copenhagen: { name: 'Copenhagen', temp: 18, high: 21, low: 13, condition: 'Mostly sunny', glyph: '☀', days: [ ['THU', '22', '☀', 18, 13], ['FRI', '23', '☁', 19, 14], ['SAT', '24', '◒', 17, 12], ['SUN', '25', '☀', 20, 14], ['MON', '26', '☁', 18, 13], ['TUE', '27', '☂', 16, 11], ['WED', '28', '☀', 19, 12] ] },
  london: { name: 'London', temp: 16, high: 18, low: 12, condition: 'Partly cloudy', glyph: '◒', days: [ ['THU', '22', '◒', 16, 12], ['FRI', '23', '☂', 17, 13], ['SAT', '24', '☁', 18, 12], ['SUN', '25', '☀', 20, 13], ['MON', '26', '☀', 21, 14], ['TUE', '27', '☁', 18, 12], ['WED', '28', '☂', 16, 11] ] },
  tokyo: { name: 'Tokyo', temp: 29, high: 32, low: 25, condition: 'Clear skies', glyph: '☀', days: [ ['THU', '22', '☀', 29, 25], ['FRI', '23', '☀', 31, 26], ['SAT', '24', '☂', 28, 24], ['SUN', '25', '☂', 27, 23], ['MON', '26', '◒', 29, 24], ['TUE', '27', '☀', 30, 25], ['WED', '28', '☀', 31, 26] ] },
  'san francisco': { name: 'San Francisco', temp: 19, high: 23, low: 14, condition: 'Coastal sunshine', glyph: '☀', days: [ ['THU', '22', '☀', 19, 14], ['FRI', '23', '☀', 21, 15], ['SAT', '24', '☁', 20, 14], ['SUN', '25', '☀', 22, 15], ['MON', '26', '☀', 23, 15], ['TUE', '27', '☁', 21, 14], ['WED', '28', '☀', 22, 15] ] }
};

let activeCity = cities.copenhagen;
let unit = 'C';

const $ = (selector) => document.querySelector(selector);
const convert = (value) => unit === 'C' ? value : Math.round(value * 9 / 5 + 32);
const degree = (value) => `${convert(value)}°`;

function render() {
  $('#cityName').textContent = activeCity.name;
  $('#temperature').textContent = convert(activeCity.temp);
  $('#unitLabel').textContent = unit;
  $('#condition').textContent = activeCity.condition;
  $('#currentGlyph').textContent = activeCity.glyph;
  $('.range').innerHTML = `<span>H ${degree(activeCity.high)}</span><span>L ${degree(activeCity.low)}</span>`;
  $('#forecastGrid').innerHTML = activeCity.days.map(([day, date, glyph, high, low], index) => `
    <article class="forecast-day">
      <h3>${day} <span class="small-date">${date}</span></h3>
      <div class="forecast-icon">${glyph}</div>
      <div class="forecast-temps"><span>${degree(high)}</span><span>${degree(low)}</span></div>
    </article>`).join('');
  document.querySelectorAll('[data-unit]').forEach((button) => button.classList.toggle('selected', button.dataset.unit === unit));
}

$('#searchForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const query = $('#cityInput').value.trim().toLowerCase();
  const match = Object.entries(cities).find(([key, city]) => key === query || city.name.toLowerCase() === query);
  if (match) {
    activeCity = match[1];
    $('#searchHint').textContent = `Showing a gentle outlook for ${activeCity.name}`;
    $('#cityInput').value = '';
    render();
  } else {
    $('#searchHint').textContent = 'Try London, Tokyo, or San Francisco';
    $('#cityInput').focus();
  }
});

document.querySelectorAll('[data-unit]').forEach((button) => button.addEventListener('click', () => {
  unit = button.dataset.unit;
  render();
}));

$('#themeButton').addEventListener('click', () => document.body.classList.toggle('quiet'));
$('#locationButton').addEventListener('click', () => {
  $('#searchHint').textContent = 'Location found: showing Copenhagen';
  activeCity = cities.copenhagen;
  render();
});

render();
