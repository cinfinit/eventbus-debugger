let autoRefreshInterval = null;

function formatDate(ts) {
  return new Date(ts).toLocaleString();
}

function loadLogs() {
  fetch('/api/event-logs')
    .then((res) => res.json())
    .then((logs) => {
      renderLogs(logs);
    });
}

function renderLogs(logs) {
  const fromDate = new Date(document.getElementById('fromDate').value).getTime() || 0;
  const toDate = new Date(document.getElementById('toDate').value).getTime() || Infinity;
  const selectedType = document.getElementById('eventType').value;

  const tbody = document.getElementById('logTable');
  tbody.innerHTML = '';

  const uniqueTypes = new Set();

  logs
    .filter(log => {
      uniqueTypes.add(log.type);
      return log.timestamp >= fromDate &&
             log.timestamp <= toDate &&
             (selectedType === '' || log.type === selectedType);
    })
    .reverse()
    .forEach(log => {
      const row = document.createElement('tr');

      row.innerHTML = `
        <td>${log.type}</td>
        <td>${log.target}</td>
        <td><pre>${JSON.stringify(log.payload, null, 2)}</pre></td>
        <td>${formatDate(log.timestamp)}</td>
      `;

      tbody.appendChild(row);
    });

  populateEventTypeDropdown(uniqueTypes);
}

function populateEventTypeDropdown(types) {
  const select = document.getElementById('eventType');
  const current = select.value;

  // Avoid re-populating if already filled
  if (select.dataset.populated === 'true') return;

  types.forEach(type => {
    const option = document.createElement('option');
    option.value = type;
    option.textContent = type;
    select.appendChild(option);
  });

  select.value = current;
  select.dataset.populated = 'true';
}

function toggleAutoRefresh() {
  const checkbox = document.getElementById('autoRefresh');

  if (checkbox.checked) {
    autoRefreshInterval = setInterval(loadLogs, 5000);
  } else {
    clearInterval(autoRefreshInterval);
  }
}

document.getElementById('autoRefresh').addEventListener('change', toggleAutoRefresh);

// Initial load
loadLogs();
toggleAutoRefresh();
