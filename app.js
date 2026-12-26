const LIMIT_YEAR = 2027;
const MAX_401K_UNDER_50 = 25000;

// Share of the year still ahead, times checks per year. Before LIMIT_YEAR
// starts that is every check; after it ends, none.
function estimateChecksLeft(checksPerYear, now = new Date()) {
  const start = new Date(LIMIT_YEAR, 0, 1);
  const end = new Date(LIMIT_YEAR + 1, 0, 1);
  const share = Math.min(1, Math.max(0, (end - now) / (end - start)));
  return Math.round(share * checksPerYear);
}

// Percent of each remaining check that lands exactly on the limit.
function percentToMax(contributed, gross, checksLeft) {
  return ((MAX_401K_UNDER_50 - contributed) / (gross * checksLeft)) * 100;
}

const $ = (id) => document.getElementById(id);
const usd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

function show(percent, detail, whole = []) {
  $('percent').textContent = percent;
  $('detail').textContent = detail;
  $('whole').replaceChildren(...whole.map((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
}

function wholePercentLine(percent, contributed, gross, checksLeft) {
  const diff = contributed + (gross * checksLeft * percent) / 100 - MAX_401K_UNDER_50;
  if (Math.abs(diff) < 0.005) return `${percent}% hits the limit exactly`;
  return `${percent}% ends the year ${usd(Math.abs(diff))} ${diff < 0 ? 'under' : 'over'} the limit`;
}

function update() {
  if (!$('k401-form').checkValidity()) return show('–', 'Check the numbers above.');

  const contributed = Number($('contributed').value);
  const gross = Number($('gross').value);
  const checksLeft = Number($('checks-left').value);

  if (contributed > MAX_401K_UNDER_50) {
    return show('0.000%', `You're ${usd(contributed - MAX_401K_UNDER_50)} over the limit.`);
  }
  if (contributed === MAX_401K_UNDER_50) return show('0.000%', "You've hit the limit for the year.");
  if (!gross) return show('–', 'Enter your gross check to see your percentage.');
  if (!checksLeft) return show('–', 'No checks left this year.');

  const percent = percentToMax(contributed, gross, checksLeft);
  if (percent > 100) {
    const total = contributed + gross * checksLeft;
    return show(`${percent.toFixed(3)}%`,
      `That's more than your whole check. Even at 100% you'd end the year at ${usd(total)}.`);
  }

  // The tolerance keeps float noise from splitting an exact whole percentage.
  const below = Math.floor(percent + 1e-9);
  const above = Math.ceil(percent - 1e-9);
  show(
    `${percent.toFixed(3)}%`,
    `${usd((gross * percent) / 100)} from each of your ${checksLeft} remaining checks reaches ${usd(MAX_401K_UNDER_50)}.`,
    [...new Set([below, above])].map((p) => wholePercentLine(p, contributed, gross, checksLeft)),
  );
}

function resetChecksLeft() {
  $('checks-left').value = estimateChecksLeft(Number($('frequency').value));
}

$('year').textContent = LIMIT_YEAR;
$('limit').textContent = usd(MAX_401K_UNDER_50);
$('frequency').addEventListener('change', () => { resetChecksLeft(); update(); });
$('k401-form').addEventListener('input', update);
$('k401-form').addEventListener('submit', (e) => e.preventDefault());
resetChecksLeft();
update();
