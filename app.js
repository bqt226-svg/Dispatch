'use strict';
const byId = id => document.getElementById(id);
const storageKey = 'dispatch.shift-journal.v1';
const shiftType = byId('shift-type');

function localDate(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

function render() {
  let requests;
  try {
    requests = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(requests)) throw new Error('Invalid journal');
  } catch {
    for (const id of ['total', 'active', 'closed', 'urgent', 'average']) byId(id).textContent = '—';
    return;
  }

  const today = localDate(new Date());
  const selected = requests.filter(request => request.shift === today && request.shiftType === shiftType.value);
  const completed = selected.filter(request => request.status === 'Закрыта');
  const duration = completed.reduce((sum, request) => sum + request.closedAt - request.createdAt, 0);
  byId('total').textContent = selected.length;
  byId('active').textContent = selected.filter(request => request.status === 'В работе').length;
  byId('closed').textContent = completed.length;
  byId('urgent').textContent = selected.filter(request => request.priority === 'Срочный' && request.status !== 'Закрыта').length;
  byId('average').textContent = completed.length ? Math.round(duration / completed.length / 60000) + ' мин' : '—';
}

shiftType.addEventListener('change', render);
render();
