// Regenerates public/img/world-routes.svg (the hero map). Needs: npm i -D world-atlas@2 topojson-client@3 d3-geo@3
import { readFileSync, writeFileSync } from 'fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';

const topo = JSON.parse(readFileSync('node_modules/world-atlas/land-50m.json', 'utf8'));
const land = feature(topo, topo.objects.land);

const W = 1600, LAT_TOP = 78, LAT_BOT = -56;
const sx = W / 360;
const H = Math.round((LAT_TOP - LAT_BOT) * sx);
const px = (lon) => (lon + 180) * sx;
const py = (lat) => (LAT_TOP - lat) * sx;

const step = 1.8;
let d = '';
let n = 0;
for (let lat = LAT_TOP - step / 2; lat > LAT_BOT; lat -= step) {
  for (let lon = -180 + step / 2; lon < 180; lon += step) {
    if (geoContains(land, [lon, lat])) {
      d += `M${px(lon).toFixed(1)} ${py(lat).toFixed(1)}h0`;
      n++;
    }
  }
}

const hubs = {
  savannah: [-81.1, 32.1],
  rotterdam: [4.5, 51.9],
  shenzhen: [114.1, 22.5],
  hcmc: [106.7, 10.8],
  mumbai: [72.8, 19.0],
};
const routes = [
  ['shenzhen', 'rotterdam'],
  ['shenzhen', 'savannah'],
  ['hcmc', 'savannah'],
  ['mumbai', 'rotterdam'],
  ['rotterdam', 'savannah'],
];
const P = (k) => [px(hubs[k][0]), py(hubs[k][1])];
const arcs = routes.map(([a, b]) => {
  const [x1, y1] = P(a), [x2, y2] = P(b);
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - dist * 0.28;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<style>
.flow{stroke-dasharray:3 14;animation:f 3.2s linear infinite}
.f2{animation-duration:4s}.f3{animation-duration:4.6s}
.pulse{transform-box:fill-box;transform-origin:center;animation:p 3s ease-out infinite}
@keyframes f{to{stroke-dashoffset:-34}}
@keyframes p{0%{opacity:.7;transform:scale(.4)}100%{opacity:0;transform:scale(1.6)}}
@media (prefers-reduced-motion:reduce){.flow,.pulse{animation:none}}
</style>
<path d="${d}" fill="none" stroke="#86A3CC" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>
<g fill="none" stroke-linecap="round">
${arcs.map((a) => `<path d="${a}" stroke="#9FB6D4" stroke-width="1.6" opacity=".45"/>`).join('\n')}
${arcs.map((a, i) => `<path class="flow f${(i % 3) + 1}" d="${a}" stroke="#FFFFFF" stroke-width="2.4" opacity=".9"/>`).join('\n')}
</g>
${Object.keys(hubs).map((k) => { const [x, y] = P(k); return `<circle class="pulse" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="none" stroke="#FFFFFF" stroke-width="1.5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${k === 'savannah' ? '#D62832' : '#FFFFFF'}"/>`; }).join('\n')}
</svg>`;
writeFileSync(new URL('../public/img/world-routes.svg', import.meta.url), svg);
console.log({ W, H, dots: n, kb: Math.round(svg.length / 1024) });
