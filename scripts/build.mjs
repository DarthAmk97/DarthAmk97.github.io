import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { copy, escape as e, arrow, mark, blocks, paragraphs as paras } from './render.mjs';
import { posts } from './edition-archive.mjs';
import { lossFigure, tokensFigure, cosineFigure } from './amkwen-method-figures.mjs';
import { cacheLabel, cacheRows, cacheFigure, letterFigure, rulerFigure, geometryTable, streamingTable, pilotTable, horizonTable, runtimeTable } from './amkwen-results.mjs';
import { contributionPages } from './deploy-contributions.mjs';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const out = resolve(root, 'dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(resolve(root, 'site'), out, { recursive: true });
mkdirSync(resolve(out, 'assets'), { recursive: true });

const data = JSON.parse(readFileSync(resolve(root, 'content/copy/index-copy.json'), 'utf8'));
const extra = JSON.parse(readFileSync(resolve(root, 'content/copy/models-extra-copy.json'), 'utf8'));
const copyStore = { ...data, ...extra };
const details = JSON.parse(readFileSync(resolve(root, 'content/copy/details-copy.json'), 'utf8'));
const contribSource = JSON.parse(readFileSync(resolve(root, 'content/contributions.json'), 'utf8'));
const hub = 'https://huggingface.co/amkkk';
const model = `${hub}/AMKwen-3.8-27B-Hybrid-KDA`;
const pdf = 'resume/Abdullah-Khawaja-Resume.pdf';
const brand = (file, style = '') => `<span class="brand-tile ${style}"><img src="assets/logos/${file}" alt="" width="80" height="48"></span>`;
const link = (name, href) => `<a href="${e(href)}">${e(name)} ${arrow(href.startsWith('https://'))}</a>`;
const endLinks = links => `<div class="end-links">${links.map(x => link(...x)).join('')}</div>`;
const work = [
  {id:'dpd',name:'DPD Group',logo:'dpd.png',type:'Retention, forecasting, service AI',parts:[
    ['Foundation models','Base-model bake-off across Qwen 0.8B, Gemma 2B-IT, and Gemma 4B-IT · fine-tuned Gemma 4B-IT on 20K+ internal chatbot conversations with tool calls and response-time databook recall, plus DPO from internal feedback'],
    ['LLM serving','Runtime router between local model and Gemini 3.5 Flash via Opus 4.8 LLM-as-Judge and custom benchmarks · projected serving cost reduced from ~20K to ~4K GBP/month (~80%)'],
    ['Churn prediction','Six-model meta-ensemble · 64% precision · 67% recall · $650K savings recorded'],
    ['Volume forecasting','Mixture of Experts, RNN, WaveNet · +8% over 12-year human benchmark · event-based lags across 80+ hubs'],
  ]},
  {id:'daraz',name:'Daraz',logo:'daraz.png',type:'Marketplace ranking and search',parts:[
    ['Ranking models','First DeepFM product ranker at Daraz · +5% CTR lift over logistic regression'],
    ['Campaign ranking','LTR re-rank stage across ~40% of app surface coverage · ~34% conversion-rate lift over baseline'],
    ['Product recall','Trending Now (~20% CTR; +46% CTR / +26% CR vs single-category baseline) and Search Tips (~5% Search CR lift)'],
    ['Leadership','Led 5 data scientists across 5 country ventures · owned 50+ A/B experiments'],
  ]},
  {id:'dastgyr',name:'Dastgyr',logo:'dastgyr.png',type:'B2B recommendations',parts:[
    ['Recommendation','SWING collaborative filtering from scratch for Top For You · +1.44% basket-size uplift · +22% AOV growth'],
    ['Strategy','AI roadmap, specs, and experiment plans for sales forecasting and out-of-stock reduction'],
  ]},
  {id:'udacity',name:'Udacity',type:'AI and Python teaching'},
];
const projects = [
  {id:'sort-moments',name:'Sort Moments',logo:'sortmoments.png',type:'Local-first photo sorting',links:[['Sort Moments website','https://sortmoments.com/'],['GitHub repository','https://github.com/DarthAmk97/sort-moments'],['Read the announcement',posts.find(({slug})=>slug.startsWith('stop-sorting')).url]]},
  {id:'neighbourfit',name:'NeighbourFit',logo:'neighbourfit.png',type:'UK postcode and area research',links:[['NeighbourFit website','https://neighbourfit.co.uk']]},
  {id:'weaveskip',name:'WeaveSkip',logo:'weaveskip.png',type:'Drafts for social platforms',links:[['WeaveSkip website','https://www.weaveskip.com/']]},
];
const writeCollection = `${hub.replace('huggingface.co/','huggingface.co/collections/')}/amkwen-30-4b-write-and-re-write-deft-and-hip-inspired-v10-6a90b2e6a38234aa40c4de71`;
const renderTable = (id, caption, headers, rows, cls = '') => `<figure class="model-table-block"><figcaption class="model-table-caption" id="${e(id)}">${e(caption)}</figcaption><div class="table-scroll" tabindex="0" role="region" aria-labelledby="${e(id)}"><table${cls?` class="${e(cls)}"`:''}><thead><tr>${headers.map(h=>typeof h==='object'?`<th scope="col"${h.cls?` class="${e(h.cls)}"`:''}>${e(h.label)}</th>`:`<th scope="col">${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>typeof r==='object'&&r.html?`<tr${r.cls?` class="${e(r.cls)}"`:''}>${r.html}</tr>`:`<tr>${r}</tr>`).join('')}</tbody></table></div></figure>`;
const cell = (val, cls = '') => cls === 'metric-best' ? `<td class="metric-best"><strong>${e(val)}</strong></td>` : `<td${cls?` class="${e(cls)}"`:''}>${e(val)}</td>`;
const amkemmaBenchHtml = [
  renderTable(
    'amkemma-h2-caption',
    'Round 1 — H2-style held-out 2,000 (1,949 matched prompts · lower is closer to human)',
    ['Metric', 'AMKemma 3.1', 'AMKemma 3.2', 'Human–human ref'],
    [
      ['L2-1 ↓', ['0.02926', ''], ['0.02607', 'metric-best'], ['0.00708', '']],
      ['L2-2 ↓', ['0.01524', ''], ['0.01088', 'metric-best'], ['0.00558', '']],
      ['L2-3 ↓', ['0.00600', ''], ['0.00522', 'metric-best'], ['0.00475', '']],
      ['JSD (nats) ↓', ['0.07970', ''], ['0.06653', 'metric-best'], ['0.04771', '']],
      ['Prefaces ↓', ['11.49%', ''], ['2.77%', 'metric-best'], ['—', '']],
      ['Nontermination (of 2,000) ↓', ['21 (1.05%)', 'metric-best'], ['34 (1.70%)', ''], ['—', '']],
    ].map(([label, ...cells]) => `<th scope="row">${e(label)}</th>${cells.map(([v,c])=>cell(v,c)).join('')}`)
  ),
  renderTable(
    'amkemma-fineweb-caption',
    'Round 2 — FineWeb held-out 2,000 (1,996 matched prompts)',
    ['Model', 'BLEU ↑', 'chrF ↑', 'JSD (bits) ↓', 'Self-BLEU ↓', 'Repeat-start ↓', 'Mean length (tok)', 'Nonterm (of 2,000) ↓'],
    [
      {cls:'ref-row', label:'Human reference', cells:[['—',''],['—',''],['—',''],['0.33259',''],['0.14479',''],['561.0',''],['—','']]},
      {cls:'', label:'AMKemma 3.1', cells:[['0.06899','metric-best'],['0.48606','metric-best'],['0.05563','metric-best'],['0.39448','metric-best'],['0.18537','metric-best'],['498.0',''],['1 (0.05%)','metric-best']]},
      {cls:'', label:'AMKemma 3.2', cells:[['0.05786',''],['0.45491',''],['0.05928',''],['0.39573',''],['0.20240',''],['584.2','metric-best'],['3 (0.15%)','']]},
    ].map(({cls, label, cells}) => ({cls, html:`<th scope="row">${e(label)}</th>${cells.map(([v,c])=>cell(v,c)).join('')}`}))
  ),
  `<p class="model-table-note">BF16 evaluation on freshly matched panels (not the Q8_0 GGUF). Round 1 uses JSD in nats; Round 2 uses JSD in bits—read each table within its own round. 3.2 is closer to human corpus distance and drops prefaces on H2-style prompts; 3.1 retains higher BLEU/chrF reference overlap and fewer nonterminations on FineWeb. Bold green highlights mark the stronger model score on each metric (closest to human for mean length).</p>`,
].join('');
const traceInverterBenchHtml = [
  renderTable(
    'trace-inverter-bench-caption',
    'Held-out public benchmark (higher Token F1, ROUGE-L, and Format are better; length ratio closest to 1.0)',
    ['Model', {label:'Bubble',cls:'text-col'}, {label:'Setting',cls:'text-col'}, 'Token F1 ↑', 'ROUGE-L ↑', 'Length (~1.0)', 'Format ↑'],
    [
      {cls:'', label:'Qwen3-4B Base', cells:[['No','text-col'],['Zero-shot','text-col'],['0.4059',''],['0.2081',''],['1.0358',''],['0%','']]},
      {cls:'ref-row', label:'Trace-Inverter-4B (bubble ref)', cells:[['Yes','text-col'],['Intended','text-col'],['0.6821',''],['0.4276',''],['1.0227',''],['100%','']]},
      {cls:'', label:'Trace-Inverter-4B', cells:[['No','text-col'],['OOD','text-col'],['0.6061',''],['0.3710',''],['0.9998','metric-best'],['100%','metric-best']]},
      {cls:'focus-row', label:'Trace-Inverter-4B-NoBubble', cells:[['No','text-col'],['Intended','text-col'],['0.6500','metric-best'],['0.3916','metric-best'],['0.9366',''],['100%','metric-best']]},
    ].map(({cls, label, cells}) => ({cls, html:`<th scope="row">${e(label)}</th>${cells.map(([v,c])=>cell(v,c)).join('')}`}))
  ),
  `<p class="model-table-note">Bold green highlights mark the best no-bubble result in each column. Trace-Inverter-4B (with bubble) receives a reasoning summary as input and is shown as the bubble-conditioned reference.</p>`,
].join('');
const corpusExamples = [
  {
    title: 'Row 96 · Event announcement',
    meta: 'concise · 90 target tokens · eval.jsonl',
    prompt: 'Write a short calendar announcement for a fundraising spring concert at Sonnenberg Gardens on Sunday, May 5, 2013, including the two showtimes, $8 ticket price with grounds admission, that proceeds support the Roman Bath restoration, the lineup of featured performers, and an invitation to arrive early for the gardens.',
    outline: 'I. Header - When:\n   - Sun., May 5, 4 & 5:30 p.m. 2013\n\nII. Body - Event Description:\n   A. Theme/Purpose: "Celebrate the beauty of Sonnenberg at a spring concert"\n   B. Performers/Featured Names: John Spare, Maria Gillard, Ruth Heitz, David Andrus and the Rochester Voice Squad\n   C. Beneficiary/Purpose of Proceeds: "All proceeds will benefit the restoration of the Roman Bath."\n   D. Additional Instruction: "Come a little early to look at the spring flowers."\n\nIII. Footer - Price:\n   - $8, includes admission to the grounds',
  },
  {
    title: 'Row 156 · Mobile app review',
    meta: 'concise · 87 target tokens · eval.jsonl',
    prompt: 'Write a short 50-70 word review of a freemium photo collage app for an Android app roundup blog post, covering its ease of use and template selection, the trade-offs of the free version versus the paid unlock, its availability on another mobile platform, and tease a more in-depth comparison article coming soon.',
    outline: 'I. Product Description - Free collage maker\n   A. Has a streamlined interface\n   B. Offers many creative layouts you can "pour your images into"\n   C. Includes most of the features you might want for a quick mobile collage creator\n\nII. Limitations of Free Version\n   A. Places a watermark of their logo over the corner of the exported collages\n\nIII. Monetization / In-App Purchase Benefits\n   A. Disables watermark\n   B. Disables ads\n   C. Gives access to additional layouts\n\nIV. Platform Availability\n   A. Also available for iOS\n\nV. Future Coverage\n   A. Comparative review (coming soon) for more details',
  },
];
const corpusSampleHtml = `<div class="corpus-examples"><p class="model-table-caption">Sample rows from eval.jsonl (inverse_prompt and outline)</p>${corpusExamples.map(({title,meta,prompt,outline})=>`<article class="corpus-card"><header class="corpus-card-head"><strong>${e(title)}</strong><span>${e(meta)}</span></header><div class="corpus-card-grid"><div class="corpus-pane"><span class="corpus-field">inverse_prompt</span><p>${e(prompt)}</p></div><div class="corpus-pane"><span class="corpus-field">outline</span><div class="corpus-outline-text">${e(outline)}</div></div></div></article>`).join('')}</div>`;
const models = [
  {id:'amkwen',name:'AMKwen 3.8 27B Hybrid KDA',type:'BF16 adapter and INT8 mixers',links:[['Read the experiment','amkwen.html'],['BF16 model card',`${model}-adapter`],['INT8 model card',`${model}-quantized`]]},
  {id:'amkemma',name:'AMKemma 3.2 Write',type:'Writing and rewriting · Q8_0 GGUF',extraHtml:amkemmaBenchHtml,links:[['AMKemma 3.2 model card',`${hub}/AMKemma-3.2-Write`],['AMKemma 3.1 model card',`${hub}/AMKemma-3.1-Write`],['Write & Re-Write collection',writeCollection]]},
  {id:'trace-inverter',name:'Trace-Inverter-4B-NoBubble',type:'Synthetic traces from a problem and its known answer',parts:[
    ['Base & training','Qwen3-4B-Instruct-2507 fine-tuned without reasoning bubbles on Claude Opus 4.6/4.7 trace-inversion datasets'],
  ],extraHtml:traceInverterBenchHtml,links:[['Read the write-up','contribution-trace-inverter-4b-nobubble.html'],['Model card',`${hub}/Trace-Inverter-4B-NoBubble`],['Paper','https://arxiv.org/abs/2603.07267']]},
];
const datasets = [
  {id:'write-corpus',name:'AMKwen 3.0 Write Corpus',type:'184,937 FineWeb writing briefs + 2,000-page frozen eval · ODC-By-1.0',extraHtml:corpusSampleHtml,links:[['Dataset card',`${hub.replace('huggingface.co/','huggingface.co/datasets/')}/AMKwen-3.0-Write-Corpus`],['AMKemma 3.1 Write (trained on this corpus)',`${hub}/AMKemma-3.1-Write`],['Write & Re-Write collection',writeCollection]]},
];
const competitions = [
  {id:'icml-2026-repro',name:'ICML 2026 Agent Repro Challenge',type:'Rank 7th of 364 · 491 claims verified across 164 papers · Jul 15 – Aug 2, 2026',copyKey:'icml-repro',parts:[
    ['Placement','7th out of 364 on the leaderboard (amkkk · 1,674 points · 277 logbooks)'],
    ['Verified work','491 claims verified across 164 ICML 2026 papers, confirmed by the automated Logbook Judge'],
    ['Organizers','Trackio · Hugging Face · alphaXiv'],
  ],figure:{
    src:'assets/contributions/icml-2026-repro-certificate.png',
    alt:'Certificate of Participation for Reproducing ICML 2026 Open Reproductions presented to Abdullah Mujeeb Khawaja for 491 claims verified across 164 papers',
    caption:'Certificate of participation — Reproducing ICML 2026 · Open Reproductions (July 15 – August 2, 2026).',
  },links:[
    ['Read the write-up','contribution-icml-2026-agent-repro-challenge.html'],
    ['Leaderboard','https://icml-2026-agent-repro-challenge.static.hf.space/leaderboard.html'],
    ['Open certificate','assets/contributions/icml-2026-repro-certificate.png'],
    ['ICML 2026 Agent Repro','https://huggingface.co/ICML-2026-agent-repro'],
  ]},
];
const hubRows = [
  ...models,
  {id:'icml-2026-repro',name:'ICML 2026 Agent Repro Challenge',type:'7th of 364 · 491 claims across 164 papers'},
];
const papers = [
  ['2201.02177','Grokking: Generalization Beyond Overfitting on Small Algorithmic Datasets','Power et al.','2022'],
  ['2109.08203','Torch.manual_seed(3407) is all you need: On the influence of random seeds in deep learning architectures for computer vision','Picard','2021'],
  ['2501.11120','Tell me about yourself: LLMs are aware of their learned behaviors','Betley et al.','2025'],
  ['2605.31514','If LLMs Have Human-Like Attributes, Then So Does Age of Empires II','de Wynter','2026'],
  ['2510.08338','LLMs Reproduce Human Purchase Intent via Semantic Similarity Elicitation of Likert Ratings','Maier et al.','2025'],
];
const pages = [['Work','work.html'],['Projects','projects.html'],['Hugging Face','models.html'],['Writing','writing.html'],['CV','cv.html']];
const siteName = 'Abdullah Mujeeb Khawaja';
const shell = (title, tab, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f6f7f2"><title>${title ? `${e(title)} · ` : ''}${siteName}</title><meta name="description" content="${e(title === copy.title ? copy.standfirst : copy.bio)}"><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="common.css"><link rel="stylesheet" href="edition.css?v=2">${title === copy.title ? '<link rel="stylesheet" href="amkwen.css"><link rel="stylesheet" href="amkwen-method.css">' : ''}</head>
<body><a class="skip" href="#main">Skip to content</a><div class="shell"><header class="masthead"><a href="index.html" class="signature"${tab === '' ? ' aria-current="page"' : ''}>${mark}<span>Abdullah Khawaja</span></a><nav aria-label="Main">${pages.map(([label, f]) => `<a href="${f}"${tab === f ? ` aria-current="${title === label ? 'page' : 'location'}"` : ''}>${label}</a>`).join('')}</nav></header>
<main id="main" tabindex="-1">${body}</main>
<footer class="site-footer"><a class="footer-home" href="index.html">${siteName}</a><div>${link('About', 'about.html')}${link('Contributions', 'contributions.html')}${link('Papers', 'papers.html')}${link('GitHub', 'https://github.com/DarthAmk97')}${link('LinkedIn', 'https://linkedin.com/in/amkbelievesinml')}${link('X', 'https://x.com/beholdshinigami')}</div></footer></div></body></html>`;
const publish = (file, title, tab, body) => writeFileSync(resolve(out, file), shell(title, tab, body));
const articleTitle = e(copy.title).replace('KV-Cache', '<span class="no-wrap">KV-Cache</span>');
const feature = `<a class="story-feature" href="amkwen.html"><div><h3>${articleTitle}</h3><p>${e(copy.standfirst)}</p><span class="story-action">Read the write-up ${arrow()}</span></div><div class="story-plate"><span class="story-plate-title">${cacheLabel}</span>${cacheRows.map(([name, mib], i) => `<div><span>${name}</span><span class="story-byte-track" aria-hidden="true"><i${i ? ' class="half"' : ''}></i></span><b>${mib} MiB</b></div>`).join('')}<span class="story-condition">BF16 · batch size 1</span></div></a>`;
const row = (item, file) => `<li><a class="index-row${item.logo ? ' with-brand' : ''}" href="${file}#${item.id}">${item.logo ? brand(item.logo) : ''}<span><strong>${e(item.name)}</strong><span class="row-meta">${e(item.type)}</span></span>${arrow()}</a></li>`;
const livingEssays = [
  { url: 'unslopping-ai/index.html', title: 'UnSlopping AI: Writing Well and Human with AI', date: '26 Dec 2026' },
];
const allWriting = [...livingEssays, ...posts];
const postList = list => `<ul class="index-list posts-list">${list.map(p => `<li><a href="${p.url}" class="index-row"><strong>${e(p.title)}</strong><span class="row-meta">${e(p.date)}</span>${arrow()}</a></li>`).join('')}</ul>`;
const collection = (label, file, items) => `<section class="index-group"><h2><a href="${file}">${label}${arrow()}</a></h2><ul class="index-list">${items.map(i => row(i, file)).join('')}</ul></section>`;

publish('index.html', '', '', `<div class="editorial-index"><header class="identity-rail"><img class="identity-photo" src="assets/portrait.png" alt="" width="80" height="80"><h1>Abdullah<br> Mujeeb Khawaja</h1><p class="identity-role">ML engineer</p><p class="identity-bio">${e(copy.bio)}</p><div class="identity-links">${link('GitHub', 'https://github.com/DarthAmk97')}${link('LinkedIn', 'https://linkedin.com/in/amkbelievesinml')}${link('X', 'https://x.com/beholdshinigami')}</div></header>
<div class="index-main"><div class="work-columns">${collection('Company work', 'work.html', work.slice(0, 3))}${collection('Independent projects', 'projects.html', projects)}</div>
<section class="index-group hub-group"><h2><a href="models.html"><img src="assets/logos/huggingface.png" alt="" width="29" height="29">Hugging Face${arrow()}</a></h2><ul class="index-list">${hubRows.map(i => row(i, 'models.html')).join('')}</ul></section>
<section class="index-group writing-group"><h2><a href="writing.html">Writing${arrow()}</a></h2>${feature}${postList(allWriting.slice(0, 3))}</section></div></div>`);

const pageHead = (title, logo = '') => `<header class="catalog-head">${logo}<h1>${e(title)}</h1></header>`;
const detail = (item, heading = 'h2') => {
  const bodyText = copyStore[item.copyKey || item.id]?.body;
  return `<section class="detail" id="${item.id}"><header class="detail-head">${item.logo ? brand(item.logo) : ''}<div><${heading}>${e(item.name)}</${heading}><p class="muted">${e(item.type)}</p></div></header>${bodyText ? `<div class="detail-deck detail-prose">${paras(bodyText)}</div>` : ''}${item.parts ? `<dl class="detail-notes">${item.parts.map(([label, text]) => `<div><dt>${e(label)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl>` : ''}${item.extraHtml || ''}${item.figure ? `<figure class="certificate-figure"><img src="${e(item.figure.src)}" alt="${e(item.figure.alt)}"><figcaption>${e(item.figure.caption)}</figcaption></figure>` : ''}${item.links ? endLinks(item.links) : ''}</section>`;
};
publish('work.html', 'Work', 'work.html', `<div class="catalog">${pageHead('Company work')}${work.map(i => detail(i)).join('')}</div>`);
publish('projects.html', 'Projects', 'projects.html', `<div class="catalog">${pageHead('Independent projects')}${projects.map(i => detail(i)).join('')}</div>`);
publish('models.html', 'Hugging Face', 'models.html', `<div class="catalog">${pageHead('Hugging Face', brand('huggingface.png', 'hf-mark'))}<div class="catalog-links">${link('@amkkk on Hugging Face', hub)}</div><div class="model-group" id="models-adapters"><h2>Models and adapters</h2>${models.map(i => detail(i, 'h3')).join('')}</div><div class="model-group" id="datasets"><h2>Datasets</h2>${datasets.map(i => detail(i, 'h3')).join('')}</div><div class="model-group" id="competitions"><h2>Competitions and open reproductions</h2>${competitions.map(i => detail(i, 'h3')).join('')}</div></div>`);
publish('writing.html', 'Writing', 'writing.html', `<div class="catalog">${pageHead('Writing')}${feature}${postList(allWriting)}</div>`);

const postHead = (title, deck = '', date = '') => `<header class="reader-head${date ? ' archive-head' : ''}"><a class="back-link" href="writing.html">All writing</a><h1>${title === copy.title ? articleTitle : e(title)}</h1>${deck ? `<p class="reader-deck">${e(deck)}</p>` : ''}<p class="reader-byline">${siteName}${date ? ` · ${e(date)}` : ''}</p></header>`;
const evidenceToc = [['why', 'Motivation'], ['training', 'Training'], ['eval', 'Evaluation'], ['placement', 'Layer placement'], ['retrieval', 'Retrieval'], ['runtime', 'Parent vs C timings'], ['cache', 'Why D was shipped'], ['sources', 'Sources and data']];
const toc = `<nav class="reader-toc" aria-label="On this page"><ol>${evidenceToc.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join('')}</ol></nav>`;
const noteSection = (key, after = '', heading = details[key].heading) => `<section id="${key}"><h2>${e(heading)}</h2>${paras(details[key].body)}${after}</section>`;
const prose = inner => `<div class="prose reader-prose">${inner}</div>`;
const archiveSource = 'https://huggingface.co/spaces/amkkk/AMKwen-3.8-27B-Hybrid-KDA-writeup/resolve/9b9f97b6bf6cb64ee3c471e872bf55c7b6451c70/index.html';
const evidenceSources = `<section id="sources"><h2>Sources and data</h2>${endLinks([['Original write-up', archiveSource], ['Figure data (JSON)', 'assets/amkwen-evidence.json'], ['BF16 adapter', `${model}-adapter`], ['INT8 mixers', `${model}-quantized`], ['Kimi Linear', 'https://arxiv.org/abs/2510.26692'], ['RADLADS', 'https://arxiv.org/abs/2505.03005']])}</section>`;
publish('amkwen.html', copy.title, 'writing.html', `<article class="research-article">${postHead(copy.title, copy.standfirst)}${cacheFigure}${toc}
${prose(blocks[0] + noteSection('mapping', geometryTable + '<p class="table-note">Layers 31 and 63. 100 updates per layer and configuration. Aligned energy = 1 − MSE(student, teacher) / MSE(zero, teacher).</p>') + blocks[1] + noteSection('streaming', streamingTable))}
${lossFigure}
${prose(noteSection('eval', '<h3>Earlier pilot</h3>' + pilotTable + '<p class="table-note">The two GPQA rows are different scoring protocols.</p>'))}
${tokensFigure}
${prose(blocks[2])}
${cosineFigure}${letterFigure}
${prose(blocks[3])}
${rulerFigure}
${prose(`<section><h2>Other matched results</h2>${horizonTable}<p class="table-note">MMLU-Pro: 20 sampled test items. BABILong: qa1 and qa2 only, at 8K and 16K. Probe totals combine three local tasks.</p></section>` + noteSection('runtime', runtimeTable + '<details><summary>What was not tested</summary><ul><li>Inference throughput for the released D layout.</li><li>Same-data training on the original GQA layers.</li><li>Instruction following.</li><li>GSM8K: generation run stopped; no score.</li></ul></details>', 'Separate timing check: Qwen parent vs C') + blocks[4] + evidenceSources)}</article>`);
writeFileSync(resolve(out, 'assets/amkwen-evidence.json'), readFileSync(resolve(root, 'content/amkwen-evidence.json')));
for (const post of posts) publish(post.url, post.title, 'writing.html', `<article class="living-post">${postHead(post.title, post.dek, post.date)}<div class="prose reader-prose archive-prose">${post.body}${endLinks([['Original on Substack', post.source]])}</div></article>`);

publish('cv.html', 'CV', 'cv.html', `<div class="catalog">${pageHead('CV')}<p class="cv-role">${siteName} · ML engineer</p>${endLinks([['Download CV (PDF)', pdf]])}<section class="detail"><h2>Experience</h2><dl class="detail-notes"><div><dt>DPD Group</dt><dd>Machine Learning Engineer · Nov 2023–present</dd></div><div><dt>Dastgyr</dt><dd>Data Scientist (Contract) · Jun–Nov 2023</dd></div><div><dt>Daraz (Alibaba Group)</dt><dd>Senior Data Scientist, Recommendations · Oct 2020–Feb 2023</dd></div></dl>${endLinks([['Company work', 'work.html']])}</section><section class="detail"><h2>Skills</h2><dl class="detail-notes"><div><dt>GenAI &amp; LLMs</dt><dd>Unsloth, LangChain, LangGraph, LangSmith, Ollama, OpenAI, Claude Code, Cursor, Gemini CLI, vLLM, RAG, embeddings, LLM post-training (SFT, DPO), fine-tuning (Gemma / Llama)</dd></div><div><dt>Machine Learning</dt><dd>PyTorch, TensorFlow, Keras, Scikit-Learn, XGBoost, Vertex AI, BigQuery, A/B experimentation, model monitoring &amp; drift detection, recommender systems (DeepFM, two-tower retrieval, neural rankers, LTR)</dd></div><div><dt>Development</dt><dd>Python, SQL, Java, C++, React, TypeScript, Electron, FastAPI, Docker, Git, Redis / BullMQ</dd></div><div><dt>Cloud &amp; Tools</dt><dd>Alibaba Cloud, AWS, GCP, Vercel, Hetzner, Postman, Tableau, Hugging Face, Sentence-Transformers</dd></div></dl></section><section class="detail"><h2>Competitions</h2><dl class="detail-notes"><div><dt>ICML 2026 Agent Repro Challenge</dt><dd>7th out of 364 · 491 claims verified across 164 papers · Jul–Aug 2026</dd></div></dl>${endLinks([['Models & competitions', 'models.html#icml-2026-repro'], ['Contributions write-up', 'contribution-icml-2026-agent-repro-challenge.html']])}</section><section class="detail"><h2>Education</h2><dl class="detail-notes"><div><dt>University of Essex, UK</dt><dd>MSc Data Science · Oct 2022–Oct 2023</dd></div><div><dt>FAST-NU, Pakistan</dt><dd>BS Computer Science · Aug 2016–Sep 2020</dd></div></dl></section></div>`);
publish('about.html', 'About', 'about.html', `<div class="catalog">${pageHead('About')}<div class="about-profile"><img src="assets/portrait.png" width="96" height="96" alt=""><div><h2>${siteName}</h2><p>${e(copy.bio)}</p></div></div><section id="links" class="detail"><h2>Links</h2>${endLinks([['CV', 'cv.html'], ['LinkedIn', 'https://linkedin.com/in/amkbelievesinml'], ['GitHub', 'https://github.com/DarthAmk97'], ['X', 'https://x.com/beholdshinigami'], ['Hugging Face', hub], ['Navigating Noise', 'https://navigatingnoise.substack.com/']])}</section></div>`);
publish('papers.html', 'Papers', 'papers.html', `<div class="catalog">${pageHead('Papers')}<ul class="index-list posts-list paper-list">${papers.map(([id, title, author, year]) => `<li><a class="index-row" href="https://arxiv.org/abs/${id}"><strong>${e(title)}</strong><span class="row-meta">${e(author)} · ${year}</span>${arrow(true)}</a></li>`).join('')}</ul></div>`);

const contribData = {
  ...contribSource,
  working: contribSource.working.map(item =>
    item.title.startsWith('AMKwen 3.8 27B')
      ? {
          title: item.title,
          status: 'published',
          description: copy.standfirst,
          href: 'amkwen.html',
          linkLabel: "Read: Reducing Qwen 3.8 27B's KV-Cache, but how?",
        }
      : item
  ),
};
for (const [file, html] of Object.entries(contributionPages(contribData, { shell, link, e }))) {
  mkdirSync(resolve(out, file, '..'), { recursive: true });
  writeFileSync(resolve(out, file), html);
}

// Keep legacy GitHub Pages routes redirecting cleanly without an SPA router.
for (const [old, dest] of [
  ['about/index.html', '../about.html'],
  ['portfolio/index.html', '../work.html'],
  ['papers/index.html', '../papers.html'],
  ['blogs/index.html', '../writing.html'],
  ['resume/index.html', '../cv.html'],
  ['contribution-snake/index.html', '../about.html#links'],
]) {
  mkdirSync(resolve(out, old, '..'), { recursive: true });
  writeFileSync(resolve(out, old), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${dest}"><title>Abdullah Mujeeb Khawaja</title></head><body><a href="${dest}">Continue to the page</a></body></html>`);
}

writeFileSync(resolve(out, '404.html'), shell('Page not found', '', `<div class="catalog">${pageHead('Page not found')}${endLinks([['Home', 'index.html'], ['Writing', 'writing.html']])}</div>`).replace('<head>', '<head><base href="/"><meta name="robots" content="noindex">'));
writeFileSync(resolve(out, '.nojekyll'), '');
writeFileSync(resolve(out, 'assets/favicon.svg'), mark.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor', '#143f9c'));
console.log('Built static portfolio in dist/');
