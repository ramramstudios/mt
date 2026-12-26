// Share of the year still ahead, times checks per year. Once the year has no
// checks left, plan for all of next year's.
function estimateChecksLeft(checksPerYear, now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear() + 1, 0, 1);
  return Math.round(((end - now) / (end - start)) * checksPerYear) || checksPerYear;
}

// Percent of each remaining check that lands exactly on the max.
function percentToMax(max, contributed, gross, checksLeft) {
  return ((max - contributed) / (gross * checksLeft)) * 100;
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

function wholePercentLine(percent, max, contributed, gross, checksLeft) {
  const diff = contributed + (gross * checksLeft * percent) / 100 - max;
  if (Math.abs(diff) < 0.005) return `${percent}% → exact`;
  return `${percent}% → ${usd(Math.abs(diff))} ${diff < 0 ? 'under' : 'over'}`;
}

function update() {
  if (!$('k401-form').checkValidity()) return show('–', 'Invalid number');

  const max = Number($('max').value);
  const contributed = Number($('contributed').value);
  const gross = Number($('gross').value);
  const checksLeft = estimateChecksLeft(Number($('frequency').value));

  if (contributed > max) {
    return show('0.000%', `${usd(contributed - max)} over the max`);
  }
  if (contributed === max) return show('0.000%', 'Maxed out');
  if (!gross) return show('–', '');

  const percent = percentToMax(max, contributed, gross, checksLeft);
  if (percent > 100) {
    const total = contributed + gross * checksLeft;
    return show(`${percent.toFixed(3)}%`,
      `Can't max out: 100% → ${usd(total)}`);
  }

  // The tolerance keeps float noise from splitting an exact whole percentage.
  const below = Math.floor(percent + 1e-9);
  const above = Math.ceil(percent - 1e-9);
  show(
    `${percent.toFixed(3)}%`,
    `${usd((gross * percent) / 100)} × ${checksLeft} ${checksLeft === 1 ? 'check' : 'checks'} left`,
    [...new Set([below, above])].map((p) => wholePercentLine(p, max, contributed, gross, checksLeft)),
  );
}

$('k401-form').addEventListener('input', update);
$('k401-form').addEventListener('submit', (e) => e.preventDefault());
update();
