import { readFileSync } from 'node:fs';

const { loss, tokens, cosine } = JSON.parse(readFileSync(new URL('../content/amkwen-evidence.json', import.meta.url), 'utf8'));
const count = n => n.toLocaleString('en-GB');
const figure = (id, title, context, body) => `<figure class="evidence-figure method-figure" id="${id}"><figcaption><h2>${title}</h2><p>${context}</p></figcaption>${body}</figure>`;

function trace(id, title, description, values, domain, ticks, labels, ariaMarkers = []) {
  const x = i => 38 + i * 267 / (values.length - 1);
  const y = v => 12 + (domain[1] - v) * 106 / (domain[1] - domain[0]);
  const point = (value, index) => `${x(index).toFixed(2)},${y(value).toFixed(2)}`;
  return `<svg class="method-trace" viewBox="0 0 320 143" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">${title}</title><desc id="${id}-desc">${description}</desc>${ticks.map(([v, label]) => `<path class="method-grid" d="M38 ${y(v)}H305"/><text x="32" y="${y(v)}" dy=".32em" text-anchor="end">${label}</text>`).join('')}${labels.map(([i, label]) => `<text x="${x(i)}" y="137" text-anchor="middle">${label}</text>`).join('')}<polyline class="method-line" fill="none" points="${values.map(point).join(' ')}"/>${ariaMarkers.length ? values.map((v, i) => `<circle class="${ariaMarkers.includes(i) ? 'method-restore' : 'method-point'}" cx="${x(i)}" cy="${y(v)}" r="${ariaMarkers.includes(i) ? 3.8 : 2}"/>`).join('') : ''}</svg>`;
}

const stages = [[2048, loss.stage2048, [0, 20, 40, 59]], [4096, loss.stage4096, [0, 33, 66, 99]]];
export const lossFigure = figure('fig-loss', 'Training loss by stage', 'Combined loss per optimizer update. The update index restarts at zero in each panel; both panels use the same vertical scale.', `<div class="method-stages">${stages.map(([length, values, updates]) => `<div class="method-stage"><h3>${count(length)} tokens <span>· ${values.length} updates</span></h3>${trace(`chart-loss-${length}`, `Training loss at ${count(length)} tokens`, `Combined loss over ${values.length} optimizer updates. The first value was ${values[0]}, and the final value was ${values.at(-1)}.`, values, [.2, 1.2], [.2, .4, .6, .8, 1, 1.2].map(v => [v, v.toFixed(1)]), updates.map(v => [v, v]))}<span class="method-axis">Optimizer update within stage</span></div>`).join('')}</div>`);

const packetTotals = [tokens.packet1, tokens.packet2].map(series => count(series.reduce((sum, n) => sum + n, 0)));
const tokenMax = 3_500_000;
export const tokensFigure = figure('fig-tokens', 'Training data by packet', 'Unique tokens by source. Both packets use the same scale, from 0 to 3.5 million tokens.', `<div class="method-packet-key"><span>Packet 1 <b>${packetTotals[0]}</b></span><span>Packet 2 <b>${packetTotals[1]}</b></span></div><ul class="method-token-rows">${tokens.labels.map((label, i) => `<li><h3>${label}</h3><div>${[tokens.packet1[i], tokens.packet2[i]].map((n, s) => `<div class="method-token-row method-token-${s + 1}"><span><span class="method-sr">Packet ${s + 1}</span><span aria-hidden="true">P${s + 1}</span></span><span class="method-token-track" aria-hidden="true"><i style="--token-width:${(n * 100 / tokenMax).toFixed(4)}%"></i></span><b>${count(n)}</b></div>`).join('')}</div></li>`).join('')}</ul>`);

const restored = [51, 55, 59, 63];
export const cosineFigure = figure('fig-cosine', 'Hidden-state alignment by layer', 'Cosine similarity to Qwen after packet 2, measured on two short sequences. Diagnostic only. Vertical axis: 0.88–1.00.', `<div class="method-cosine">${trace('chart-cosine', 'Hidden-state cosine similarity at the 16 converted layers', 'Layer 3 has the highest cosine (0.9948); layer 63 has the lowest (0.8991). Rings mark layers 51, 55, 59 and 63, where load C restores original softmax attention.', cosine.values, [.88, 1], [.88, .91, .94, .97, 1].map(v => [v, v.toFixed(2)]), [3, 15, 31, 47, 63].map(v => [cosine.layers.indexOf(v), v]), restored.map(v => cosine.layers.indexOf(v)))}<span class="method-axis">Decoder layer index</span><div class="method-cosine-key"><span><i aria-hidden="true"></i> Load C restores softmax at 51, 55, 59 and 63</span><span>Layer 3: <b>0.9948</b> · Layer 63: <b>0.8991</b></span></div></div>`);
