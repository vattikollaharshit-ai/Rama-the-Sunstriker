// charts-local.js - drawing helper (high-DPR aware)
window.localCharts = (function(){
  function fitCanvas(canvas){ const dpr = window.devicePixelRatio || 1; const w = canvas.clientWidth; const h = canvas.clientHeight; canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr); canvas.getContext('2d').scale(dpr,dpr); }
  function drawBar(canvas, labels, values, opts){
    fitCanvas(canvas); const ctx = canvas.getContext('2d'); ctx.clearRect(0,0,canvas.width,canvas.height);
    const w = canvas.clientWidth, h = canvas.clientHeight, pad = 28; const maxv = Math.max(1,...values);
    const barW = ((w-2*pad)/(labels.length||1)) - 10; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let i=0;i<labels.length;i++){ const x = pad + i*(barW+10) + barW/2; const barH = (values[i]/maxv)*(h-2*pad); ctx.fillStyle = (opts&&opts.color) || '#FFD166'; ctx.fillRect(x-barW/2, h-pad-barH, barW, barH); ctx.fillStyle='#ffffff'; ctx.fillText(labels[i], x, h-6); ctx.fillText(values[i], x, h-pad-barH-6); }
  }
  function drawLine(canvas, labels, values, opts){
    fitCanvas(canvas); const ctx = canvas.getContext('2d'); ctx.clearRect(0,0,canvas.width,canvas.height);
    const w = canvas.clientWidth, h = canvas.clientHeight, pad = 28; const maxv = Math.max(1,...values);
    ctx.beginPath(); ctx.lineWidth=3; ctx.strokeStyle=(opts&&opts.color)||'#7C3AED';
    for(let i=0;i<values.length;i++){ const x = pad + (i * (w-2*pad) / Math.max(1, values.length-1)); const y = h-pad - (values[i]/maxv)*(h-2*pad); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
    ctx.stroke();
    ctx.fillStyle='#ffffff'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let i=0;i<values.length;i++){ const x = pad + (i * (w-2*pad) / Math.max(1, values.length-1)); const y = h-pad - (values[i]/maxv)*(h-2*pad); ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill(); ctx.fillText(values[i], x, y-8); ctx.fillText(labels[i], x, h-6); }
  }
  return { drawBar, drawLine };
})();