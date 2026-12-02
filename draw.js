// 지도 위 조별 경로 그리기 · 강사 화면과 조 화면이 함께 씁니다(2026-12-01 SOL)
// 점은 지도 그림 기준 0~1 비율 좌표 · 번호 동그라미와 화살표 · 하산은 점선(교재 「입산=파란색, 하산=빨간색」 을 여러 조 색과 함께 쓰려고 선 모양으로 구분)
// 게임 서버 자리 · 깃허브 페이지(insolutionlab.github.io/jungle-expedition)에서 열면 맥미니 공개 주소로 묻고, 맥미니에서 열면 같은 자리로 묻습니다
const 맥미니서버 = 'https://mini.tail54b5c5.ts.net/jungle';
function 서버바탕() {
  if (/\.github\.io$/.test(location.hostname)) return 맥미니서버;
  return location.pathname.startsWith('/jungle') ? '/jungle' : '';
}
function 경로그리기(캔버스, 그림, 조들, 크게) {
  const 판 = 캔버스.getContext('2d');
  const 비 = window.devicePixelRatio || 1;
  const 상자 = 캔버스.getBoundingClientRect();
  캔버스.width = Math.round(상자.width * 비);
  캔버스.height = Math.round(상자.height * 비);
  판.setTransform(비, 0, 0, 비, 0, 0);
  판.clearRect(0, 0, 상자.width, 상자.height);
  const W = 상자.width, H = 상자.height;
  const r = 크게 ? Math.max(11, W / 95) : Math.max(10, W / 40);
  조들.forEach((t, k) => {
    판.globalAlpha = t.흐림 ? 0.45 : 1;   // 조 화면에서 다른 조 경로는 옅게
    // 같은 칸에 여러 조가 겹치면 알아보기 어려워 조마다 조금씩 비켜 그림
    const 각 = (k * 137.5) * Math.PI / 180;
    const 비킴 = 조들.length > 1 ? r * 0.55 : 0;
    const dx = Math.cos(각) * 비킴, dy = Math.sin(각) * 비킴;
    const 점 = t.점.map(p => ({ x: p.x * W + dx, y: p.y * H + dy, 하산: p.하산 }));
    판.lineWidth = Math.max(2.5, r / 4);
    판.strokeStyle = t.색;
    판.fillStyle = t.색;
    for (let i = 1; i < 점.length; i++) {
      const a = 점[i - 1], b = 점[i];
      const 길이 = Math.hypot(b.x - a.x, b.y - a.y);
      if (길이 < 2 * r) continue;
      const ux = (b.x - a.x) / 길이, uy = (b.y - a.y) / 길이;
      const sx = a.x + ux * r, sy = a.y + uy * r, ex = b.x - ux * (r + 2), ey = b.y - uy * (r + 2);
      판.setLineDash(b.하산 ? [r * 0.6, r * 0.45] : []);
      판.beginPath(); 판.moveTo(sx, sy); 판.lineTo(ex, ey); 판.stroke();
      판.setLineDash([]);
      const 촉 = r * 0.75;
      판.beginPath();
      판.moveTo(ex, ey);
      판.lineTo(ex - ux * 촉 - uy * 촉 * 0.55, ey - uy * 촉 + ux * 촉 * 0.55);
      판.lineTo(ex - ux * 촉 + uy * 촉 * 0.55, ey - uy * 촉 - ux * 촉 * 0.55);
      판.closePath(); 판.fill();
    }
    점.forEach((p, i) => {
      판.beginPath(); 판.arc(p.x, p.y, r, 0, Math.PI * 2);
      판.fillStyle = p.하산 ? '#ffffff' : t.색; 판.fill();
      판.lineWidth = Math.max(2, r / 5); 판.strokeStyle = p.하산 ? t.색 : '#ffffff'; 판.stroke();
      판.fillStyle = p.하산 ? t.색 : 글자색(t.색);
      판.font = `bold ${Math.round(r * (i + 1 >= 10 ? 1.0 : 1.2))}px GmarketSans, Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif`;
      판.textAlign = 'center'; 판.textBaseline = 'middle';
      판.fillText(String(i + 1), p.x, p.y + 1);
    });
  });
  판.globalAlpha = 1;
}
function 글자색(h) {
  const n = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  return (n[0] * 299 + n[1] * 587 + n[2] * 114) / 1000 > 150 ? '#111111' : '#ffffff';
}
