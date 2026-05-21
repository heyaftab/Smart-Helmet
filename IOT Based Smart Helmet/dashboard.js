const hrData = Array.from({ length: 60 }, (_, i) => 78 + Math.sin(i * 0.3) * 6 + Math.random() * 4);
const labels = Array.from({ length: 60 }, (_, i) => i);
const hrCtx = document.getElementById('hrChart');

const hrChart = new Chart(hrCtx, {
  type: 'line',
  data: {
    labels,
    datasets: [{
      label: 'HR',
      data: [...hrData],
      borderColor: '#00b8ff',
      borderWidth: 1.5,
      pointRadius: 0,
      tension: 0.4,
      fill: true,
      backgroundColor: 'rgba(0,184,255,0.07)',
    }],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 0 },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      x: { display: false },
      y: {
        min: 65,
        max: 105,
        grid: { color: 'rgba(128,128,128,0.1)' },
        ticks: {
          color: '#888',
          font: { size: 10 },
          stepSize: 10,
        },
      },
    },
  },
});

let time = 0;
let alertIdx = 0;
const alertLog = document.getElementById('alert-log');

const alertMsgs = [
  ['ok', 'Haptic feedback test passed'],
  ['warn', 'PIR Left: motion detected at 2m'],
  ['ok', 'Telegram alert dispatched'],
  ['warn', 'Impact threshold approached: 1.8G'],
  ['ok', 'GPS 3D fix acquired'],
  ['danger', 'IMPACT DETECTED: 3.1G — alert sent'],
  ['ok', 'Impact cleared — standby mode'],
  ['warn', 'Battery dropping — 55%'],
];

function pad(n) {
  return String(n).padStart(2, '0');
}

function tick() {
  time += 1;
  const now = new Date();

  document.getElementById('ts').textContent = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())} UTC`;

  const baseHR = 80 + Math.sin(time * 0.04) * 8;
  const newHR = Math.round(baseHR + (Math.random() - 0.5) * 6);
  hrData.shift();
  hrData.push(newHR);
  hrChart.data.datasets[0].data = [...hrData];
  hrChart.update('none');
  document.getElementById('hr').textContent = newHR;

  const temp = (37.0 + Math.sin(time * 0.02) * 0.4 + (Math.random() - 0.5) * 0.1).toFixed(1);
  document.getElementById('temp').textContent = `${temp}°`;
  const ti = parseFloat(temp);

  const tempStatus = document.getElementById('temp-status');
  if (ti > 37.8) {
    tempStatus.textContent = 'Elevated';
    tempStatus.className = 'metric-sub warn';
  } else {
    tempStatus.textContent = 'Normal range';
    tempStatus.className = 'metric-sub ok';
  }

  const hasImpact = time % 47 === 0;
  const gVal = hasImpact ? (2.8 + Math.random() * 0.6).toFixed(1) : (0.1 + Math.random() * 0.4).toFixed(1);
  document.getElementById('impact-v').textContent = gVal;
  const impactStatus = document.getElementById('impact-status');
  if (parseFloat(gVal) > 2.0) {
    impactStatus.textContent = 'IMPACT!';
    impactStatus.className = 'metric-sub danger';
  } else {
    impactStatus.textContent = 'No impact';
    impactStatus.className = 'metric-sub ok';
  }

  const hasPIR = time % 31 === 0;
  const pirStatus = document.getElementById('pir-status');
  const pirDot = document.getElementById('pir-l-dot');
  const pirValue = document.getElementById('pir-l-val');
  const pirCount = document.getElementById('pir-v');

  if (hasPIR) {
    pirCount.textContent = '1';
    pirStatus.textContent = 'Motion L';
    pirStatus.className = 'metric-sub warn';
    pirDot.className = 'dot dot-warn';
    pirValue.textContent = 'MOTION';
    pirValue.className = 'sensor-val warn';
  } else {
    pirCount.textContent = '0';
    pirStatus.textContent = 'All clear';
    pirStatus.className = 'metric-sub ok';
    pirDot.className = 'dot dot-ok';
    pirValue.textContent = 'Active';
    pirValue.className = 'sensor-val ok';
  }

  document.getElementById('ax').textContent = ((Math.random() - 0.5) * 0.4).toFixed(2);
  document.getElementById('ay').textContent = ((Math.random() - 0.5) * 0.4).toFixed(2);
  document.getElementById('az').textContent = (9.81 + (Math.random() - 0.5) * 0.1).toFixed(2);
  document.getElementById('gx').textContent = `${((Math.random() - 0.5) * 5).toFixed(1)}°`;
  document.getElementById('gy').textContent = `${((Math.random() - 0.5) * 5).toFixed(1)}°`;
  document.getElementById('gz').textContent = `${((Math.random() - 0.5) * 3).toFixed(1)}°`;

  if (time % 12 === 0 && alertIdx < alertMsgs.length) {
    const [type, msg] = alertMsgs[alertIdx++];
    const ts = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
    const div = document.createElement('div');
    div.className = `alert-item alert-${type}`;
    div.innerHTML = `<div><div>${msg}</div><div class="alert-time">${ts}</div></div>`;
    alertLog.appendChild(div);
    alertLog.scrollTop = alertLog.scrollHeight;
    if (alertLog.children.length > 6) {
      alertLog.removeChild(alertLog.firstChild);
    }
  }
}

setInterval(tick, 1000);
tick();
