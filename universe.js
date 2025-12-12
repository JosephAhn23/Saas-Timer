// ===== IN-MEMORY STATE ONLY =====
let rows = [];
let startTime = null;
let interval = null;

const headers = ["date", "start_time", "stop_time", "duration_sec"];

// ===== ELEMENTS =====
const newCsvBtn = document.getElementById("newCsv");
const importInput = document.getElementById("importCsv");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const timerEl = document.getElementById("timer");
const statusEl = document.getElementById("status");

// ===== HELPERS =====
const pad = n => String(n).padStart(2, "0");
const format = sec =>
  `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;

function downloadCSV(csvText) {
  const a = document.createElement("a");
  a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csvText);
  a.download = "universe.csv";

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ===== CREATE NEW CSV =====
newCsvBtn.onclick = () => {
  rows = [];
  const csv = headers.join(",") + "\n";
  downloadCSV(csv);
  statusEl.textContent = "New CSV created (headers only)";
};

// ===== IMPORT CSV =====
importInput.onchange = e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const lines = reader.result.trim().split("\n");

    rows = lines.length > 1
      ? lines.slice(1).map(line => {
          const [date, start, stop, dur] = line.split(",");
          return {
            date,
            start_time: start,
            stop_time: stop,
            duration_sec: dur
          };
        })
      : [];

    statusEl.textContent = `CSV loaded (${rows.length} rows)`;
  };

  reader.readAsText(file);
};

// ===== TIMER =====
startBtn.onclick = () => {
  if (interval) return;

  startTime = Date.now();
  interval = setInterval(() => {
    const sec = Math.floor((Date.now() - startTime) / 1000);
    timerEl.textContent = format(sec);
  }, 1000);
};

stopBtn.onclick = () => {
  if (!interval) return;

  clearInterval(interval);
  interval = null;

  const end = Date.now();
  const duration = Math.floor((end - startTime) / 1000);

  rows.push({
    date: new Date().toISOString().slice(0, 10),
    start_time: new Date(startTime).toISOString().slice(11, 19),
    stop_time: new Date(end).toISOString().slice(11, 19),
    duration_sec: duration
  });

  const csv = [
    headers.join(","),
    ...rows.map(r => headers.map(h => r[h]).join(","))
  ].join("\n");

  downloadCSV(csv);

  timerEl.textContent = "00:00:00";
  startTime = null;
  statusEl.textContent = "Row added & CSV downloaded";
};
