const tempInput = document.getElementById('tempInput');
const unitSelect = document.getElementById('unitSelect');
const convertBtn = document.getElementById('convertBtn');
const errorEl = document.getElementById('error');
const outC = document.getElementById('outC');
const outF = document.getElementById('outF');
const outK = document.getElementById('outK');

function isValidNumber(str){
  if(!str) return false;
  const s = str.trim();
  // Accept simple decimal numbers with optional leading -
  return /^-?\d+(?:\.\d+)?$/.test(s);
}

function showError(msg){
  errorEl.textContent = msg || '';
}

function round(v){ return Math.round(v*100)/100 }

function checkAbsoluteZero(val, unit){
  if(unit === 'C' && val < -273.15) return 'Temperature below absolute zero (−273.15 °C).';
  if(unit === 'K' && val < 0) return 'Temperature below absolute zero (0 K).';
  if(unit === 'F' && val < -459.67) return 'Temperature below absolute zero (−459.67 °F).';
  return '';
}

function formatValue(v, label){
  return `${round(v).toFixed(2)} ${label}`;
}

function convert(){
  const raw = tempInput.value;
  const unit = unitSelect.value;
  if(!isValidNumber(raw)){
    showError('Please enter a valid numeric temperature.');
    return;
  }
  const num = parseFloat(raw.trim());
  const absMsg = checkAbsoluteZero(num, unit);
  if(absMsg){
    showError(absMsg);
    outC.textContent = outF.textContent = outK.textContent = '—';
    return;
  }
  showError('');

  let c,f,k;
  if(unit === 'C'){
    c = num;
    f = c * 9/5 + 32;
    k = c + 273.15;
  } else if(unit === 'F'){
    f = num;
    c = (f - 32) * 5/9;
    k = c + 273.15;
  } else {
    k = num;
    c = k - 273.15;
    f = c * 9/5 + 32;
  }

  outC.textContent = formatValue(c, '°C');
  outF.textContent = formatValue(f, '°F');
  outK.textContent = formatValue(k, 'K');
}

function validateAndToggle(){
  if(!isValidNumber(tempInput.value)){
    showError('Please enter a valid numeric temperature.');
    convertBtn.disabled = true;
  } else {
    showError('');
    convertBtn.disabled = false;
  }
}

tempInput.addEventListener('input', validateAndToggle);
unitSelect.addEventListener('change', ()=>{/* keep user control; no auto convert */});
convertBtn.addEventListener('click', convert);
tempInput.addEventListener('keydown', (e)=>{ if(e.key === 'Enter'){ convert(); } });

// initial state
convertBtn.disabled = true;
