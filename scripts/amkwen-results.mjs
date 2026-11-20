import { readFileSync } from 'node:fs';
import { escape as e } from './render.mjs';

const data = JSON.parse(readFileSync(new URL('../content/amkwen-evidence.json', import.meta.url), 'utf8'));
const loads = { P1: 'Packet 1', A: 'All KDA (A)', B: 'Early four (B)', C: 'Late four (C)', D: 'Late eight (D)', E: 'Spaced eight (E)', parent: 'Qwen parent' };
const paint = (n, total) => ((n / total) * 100).toFixed(3) + '%';
const rows = (headers, body) => `<div class="table-scroll" tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${headers.map(c => `<th scope="col">${e(c)}</th>`).join('')}</tr></thead><tbody>${body.map(([name, ...cells]) => `<tr><th scope="row">${e(name)}</th>${cells.map(v => `<td>${e(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const capped = (title, note) => `<figcaption><h2>${e(title)}</h2><p>${e(note)}</p></figcaption>`;
const bar = (name, n, total, value, kind = '') => `<div class="data-bar ${kind}"><span>${e(name)}</span><span class="data-track" aria-hidden="true"><i style="--bar:${paint(n, total)}"></i></span><strong>${e(value)}</strong></div>`;
const mib = id => data.cache.mib[data.cache.loads.indexOf(id)];
export const cacheLabel = 'Growing KV cache at 4,096 tokens';
export const cacheRows = [['Qwen parent', mib('parent')], ['AMKwen default', mib('D')]];
export const cacheFigure = `<figure id="fig-cache" class="evidence-figure cache-overview">${capped(cacheLabel, 'BF16 · batch size 1 · growing softmax KV only')}
  <div class="cache-values">${['parent', 'D', 'E', 'C'].map(id => {
    const n = mib(id);
    return bar(loads[id], n, mib('parent'), n + ' MiB', id === 'D' ? 'is-default' : '');
  }).join('')}</div><p class="evidence-foot">Default: D. Fixed state excluded: 147.75 MiB shared DeltaNet, ~13 MiB KDA in D (estimated), 19.7 MiB KDA in C (measured).</p></figure>`;

const letterNames = ['GPQA Diamond dev', 'HellaSwag', 'ARC-Easy', 'PIQA'];
export const letterFigure = `<figure id="fig-letter" class="evidence-figure letter-figure">${capped('Short evaluations by load', 'Matched slices · direct letter scores · raw correct counts')}
  <div class="letter-grid">${letterNames.map((name, j) => `<section class="benchmark-group"><h3>${name}</h3>${data.letter.loads.map((id, i) => bar(loads[id], data.letter.counts[i][j], data.letter.denominators[j], `${data.letter.counts[i][j]}/${data.letter.denominators[j]}`, id === 'D' ? 'is-default' : id === 'parent' ? 'is-parent' : '')).join('')}</section>`).join('')}</div>
  <p class="evidence-foot">Packet 1 and A both replace all 16 softmax slots. A is after Packet 2. B–E restore different subsets of the original slots.</p></figure>`;

const c = ['C', 'D', 'E', 'parent'];
const slots = Array.from({ length: 16 }, (_, i) => 4 * i + 3);
const retained = [[51, 55, 59, 63], [35, 39, 43, 47, 51, 55, 59, 63], [7, 19, 31, 47, 51, 55, 59, 63], slots];
const perTask = (i, j) => [data.ruler.counts[i][j], data.ruler.counts[i][3 + j]];
const both = ([a, b]) => `<span class="at-8">${a}/10</span><span class="at-16">${b}/10</span>`;
const task = (label, index) => `<div class="ruler-panel"><h3>${label}</h3>${c.map((id, i) => {
  const [a, b] = perTask(i, index);
  return `<div class="ruler-mini"><span>${e(loads[id])}</span><span class="ruler-track" aria-hidden="true"><i class="at-8" style="--bar:${a * 10}%"></i><i class="at-16" style="--bar:${b * 10}%"></i></span><strong>${both([a, b])}</strong></div>`;
}).join('')}</div>`;
export const rulerFigure = `<figure id="fig-retrieval" class="evidence-figure probe-figure ruler-figure" aria-label="Layer placement and local retrieval by context length">
  <div class="probe-head"><h2 class="probe-title">Local retrieval by context length</h2><fieldset class="probe-context"><legend class="sr-only">Context length</legend><label><input type="radio" name="context" value="8">8K</label><label><input type="radio" name="context" value="16" checked>16K</label></fieldset></div>
  <h3 class="ruler-task-title">Four-key retrieval</h3><div class="probe-axis" aria-hidden="true"><span>Load</span><span><span>Layer 3</span><span>Layer 63</span></span><span>Correct</span></div>
  ${c.map((id, i) => `<div class="probe-row"><span class="probe-label">${e(loads[id])}</span><span class="probe-slots" role="img" aria-label="Original softmax at layers ${retained[i].join(', ')}${i < 3 ? '; KDA at the other displayed layers' : ''}">${slots.map(s => `<i class="slot${retained[i].includes(s) ? ' keep' : ''}"></i>`).join('')}</span><span class="probe-score">${both(perTask(i, 1))}</span></div>`).join('')}
  <div class="probe-legend"><span><i class="slot keep" aria-hidden="true"></i> Original softmax</span><span><i class="slot" aria-hidden="true"></i> KDA replacement</span></div>
  <div class="ruler-grid">${task('Single-needle retrieval', 0)}${task('Variable tracking', 2)}</div>
  <figcaption>Local RULER-style probes. Ten examples per task, load, and context length. Not an official RULER run.</figcaption>
</figure>`;

export const geometryTable = rows(['Heads', 'Q/K norms', 'Cosine', 'Aligned energy', 'Norm ratio'], [
  ['48 × 128', 'Kernel only', '0.903', '0.816', '0.910'], ['48 × 128', 'Inherited', '0.897', '0.807', '0.894'], ['24 × 256', 'Inherited', '0.895', '0.802', '0.884'], ['24 × 256', 'Kernel only', '0.890', '0.794', '0.900'],
]);
export const streamingTable = rows(['Training step', 'Pageable transfers', 'Pinned + prefetch'], [['Microbatch', '88.5 s', '6.94 s'], ['Optimizer update', '11.8 min', '0.82 min']]);
export const pilotTable = rows(['Pilot', 'All 16 replaced', 'Qwen parent'], [['GPQA · generated reasoning then forced letter', '4/34', '18/34'], ['GPQA · direct letter', '9/34', '15/34'], ['HellaSwag · 989-example slice', '491/989', '895/989']]);
export const horizonTable = rows(['Load', 'MMLU-Pro', 'BABILong', '8K probes', '16K probes'], c.map((id, i) => {
  const a = data.ruler.counts[i];
  return [loads[id], `${[7, 11, 11, 13][i]}/20`, `${[30, 40, 40, 40][i]}/40`, `${a[0] + a[1] + a[2]}/30`, `${a[3] + a[4] + a[5]}/30`];
}));
export const runtimeTable = rows(['Inference', 'Qwen parent', 'Late four (C)'], [['Prefill', '1,991 tok/s', '2,014 tok/s'], ['Cached decode', '0.659 tok/s', '0.656 tok/s']]);
