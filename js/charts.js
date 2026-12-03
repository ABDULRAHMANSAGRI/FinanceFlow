window.FFCharts = {
  drawBarChart(canvasId, labels, values, colors, unit = '') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (!values.length) return;

    const pad = { top: 22, right: 16, bottom: 38, left: 52 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const maxV = Math.max(0, ...values);
    const minV = Math.min(0, ...values);
    const range = (maxV - minV) || 1;
    const zeroY = pad.top + (maxV / range) * plotH;

    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(pad.left, zeroY);
    ctx.lineTo(W - pad.right, zeroY);
    ctx.stroke();

    const barW = Math.max(18, (plotW / values.length) * 0.55);
    const step = plotW / values.length;

    values.forEach((v, i) => {
      const x = pad.left + i * step + (step - barW) / 2;
      const barH = (Math.abs(v) / range) * plotH;
      const y = v >= 0 ? zeroY - barH : zeroY;

      ctx.fillStyle = Array.isArray(colors) ? colors[i % colors.length] : colors;
      ctx.fillRect(x, y, barW, barH);

      ctx.fillStyle = '#0f172a';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW / 2, H - 14);
      ctx.fillText(v.toFixed(1) + unit, x + barW / 2, v >= 0 ? y - 5 : y + barH + 12);
    });
  }
};
