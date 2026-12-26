// Uses $ and usd from app.js. All math is in whole cents.
const CARDS = ['cc1', 'cc2'];
const cents = (id) => Math.round(Number($(id).value) * 100);

// The check is already in checking. Whatever is left above the goal after the
// card payments goes to savings; a negative result has to come from savings.
function toSavings({ before, check, payments, goal }) {
  return before + check - payments.reduce((sum, p) => sum + p, 0) - goal;
}

// The percent and the exact amount drive each other; the last one typed wins.
function syncCard(card, edited) {
  const percent = $(`${card}-percent`);
  const pay = $(`${card}-pay`);
  if (edited !== 'owed') pay.dataset.exact = edited === 'pay' ? 'yes' : '';

  const owed = cents(`${card}-owed`);
  if (!pay.dataset.exact) {
    pay.value = (Math.round((owed * Number(percent.value)) / 100) / 100).toFixed(2);
  } else if (owed) {
    percent.value = Number(((cents(`${card}-pay`) / owed) * 100).toFixed(2));
  }
}

function updateBalancer() {
  const goalText = $('goal').value;
  $('before').placeholder = goalText || '0.00';

  const ready = $('check').value !== '' && $('balancer-form').checkValidity();
  if (!ready) {
    ['cc1-out', 'cc2-out', 'savings-out'].forEach((id) => { $(id).textContent = '–'; });
    $('savings-label').textContent = 'Savings';
    $('balancer-detail').textContent = $('check').value === ''
      ? 'Enter your check to see where to move money.'
      : 'Check the numbers above.';
    return;
  }

  const goal = cents('goal');
  const before = $('before').value === '' ? goal : cents('before');
  const check = cents('check');
  const payments = CARDS.map((card) => cents(`${card}-pay`));
  const savings = toSavings({ before, check, payments, goal });

  CARDS.forEach((card, i) => { $(`${card}-out`).textContent = usd(payments[i] / 100); });
  $('savings-label').textContent = savings < 0 ? 'Savings → checking' : 'Checking → savings';
  $('savings-out').textContent = usd(Math.abs(savings) / 100);

  const overpaid = CARDS.some((card, i) => payments[i] > cents(`${card}-owed`));
  $('balancer-detail').textContent =
    `Checking should show ${usd((before + check) / 100)} now, and ${usd(goal / 100)} after these moves.`
    + (overpaid ? ' You\'re paying a card more than you owe on it.' : '');
}

$('balancer-form').addEventListener('input', (e) => {
  const [card, field] = e.target.id.split('-');
  if (CARDS.includes(card)) syncCard(card, field);
  updateBalancer();
});
$('balancer-form').addEventListener('submit', (e) => e.preventDefault());
updateBalancer();
