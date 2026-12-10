import fs from 'node:fs';
import path from 'node:path';
import {
  ANNUAL_FIXED_COSTS_BREAKDOWN,
  BASE_SCENARIO_TABLE_ROWS,
  COMPETITIVE_EQUIVALENCE_CONTENT,
  COMPLEMENTARY_VISUALS,
  CURVEBALL_REASONING_EVOLUTION,
  DESIGN_THINKING_ITERATION_NOTE,
  DESIGN_THINKING_STAGES,
  EXTRA_EXTERNAL_REFERENCES,
  FINANCIAL_SCENARIOS_CONTENT,
  FINANCIAL_SCENARIOS_TABLE_ROWS,
  INITIAL_INVESTMENT_BREAKDOWN,
  INTERNATIONALISATION_ACADEMIC_RATIONALE,
  formatEuroPt,
} from '../src/data/financialModel';

const ROOT = process.cwd();
const CAPITULOS_PATH = path.join(ROOT, 'src', 'data', 'capitulos.json');
const MANIFEST_PATH = path.join(ROOT, 'internal', 'academic-edition', 'gifs', 'manifest.json');

const diary = JSON.parse(fs.readFileSync(CAPITULOS_PATH, 'utf8'));
const gifManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const gifById = Object.fromEntries(gifManifest.map((g) => [g.id, g]));

const CHAPTER_MATTE = {
  '01': '#BC8275',
  '02': '#8D9F83',
  '03': '#8099B2',
  '04': '#C7B177',
  '05': '#A48CB2',
  '06': '#B78A73',
  '07': '#789E98',
  '08': '#C39CA7',
  '09': '#9DA782',
  '10': '#8B94B3',
  '11': '#BE8D7D',
  '12': '#AD9F8B',
  '13': '#B5A5C2',
};

const INITIAL_INVESTMENT_ROWS = [
  ['Rubrica de Investimento Inicial (Simulação Académica)', 'Valor Estimado'],
  ...INITIAL_INVESTMENT_BREAKDOWN.map((r) => [r.label, formatEuroPt(r.amount)]),
  ['Total de investimento inicial estimado', '12 000 €'],
];

const ANNUAL_FIXED_COSTS_ROWS = [
  ['Rubrica de Custos Fixos Anuais (Simulação Académica)', 'Valor Anual Estimado'],
  ...ANNUAL_FIXED_COSTS_BREAKDOWN.map((r) => [r.label, formatEuroPt(r.amount)]),
  ['Total de custos fixos anuais estimados', '24 000 €'],
];

const MUSIC_TRACKS =
  'Aria Math, Biome Fest, Sweden, Haggstrom, Living Mice, Wet Hands, Subwoofer Lullaby e Taswell';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderParagraphs(text = '') {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith('•') || line.startsWith('- ') || line.startsWith('✓') || line.startsWith('○')) {
        return `<p class="bullet">${esc(line)}</p>`;
      }
      return `<p>${esc(line)}</p>`;
    })
    .join('\n');
}

function renderTable(rows, accent, numericRightFromCol = -1) {
  if (!rows || rows.length === 0) return '';
  const [header, ...body] = rows;
  const ths = header
    .map(
      (c, ci) =>
        `<th class="${numericRightFromCol >= 0 && ci >= numericRightFromCol ? 'num-col' : ''}">${esc(c)}</th>`,
    )
    .join('');
  const trs = body
    .map((r, idx) => {
      const isTotal =
        (idx === body.length - 1 || /resultado operacional|saldo após|total|ponto de equilíbrio|cobertura operacional/i.test(r[0] || '')) &&
        /total|ponto de equilíbrio|cobertura operacional|resultado operacional|saldo após/i.test(r[0] || '');
      return `<tr class="${isTotal ? 'row-emphasis' : ''}">${r
        .map(
          (c, ci) =>
            `<td class="${numericRightFromCol >= 0 && ci >= numericRightFromCol ? 'num-col' : ''}">${esc(c)}</td>`,
        )
        .join('')}</tr>`;
    })
    .join('\n');
  return `
    <table class="acad-table" style="--accent:${accent}">
      <thead><tr>${ths}</tr></thead>
      <tbody>${trs}</tbody>
    </table>
  `;
}

function resolveUrl(assetPath, mode) {
  if (mode === 'pdf') {
    if (assetPath.startsWith('/internal/')) return assetPath;
    if (assetPath.startsWith('/assets/')) return `/public${assetPath}`;
    return assetPath.startsWith('/') ? `/public${assetPath}` : `/public/${assetPath}`;
  }
  // Companion HTML lives in internal/academic-edition/
  if (assetPath.startsWith('/internal/academic-edition/')) {
    return `./${assetPath.slice('/internal/academic-edition/'.length)}`;
  }
  if (assetPath.startsWith('/assets/')) {
    return `../../public${assetPath}`;
  }
  return `../../public${assetPath.startsWith('/') ? assetPath : `/${assetPath}`}`;
}

function getVideoDurationText(g) {
  const sec = typeof g.videoDurationSec === 'number' ? g.videoDurationSec : g.durationSec;
  return `${sec.toFixed(1).replace('.', ',')} s`;
}

function getVideoCaption(g, mode) {
  return mode === 'pdf' && g.pdfCaption ? g.pdfCaption : g.caption;
}

function renderPhotoFigure(figNum, imgPath, caption, accent, mode, sizeClass = 'fig-medium') {
  const src = resolveUrl(imgPath, mode);
  return `
    <figure class="photo-fig ${sizeClass}" style="--accent:${accent}">
      <div class="fig-frame">
        <img src="${esc(src)}" alt="${esc(caption)}" />
      </div>
      <figcaption><span class="fig-num">Figura ${figNum}</span> — ${esc(caption)}</figcaption>
    </figure>
  `;
}

function renderBoardFigure(figLabel, imgPath, caption, accent, mode) {
  const src = resolveUrl(imgPath, mode);
  return `
    <figure class="board-fig" style="--accent:${accent}">
      <div class="board-frame">
        <img src="${esc(src)}" alt="${esc(caption)}" />
      </div>
      <figcaption><span class="fig-num">${esc(figLabel)}</span> — ${esc(caption)}</figcaption>
    </figure>
  `;
}

function renderPhotoPair(left, right, accent, mode) {
  return `
    <div class="fig-pair" style="--accent:${accent}">
      <figure class="photo-fig fig-cell">
        <div class="fig-frame">
          <img src="${esc(resolveUrl(left.img, mode))}" alt="${esc(left.caption)}" />
        </div>
        <figcaption><span class="fig-num">Figura ${left.num}</span> — ${esc(left.caption)}</figcaption>
      </figure>
      <figure class="photo-fig fig-cell">
        <div class="fig-frame">
          <img src="${esc(resolveUrl(right.img, mode))}" alt="${esc(right.caption)}" />
        </div>
        <figcaption><span class="fig-num">Figura ${right.num}</span> — ${esc(right.caption)}</figcaption>
      </figure>
    </div>
  `;
}

/**
 * Proportional editorial evidence plate for videos:
 * - In PDF mode: renders a crisp representative keyframe paired with a compact 3-frame contact strip
 *   (never bloated, preserving universal PDF readability).
 * - In companion HTML mode: renders the animated GIF with data-gif-src and data-static-src attributes
 *   so the global motion-pause toggle and prefers-reduced-motion freeze motion reliably.
 */
function renderGifPlate(seqNum, gifId, accent, mode, variant = 'standard') {
  const g = gifById[gifId];
  if (!g) throw new Error(`Unknown GIF id: ${gifId}`);
  const gifUrl = resolveUrl(g.gifPath, mode);
  const keyUrl = resolveUrl(g.keyFramePath, mode);
  const mainSrc = mode === 'html' ? gifUrl : keyUrl;
  const stripHtml = g.stripFramePaths
    .map(
      (fp, i) => `
      <div class="strip-cell">
        <img src="${esc(resolveUrl(fp, mode))}" alt="Fotograma ${i + 1} da sequência ${seqNum}" />
        <span class="strip-idx">0${i + 1}</span>
      </div>`,
    )
    .join('');

  const isLandscape = g.width > g.height;
  const orientationClass = isLandscape ? 'gif-landscape' : 'gif-portrait';
  const badgeText =
    mode === 'html'
      ? `REGISTO AUDIOVISUAL ${String(seqNum).padStart(2, '0')} · SEQUÊNCIA ANIMADA (${g.width}×${g.height})`
      : `REGISTO AUDIOVISUAL ${String(seqNum).padStart(2, '0')} · FOTOGRAMA PRINCIPAL + TIRA SEQUENCIAL`;

  const imgAttrs =
    mode === 'html'
      ? `class="animatable-gif" data-gif-src="${esc(gifUrl)}" data-static-src="${esc(keyUrl)}"`
      : '';

  const captionText = getVideoCaption(g, mode);
  const durationLabel = getVideoDurationText(g);

  return `
    <figure class="gif-plate ${variant} ${orientationClass}" style="--accent:${accent}">
      <div class="gif-header">
        <span class="gif-dot"></span>
        <span class="gif-tag">${esc(badgeText)}</span>
      </div>
      <div class="gif-stage">
        <div class="gif-main-frame">
          <img src="${esc(mainSrc)}" ${imgAttrs} alt="${esc(captionText)}" />
        </div>
        <div class="gif-strip" aria-label="Progressão temporal da sequência">
          ${stripHtml}
        </div>
      </div>
      <figcaption>
        <span class="fig-num">Sequência ${String(seqNum).padStart(2, '0')}</span> — ${esc(captionText)}
        <span class="gif-compat-note">Duração original do vídeo no website: ${esc(durationLabel)} (reprodução contínua integrada no Capítulo ${esc(g.chapter)} da versão digital interativa).</span>
      </figcaption>
    </figure>
  `;
}

function renderPhotoAndGifPair(photoSpec, seqNum, gifId, accent, mode) {
  const g = gifById[gifId];
  const gifUrl = resolveUrl(g.gifPath, mode);
  const keyUrl = resolveUrl(g.keyFramePath, mode);
  const gifMainSrc = mode === 'html' ? gifUrl : keyUrl;
  const captionText = getVideoCaption(g, mode);
  const durationLabel = getVideoDurationText(g);
  const imgAttrs =
    mode === 'html'
      ? `class="animatable-gif" data-gif-src="${esc(gifUrl)}" data-static-src="${esc(keyUrl)}"`
      : '';
  const stripHtml = g.stripFramePaths
    .map(
      (fp, i) => `
      <div class="strip-cell">
        <img src="${esc(resolveUrl(fp, mode))}" alt="Fotograma ${i + 1}" />
        <span class="strip-idx">0${i + 1}</span>
      </div>`,
    )
    .join('');

  return `
    <div class="media-duo" style="--accent:${accent}">
      <figure class="photo-fig fig-cell">
        <div class="fig-frame">
          <img src="${esc(resolveUrl(photoSpec.img, mode))}" alt="${esc(photoSpec.caption)}" />
        </div>
        <figcaption><span class="fig-num">Figura ${photoSpec.num}</span> — ${esc(photoSpec.caption)}</figcaption>
      </figure>
      <figure class="gif-plate compact gif-portrait" style="--accent:${accent}">
        <div class="gif-header">
          <span class="gif-dot"></span>
          <span class="gif-tag">${
            mode === 'html'
              ? `SEQUÊNCIA ${String(seqNum).padStart(2, '0')} · GIF ANIMADO`
              : `SEQUÊNCIA ${String(seqNum).padStart(2, '0')} · EVIDÊNCIA AUDIOVISUAL (${durationLabel})`
          }</span>
        </div>
        <div class="gif-stage-side">
          <div class="gif-main-frame">
            <img src="${esc(gifMainSrc)}" ${imgAttrs} alt="${esc(captionText)}" />
          </div>
          <div class="gif-strip-vert">${stripHtml}</div>
        </div>
        <figcaption>
          <span class="fig-num">Sequência ${String(seqNum).padStart(2, '0')}</span> — ${esc(captionText)}
          <span class="gif-compat-note">Vídeo original de ${esc(durationLabel)} em reprodução contínua no Capítulo ${esc(g.chapter)} do website.</span>
        </figcaption>
      </figure>
    </div>
  `;
}

function renderGifPair(leftSpec, rightSpec, accent, mode) {
  const buildSide = ({ seqNum, gifId }) => {
    const g = gifById[gifId];
    const gifUrl = resolveUrl(g.gifPath, mode);
    const keyUrl = resolveUrl(g.keyFramePath, mode);
    const mainSrc = mode === 'html' ? gifUrl : keyUrl;
    const captionText = getVideoCaption(g, mode);
    const durationLabel = getVideoDurationText(g);
    const imgAttrs =
      mode === 'html'
        ? `class="animatable-gif" data-gif-src="${esc(gifUrl)}" data-static-src="${esc(keyUrl)}"`
        : '';
    const stripHtml = g.stripFramePaths
      .map(
        (fp, i) => `
        <div class="strip-cell">
          <img src="${esc(resolveUrl(fp, mode))}" alt="Fotograma ${i + 1}" />
          <span class="strip-idx">0${i + 1}</span>
        </div>`,
      )
      .join('');
    return `
      <figure class="gif-plate compact gif-portrait" style="--accent:${accent}">
        <div class="gif-header">
          <span class="gif-dot"></span>
          <span class="gif-tag">${
            mode === 'html'
              ? `SEQUÊNCIA ${String(seqNum).padStart(2, '0')} · GIF ANIMADO`
              : `SEQUÊNCIA ${String(seqNum).padStart(2, '0')} · EVIDÊNCIA AUDIOVISUAL (${durationLabel})`
          }</span>
        </div>
        <div class="gif-stage-side">
          <div class="gif-main-frame">
            <img src="${esc(mainSrc)}" ${imgAttrs} alt="${esc(captionText)}" />
          </div>
          <div class="gif-strip-vert">${stripHtml}</div>
        </div>
        <figcaption>
          <span class="fig-num">Sequência ${String(seqNum).padStart(2, '0')}</span> — ${esc(captionText)}
          <span class="gif-compat-note">Vídeo original de ${esc(durationLabel)} em reprodução contínua no Capítulo ${esc(g.chapter)} do website.</span>
        </figcaption>
      </figure>
    `;
  };
  return `
    <div class="gif-pair" style="--accent:${accent}">
      ${buildSide(leftSpec)}
      ${buildSide(rightSpec)}
    </div>
  `;
}

/**
 * Editorial matte diagram for Chapter 03 — 5 Design Thinking stages + Iteration return loop.
 */
function renderDesignThinkingDiagram(accent) {
  const cards = DESIGN_THINKING_STAGES.map(
    (s) => `
      <div class="dt-card" style="border-top-color:${s.color}">
        <div class="dt-num" style="color:${s.color}">${esc(s.num)}</div>
        <div class="dt-title">${esc(s.title)}</div>
        <p class="dt-desc">${esc(s.summary)}</p>
        <p class="dt-app">${esc(s.application)}</p>
        <div class="dt-status ${s.status}">${esc(s.statusLabel)}</div>
      </div>
    `,
  ).join('');

  return `
    <div class="dt-diagram" style="--accent:${accent}">
      <div class="dt-head">
        <span class="dt-kicker" style="color:${accent}">DIAGRAMA EDITORIAL · 5 FASES DO DESIGN THINKING E CICLO DE ITERAÇÃO</span>
        <span class="dt-legend">
          <span class="dot-done"></span> Realizado no semestre (01–04) &nbsp;&nbsp;
          <span class="dot-next"></span> Feedback inicial + testes futuros propostos (05)
        </span>
      </div>
      <div class="dt-grid">${cards}</div>
      <div class="dt-loop-box">
        <svg viewBox="0 0 860 52" width="100%" height="42" role="img" aria-label="Ciclo de iteração de regresso da fase 05 Testar às fases 01 a 04">
          <line x1="72" y1="11" x2="788" y2="11" stroke="#D2D2CE" stroke-width="1.2" />
          <path d="M 788 11 C 788 30, 72 30, 72 16" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="5 3" />
          <polygon points="72,10 67,18 77,18" fill="${accent}" />
          <circle cx="72" cy="11" r="4" fill="#BC8275" />
          <circle cx="251" cy="11" r="4" fill="#8D9F83" />
          <circle cx="430" cy="11" r="4" fill="#8099B2" />
          <circle cx="609" cy="11" r="4" fill="#C7B177" />
          <circle cx="788" cy="11" r="4" fill="#A48CB2" />
          <text x="430" y="46" text-anchor="middle" fill="#444444" font-size="8.2" font-family="monospace" letter-spacing="1.1">
            ↺ REGRESSO ITERATIVO — O FEEDBACK DO TESTE ALIMENTA EMPATIA, DEFINIÇÃO, IDEAÇÃO E PROTOTIPAGEM
          </text>
        </svg>
        <p class="dt-loop-text">${esc(DESIGN_THINKING_ITERATION_NOTE)}</p>
      </div>
    </div>
  `;
}

/**
 * Editorial 9-block visual Canvas grid for Chapter 08 (BMC & Lean Canvas).
 */
function renderCanvasGridSection(section, accent, startIdx) {
  const title = section.blocks[0]?.text ?? '';
  const note = startIdx === 2 ? section.blocks[1]?.text ?? '' : '';
  const cards = [];
  for (let i = startIdx; i < section.blocks.length; i += 2) {
    const label = section.blocks[i]?.text ?? '';
    const body = section.blocks[i + 1]?.text ?? '';
    if (!label) continue;
    cards.push(`
      <div class="canvas-cell">
        <div class="canvas-label" style="color:${accent}">${esc(label)}</div>
        <p>${esc(body)}</p>
      </div>
    `);
  }
  return `
    <section class="doc-section">
      <h3>${esc(title)}</h3>
      ${note ? `<p class="method-note">${esc(note)}</p>` : ''}
      <div class="canvas-grid" style="--accent:${accent}">
        ${cards.join('\n')}
      </div>
    </section>
  `;
}

function renderGenericSection(section, accent) {
  const out = [];
  const isInterviewGuide =
    section.sourceSlide === 13 ||
    /guião das entrevistas/i.test(section.blocks[0]?.text || '');

  section.blocks.forEach((b, idx) => {
    if (b.type === 'table' && b.rows) {
      out.push(renderTable(b.rows, accent));
      return;
    }
    const text = (b.text || '').trim();
    if (!text) return;
    if (idx === 0 && b.type === 'heading') {
      out.push(`<h3>${esc(text)}</h3>`);
    } else if (isInterviewGuide && /^\d{1,2}\.\s+/.test(text)) {
      const m = text.match(/^(\d{1,2}\.)\s+(.*)$/);
      if (m) {
        out.push(
          `<p class="interview-q"><span class="q-num" style="color:${accent}">${esc(m[1].padStart(3, '0'))}</span><span>${esc(m[2])}</span></p>`,
        );
      } else {
        out.push(`<p class="interview-q">${esc(text)}</p>`);
      }
    } else if (/^fonte:/i.test(text) || /^nota metodol/i.test(text)) {
      out.push(`<p class="method-note">${esc(text)}</p>`);
    } else if (
      text.length < 78 &&
      !text.endsWith('?') &&
      (text === text.toUpperCase() ||
        /^(DOCUMENTO \d{2}|DIAS \d|\d{2}\.\s|ALTERNATIVA \d)/i.test(text))
    ) {
      out.push(`<h4 class="sub-label" style="color:${accent}">${esc(text)}</h4>`);
    } else if (text.startsWith('«') || text.startsWith('"') || text.startsWith('“')) {
      out.push(
        `<blockquote class="acad-quote" style="border-left-color:${accent}">${renderParagraphs(text)}</blockquote>`,
      );
    } else {
      out.push(renderParagraphs(text));
    }
  });
  return `<section class="doc-section">${out.join('\n')}</section>`;
}

function renderChapterBody(ch, mode) {
  const accent = CHAPTER_MATTE[ch.id] || '#8099B2';
  const sections = ch.sections;
  const parts = [];

  if (ch.id === '01') {
    parts.push(renderGenericSection(sections[1], accent));
    parts.push(
      renderPhotoFigure(
        1,
        '/assets/aistudio/P3140490_8b0687dc.jpg',
        'Arquivo pessoal da autora — infância em contexto escolar.',
        accent,
        mode,
        'fig-compact',
      ),
    );
    // Slide 3: Identificação académica rendered cleanly as a compact 2-column metadata grid
    const idTitle = sections[2]?.blocks?.[0]?.text || 'Identificação académica';
    const idLines = (sections[2]?.blocks?.[1]?.text || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    parts.push(`
      <section class="doc-section keep-together">
        <h3>${esc(idTitle)}</h3>
        <div class="meta-id-grid" style="--accent:${accent}">
          ${idLines.map((line) => `<div class="meta-id-item">${esc(line)}</div>`).join('\n')}
        </div>
      </section>
    `);
    // Slide 4: preserve narrative framing without repeating the 13-chapter TOC already on page 2
    const introSentence = sections[3]?.blocks?.[1]?.text || '';
    parts.push(`
      <section class="doc-section keep-together">
        <h3>Organização do diário</h3>
        <p>${esc(introSentence)}</p>
        <p class="method-note">A estrutura completa e clicável dos treze capítulos encontra-se no Índice da página 2 e nos marcadores de navegação do documento PDF.</p>
      </section>
    `);
    return parts.join('\n');
  }

  if (ch.id === '02') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(
      renderPhotoPair(
        {
          num: 2,
          img: '/assets/aistudio/P3130392.JPG_30fd16b9.jpg',
          caption: 'Arquivo pessoal da autora — primeiros registos de infância em jardim de infância.',
        },
        {
          num: 3,
          img: '/assets/aistudio/P3130432.JPG_0e156dab.jpg',
          caption: 'Arquivo pessoal da autora — momento quotidiano no refeitório durante a infância.',
        },
        accent,
        mode,
      ),
    );
    parts.push(
      renderPhotoPair(
        {
          num: 4,
          img: '/assets/aistudio/014.JPG_c043842f.jpg',
          caption: 'Arquivo pessoal da autora — memória familiar em casa durante a infância.',
        },
        {
          num: 5,
          img: '/assets/aistudio/034.JPG_84245fef.jpg',
          caption: 'Arquivo pessoal da autora — curiosidade infantil diante do computador portátil.',
        },
        accent,
        mode,
      ),
    );
    parts.push(
      renderPhotoPair(
        {
          num: 6,
          img: '/assets/aistudio/DSCN0085.JPG_fb43e5d8.jpg',
          caption: 'Arquivo pessoal da autora — retrato espontâneo em casa na infância.',
        },
        {
          num: 7,
          img: '/assets/aistudio/SAM_0125_345a1134.jpg',
          caption: 'Arquivo pessoal da autora — retrato numa etapa seguinte da infância.',
        },
        accent,
        mode,
      ),
    );
    // Sequência 01 — Paloma infância (único vídeo pessoal da autora)
    parts.push(renderGifPlate(1, 'ch02-infancia', accent, mode, 'standard'));

    // Slide 6: Expectativas e objetivos
    parts.push(renderGenericSection(sections[1], accent));

    // Slide 7: Quotidiano académico (colegas) + Figuras 8 & 9 + Sequências 02 & 03
    parts.push(renderGenericSection(sections[2], accent));
    parts.push(
      renderPhotoPair(
        {
          num: 8,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-2_10801a59.jpeg',
          caption: 'Registo informal de uma colega durante uma deslocação académica em transportes públicos.',
        },
        {
          num: 9,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-4_ccb18fa4.jpeg',
          caption: 'Momento de descontração entre colegas — retrato informal de uma colega fora da sala de aula.',
        },
        accent,
        mode,
      ),
    );
    parts.push(
      `<p class="sequence-kicker" style="color:${accent}">SEQUÊNCIA AUDIOVISUAL DO QUOTIDIANO ACADÉMICO (COLEGAS) · 01 / 02 → 02 / 02</p>`,
    );
    parts.push(
      renderGifPair(
        { seqNum: 2, gifId: 'ch02-quotidiano-noite' },
        { seqNum: 3, gifId: 'ch02-quotidiano-autocarro' },
        accent,
        mode,
      ),
    );
    return parts.join('\n');
  }

  if (ch.id === '03') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(
      renderPhotoPair(
        {
          num: 10,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.30_52843766.jpeg',
          caption: 'Sessão letiva de Design Thinking conduzida pela docente Mafalda Silva no IPAM.',
        },
        {
          num: 11,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-8_caa81f85.jpeg',
          caption: 'Ambiente de trabalho em sala de aula no IPAM durante o primeiro semestre.',
        },
        accent,
        mode,
      ),
    );
    parts.push(renderGenericSection(sections[1], accent));
    parts.push(renderGenericSection(sections[2], accent));
    parts.push(renderDesignThinkingDiagram(accent));
    return parts.join('\n');
  }

  if (ch.id === '04') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(renderGenericSection(sections[1], accent));
    parts.push(
      renderPhotoAndGifPair(
        {
          num: 12,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.31_c6c136c0.jpeg',
          caption:
            'Colegas em sala de aula no IPAM — registo informal de contexto académico, não correspondente às entrevistas exploratórias.',
        },
        4,
        'ch04-sala-aula',
        accent,
        mode,
      ),
    );
    for (let i = 2; i < sections.length; i++) {
      parts.push(renderGenericSection(sections[i], accent));
    }
    return parts.join('\n');
  }

  if (ch.id === '05') {
    parts.push(renderGenericSection(sections[0], accent));
    // Slide 18: Render prose + compact 2-column conceptual scheme so Chapter 05 stays balanced without a sparse tail page
    const sec1 = sections[1];
    const title = sec1.blocks[0]?.text || '';
    const introBody = sec1.blocks[1]?.text || '';
    const schemeTitle = sec1.blocks[2]?.text || '';
    const level1Title = sec1.blocks[3]?.text || '';
    const level1Body = sec1.blocks[4]?.text || '';
    const level2Title = sec1.blocks[5]?.text || '';
    const level2Body = sec1.blocks[6]?.text || '';
    parts.push(`
      <section class="doc-section">
        <h3>${esc(title)}</h3>
        ${renderParagraphs(introBody)}
        <div class="keep-together">
          <h4 class="sub-label" style="color:${accent}">${esc(schemeTitle)}</h4>
          <div class="eq-grid">
            <div class="eq-box" style="border-top-color:${accent}">
              <div class="eq-label" style="color:${accent}">${esc(level1Title)}</div>
              <p class="eq-note">${esc(level1Body)}</p>
            </div>
            <div class="eq-box" style="border-top-color:${accent}">
              <div class="eq-label" style="color:${accent}">${esc(level2Title)}</div>
              <p class="eq-note">${esc(level2Body)}</p>
            </div>
          </div>
        </div>
      </section>
    `);
    return parts.join('\n');
  }

  if (ch.id === '06') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(renderGenericSection(sections[1], accent));
    // Complementary official 4-frame prototype visual board + accurate original video duration (46,1 s) kept together
    const protoVideo = gifById['ch06-prototipo-alibija'];
    const protoDur = getVideoDurationText(protoVideo);
    parts.push(`
      <div class="keep-together">
        ${renderBoardFigure(
          'Quadro Visual 01 (Protótipo)',
          COMPLEMENTARY_VISUALS.prototypeBoard.docSrc,
          COMPLEMENTARY_VISUALS.prototypeBoard.caption,
          accent,
          mode,
        )}
        ${
          mode === 'html'
            ? renderGifPlate(5, 'ch06-prototipo-alibija', accent, mode, 'featured')
            : `<p class="method-note">Nota audiovisual: o vídeo original da demonstração do protótipo coletivo tem a duração total de ${esc(protoDur)} e encontra-se integrado em reprodução contínua no Capítulo 06 da versão digital interativa do website <em>EM PROCESSO.</em>, sendo aqui representado pelos quatro fotogramas reais extraídos aos 02 s, 07 s, 17 s e 32 s.</p>`
        }
      </div>
    `);
    parts.push(renderGenericSection(sections[2], accent));
    return parts.join('\n');
  }

  if (ch.id === '07') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(
      renderPhotoFigure(
        13,
        '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.37_c9232b2b.jpeg',
        'Sessão de trabalho em grupo no IPAM durante o desenvolvimento do projeto AlibiJá.',
        accent,
        mode,
        'fig-wide',
      ),
    );
    parts.push(renderGenericSection(sections[1], accent));
    parts.push(
      renderPhotoPair(
        {
          num: 14,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-7_3085759c.jpeg',
          caption: 'Colegas em discussão colaborativa sobre as fichas metodológicas do projeto.',
        },
        {
          num: 15,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.23.17-2_7afba34f.jpeg',
          caption: 'Colegas em sessão de desenvolvimento ao final da tarde no IPAM.',
        },
        accent,
        mode,
      ),
    );
    parts.push(renderGifPlate(6, 'ch07-trabalho-grupo', accent, mode, 'wide'));
    parts.push(renderGenericSection(sections[2], accent));
    return parts.join('\n');
  }

  if (ch.id === '08') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(renderCanvasGridSection(sections[1], accent, 2));
    parts.push(renderCanvasGridSection(sections[2], accent, 1));
    parts.push(renderGenericSection(sections[3], accent));
    return parts.join('\n');
  }

  if (ch.id === '09') {
    for (let i = 0; i < 4; i++) {
      parts.push(renderGenericSection(sections[i], accent));
    }
    // Slide 33 (Investment & costs without automatic accounting CAPEX)
    parts.push(renderGenericSection(sections[4], accent));

    // Slide 34 intro (formulas + quote) without duplicating the old placeholder table
    const secProjWithoutPlaceholderTable = {
      ...sections[5],
      blocks: sections[5].blocks.filter((b) => b.type !== 'table'),
    };
    parts.push(renderGenericSection(secProjWithoutPlaceholderTable, accent));

    // Completed Spain Viability Simulation (Single Source of Truth)
    parts.push(`
      <section class="doc-section">
        <h3>Simulação económica académica — mercado de Espanha (cenário base)</h3>
        <p class="method-note">Nota metodológica: todos os valores apresentados nesta secção representam pressupostos académicos declarados de um projeto-piloto e não resultados financeiros observados, orçamentos comerciais nem contratos confirmados. Espanha constitui uma proposta individual para efeitos de simulação académica.</p>
        ${INTERNATIONALISATION_ACADEMIC_RATIONALE.map((p) => `<p>${esc(p)}</p>`).join('\n')}
        <h4 class="sub-label" style="color:${accent}">QUADRO SÍNTESE DO CENÁRIO BASE — ESPANHA</h4>
        ${renderTable(BASE_SCENARIO_TABLE_ROWS, accent)}
        <div class="two-col-tables">
          <div>
            <h4 class="sub-label" style="color:${accent}">DESAGREGAÇÃO DO INVESTIMENTO INICIAL (12 000 €)</h4>
            ${renderTable(INITIAL_INVESTMENT_ROWS, accent, 1)}
          </div>
          <div>
            <h4 class="sub-label" style="color:${accent}">DESAGREGAÇÃO DOS CUSTOS FIXOS ANUAIS (24 000 €)</h4>
            ${renderTable(ANNUAL_FIXED_COSTS_ROWS, accent, 1)}
          </div>
        </div>
      </section>
    `);

    // Mandatory Section #12: Simulação de equivalência competitiva + Light Document Board
    parts.push(`
      <section class="doc-section">
        <h3>${esc(COMPETITIVE_EQUIVALENCE_CONTENT.title)}</h3>
        ${COMPETITIVE_EQUIVALENCE_CONTENT.introParagraphs.map((p) => `<p>${esc(p)}</p>`).join('\n')}
        <div class="eq-grid">
          <div class="eq-box" style="border-top-color:${accent}">
            <div class="eq-label" style="color:${accent}">${esc(COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.label)}</div>
            <p class="eq-formula">${esc(COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.equation)}</p>
            <p class="eq-note">${esc(COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.note)}</p>
          </div>
          <div class="eq-box" style="border-top-color:${accent}">
            <div class="eq-label" style="color:${accent}">${esc(COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.label)}</div>
            <p class="eq-formula">Concorrente: ${esc(COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.competitorEquation)}<br/>AlibiJá: ${esc(COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.alibiJaEquation)}</p>
            <p class="eq-note">${esc(COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.note)}</p>
          </div>
        </div>
        ${renderBoardFigure(
          'Quadro Visual 02 (Equivalência Competitiva)',
          COMPLEMENTARY_VISUALS.competitiveEquivalence.docSrc,
          COMPLEMENTARY_VISUALS.competitiveEquivalence.caption,
          accent,
          mode,
        )}
        <blockquote class="acad-quote" style="border-left-color:${accent}">
          <p>${esc(COMPETITIVE_EQUIVALENCE_CONTENT.conclusion)}</p>
        </blockquote>
        <p>${esc(COMPETITIVE_EQUIVALENCE_CONTENT.b2cVsB2bClarification)}</p>
      </section>
    `);

    // Mandatory Section #13: Análise de cenários financeiros (Prudente / Base / Favorável) + Light Document Board
    parts.push(`
      <section class="doc-section">
        <h3>${esc(FINANCIAL_SCENARIOS_CONTENT.title)}</h3>
        <p>${esc(FINANCIAL_SCENARIOS_CONTENT.subtitle)}</p>
        ${renderTable(FINANCIAL_SCENARIOS_TABLE_ROWS, accent, 1)}
        ${renderBoardFigure(
          'Quadro Visual 03 (Cenários Financeiros)',
          COMPLEMENTARY_VISUALS.financialScenarios.docSrc,
          COMPLEMENTARY_VISUALS.financialScenarios.caption,
          accent,
          mode,
        )}
        ${FINANCIAL_SCENARIOS_CONTENT.reflectionParagraphs.map((p) => `<p>${esc(p)}</p>`).join('\n')}
        <div class="keep-together">
          <div class="eq-grid">
            <div class="eq-box" style="border-top-color:${accent}">
              <div class="eq-label" style="color:${accent}">EQUILÍBRIO OPERACIONAL</div>
              <p class="eq-formula">${esc(FINANCIAL_SCENARIOS_CONTENT.breakEvenEquation)}</p>
            </div>
            <div class="eq-box" style="border-top-color:${accent}">
              <div class="eq-label" style="color:${accent}">COBERTURA OPERACIONAL + INVESTIMENTO (1.º ANO)</div>
              <p class="eq-formula">${esc(FINANCIAL_SCENARIOS_CONTENT.fullCoverageEquation)}</p>
            </div>
          </div>
          <p class="method-note">${esc(FINANCIAL_SCENARIOS_CONTENT.scopeCaveat)}</p>
        </div>
      </section>
    `);

    return parts.join('\n');
  }

  if (ch.id === '11') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(renderGenericSection(sections[1], accent));
    // Section 2: 14-Day Plan + Official Document Graphic Board
    parts.push(renderGenericSection(sections[2], accent));
    parts.push(
      renderBoardFigure(
        'Quadro Visual 04 (Plano Operacional de 14 Dias)',
        COMPLEMENTARY_VISUALS.curveballPlan14Days.docSrc,
        COMPLEMENTARY_VISUALS.curveballPlan14Days.caption,
        accent,
        mode,
      ),
    );
    parts.push(renderGenericSection(sections[3], accent));
    parts.push(renderGenericSection(sections[4], accent));
    parts.push(renderGenericSection(sections[5], accent));

    // Mandatory Section #17: Evolução do raciocínio individual (kept together with methodological disclaimer)
    parts.push(`
      <section class="doc-section keep-together">
        <h3>${esc(CURVEBALL_REASONING_EVOLUTION.title)}</h3>
        <p>${esc(CURVEBALL_REASONING_EVOLUTION.intro)}</p>
        <div class="evo-grid" style="--accent:${accent}">
          ${CURVEBALL_REASONING_EVOLUTION.steps
            .map(
              (s) => `
              <div class="evo-step">
                <div class="evo-num" style="color:${accent}">${esc(s.num)}</div>
                <div class="evo-stage">${esc(s.stage)}</div>
                <p>${esc(s.detail)}</p>
              </div>
            `,
            )
            .join('')}
        </div>
        <p class="method-note">${esc(CURVEBALL_REASONING_EVOLUTION.disclaimer)}</p>
      </section>
    `);

    parts.push(renderGenericSection(sections[6], accent));
    return parts.join('\n');
  }

  if (ch.id === '12') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(renderGenericSection(sections[1], accent));
    parts.push(renderGenericSection(sections[2], accent));
    parts.push(
      renderPhotoAndGifPair(
        {
          num: 16,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.21.56_b794ccab.jpeg',
          caption: 'Momento informal de descontração com colegas durante o semestre.',
        },
        7,
        'ch12-corredor-ipam',
        accent,
        mode,
      ),
    );
    parts.push(renderGenericSection(sections[3], accent));
    return parts.join('\n');
  }

  if (ch.id === '13') {
    parts.push(renderGenericSection(sections[0], accent));
    parts.push(renderGenericSection(sections[1], accent));
    parts.push(
      renderPhotoPair(
        {
          num: 17,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.23.17-1_d1b05061.jpeg',
          caption: 'Colegas na fase final de organização do projeto em sala de aula no IPAM.',
        },
        {
          num: 18,
          img: '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.23.17_22f0d754.jpeg',
          caption: 'Colegas em momento de pausa durante as últimas sessões do semestre.',
        },
        accent,
        mode,
      ),
    );
    parts.push(renderGifPlate(8, 'ch13-campus-pausa', accent, mode, 'standard'));

    // Section 2: Archive of evidence
    parts.push(renderGenericSection(sections[2], accent));

    // Section 3: References + external statistical & market sources (incl. INE 2026 contextual note)
    parts.push(renderGenericSection(sections[3], accent));
    parts.push(`
      <section class="doc-section">
        <h4 class="sub-label" style="color:${accent}">FONTES ESTATÍSTICAS E DE MERCADO (SIMULAÇÃO DE INTERNACIONALIZAÇÃO — CAPÍTULO 09)</h4>
        ${EXTRA_EXTERNAL_REFERENCES.map(
          (r) =>
            `<p class="ref-hanging">${esc(r.citation)} ${esc(r.url)}${
              r.note ? `<br/><span class="ref-note">${esc(r.note)}</span>` : ''
            }</p>`,
        ).join('\n')}
      </section>
    `);

    // Section 4: Credits & academic integrity (strict author vs. colleagues separation)
    parts.push(renderGenericSection(sections[4], accent));
    parts.push(`
      <section class="doc-section credits-grid">
        <div class="credit-box">
          <h4 class="sub-label" style="color:${accent}">ARQUIVO PESSOAL DA AUTORA</h4>
          <p>Exclusivamente as dez fotografias e o registo em vídeo da infância (Capítulos 01 e 02) retratam Paloma Alexandra Jones Manuel e pertencem ao seu arquivo pessoal (7 dessas fotografias integram a seleção editorial deste PDF e todas as 10 constam na versão digital do website).</p>
        </div>
        <div class="credit-box">
          <h4 class="sub-label" style="color:${accent}">REGISTOS ACADÉMICOS E COLETIVOS</h4>
          <p>Todas as restantes fotografias (18 no website; 11 na seleção representativa deste PDF) e registos audiovisuais atuais (incluindo registos de deslocações e quotidiano académico) documentam colegas, a docente Mafalda Silva, o campus do IPAM e a demonstração do protótipo coletivo AlibiJá.</p>
        </div>
        <div class="credit-box">
          <h4 class="sub-label" style="color:${accent}">RECURSOS AUDIOVISUAIS, BANDA SONORA E APOIO TECNOLÓGICO</h4>
          <p>A versão digital interativa do website integra a totalidade das 28 fotografias autorizadas, os 8 vídeos originais em reprodução contínua e banda sonora ambiente de C418 (<em>Minecraft — Volume Alpha</em> e <em>Volume Beta</em>: ${esc(MUSIC_TRACKS)}), exclusivamente para audição no website (sem transferência). Este PDF apresenta a seleção editorial representativa de 18 fotografias sem duplicações visuais, 4 quadros visuais e evidências proporcionais dos 8 vídeos. O apoio tecnológico (Gemini na prototipagem coletiva e apoio no desenvolvimento web) não substitui fontes científicas, jurídicas ou estatísticas verificáveis.</p>
        </div>
      </section>
    `);

    // Section 5: Academic Conclusion (natural ending — NO extra farewell screen!)
    parts.push(renderGenericSection(sections[5], accent));

    // Academic Colophon Footer
    parts.push(`
      <footer class="acad-colophon">
        <div class="colophon-brand">EM PROCESSO.</div>
        <div class="colophon-meta">
          <span>Paloma Alexandra Jones Manuel · N.º 2251145 · Turma D02</span>
          <span>CTeSP de Gestão de Negócios Internacionais · Laboratório de Internacionalização · Docente: Mafalda Silva · IPAM · 2026/2027</span>
        </div>
      </footer>
    `);
    return parts.join('\n');
  }

  // Default for Chapters 05 and 10
  for (const sec of sections) {
    parts.push(renderGenericSection(sec, accent));
  }
  return parts.join('\n');
}

export function buildDocumentHtml({ mode = 'pdf', pageMap = {}, imgOverrides = {} } = {}) {
  const orderedIds = Object.keys(CHAPTER_MATTE).sort((a, b) => Number(a) - Number(b));
  const filmStripSwatches = orderedIds
    .map(
      (id) =>
        `<span class="swatch" style="background:${CHAPTER_MATTE[id]}" title="Capítulo ${id}"></span>`,
    )
    .join('');

  const tocItems = diary.chapters
    .map((ch) => {
      const hex = CHAPTER_MATTE[ch.id] || '#888888';
      const pNum = pageMap[ch.id] ? String(pageMap[ch.id]) : '—';
      return `
        <tr>
          <td class="toc-swatch-cell"><span class="toc-swatch" style="background:${hex}"></span></td>
          <td class="toc-id"><a href="#cap-${esc(ch.id)}" class="toc-link">${esc(ch.id)}</a></td>
          <td class="toc-title"><a href="#cap-${esc(ch.id)}" class="toc-link">${esc(ch.title)}</a></td>
          <td class="toc-pnum"><a href="#cap-${esc(ch.id)}" class="toc-link">${esc(pNum)}</a></td>
        </tr>
      `;
    })
    .join('\n');

  const chaptersHtml = diary.chapters
    .map((ch) => {
      const accent = CHAPTER_MATTE[ch.id] || '#8099B2';
      let body = renderChapterBody(ch, mode);
      for (const [orig, repl] of Object.entries(imgOverrides)) {
        body = body.split(orig).join(repl);
      }
      const extraClass = ch.id === '05' ? ' chapter-compact' : '';
      return `
        <article id="cap-${esc(ch.id)}" class="chapter${extraClass}" data-chapter-id="${esc(ch.id)}">
          <header class="chapter-header" style="--accent:${accent}">
            <div class="chapter-eyebrow">
              <span class="chapter-swatch" style="background:${accent}"></span>
              <span>CAPÍTULO ${esc(ch.id)} DE 13</span>
            </div>
            <h2>${esc(ch.id)} — ${esc(ch.title)}</h2>
          </header>
          <div class="chapter-body">
            ${body}
          </div>
        </article>
      `;
    })
    .join('\n');

  const isHtmlEdition = mode === 'html';

  return `<!doctype html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>EM PROCESSO. — Diário de Bordo · Paloma Alexandra Jones Manuel (2251145)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 20mm 17mm 20mm 17mm;
      @top-left {
        content: "EM PROCESSO / DIÁRIO DE BORDO";
        font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        font-size: 7.2pt;
        letter-spacing: 0.14em;
        color: #6B6B6B;
      }
      @top-right {
        content: "IPAM · 2026/2027";
        font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        font-size: 7.2pt;
        letter-spacing: 0.12em;
        color: #6B6B6B;
      }
      @bottom-left {
        content: "Paloma Alexandra Jones Manuel · 2251145";
        font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        font-size: 7.2pt;
        color: #6B6B6B;
      }
      @bottom-center {
        content: counter(page);
        font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        font-size: 8.2pt;
        color: #222222;
      }
      @bottom-right {
        content: "Turma D02";
        font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        font-size: 7.2pt;
        color: #6B6B6B;
      }
    }

    @page :first {
      margin: 0;
      @top-left { content: none; }
      @top-right { content: none; }
      @bottom-left { content: none; }
      @bottom-center { content: none; }
      @bottom-right { content: none; }
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #151515;
      font-family: "Helvetica Neue", Helvetica, "Liberation Sans", Arial, sans-serif;
      font-size: 9.7pt;
      line-height: 1.58;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    ${
      isHtmlEdition
        ? `
    body {
      background: #F4F3F0;
      padding: 28px 16px 64px;
    }
    .doc-shell {
      max-width: 860px;
      margin: 0 auto;
      background: #FFFFFF;
      box-shadow: 0 10px 42px rgba(0, 0, 0, 0.08);
      border: 1px solid #E5E3DE;
    }
    .html-edition-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 24px;
      background: #141414;
      color: #F2F2F2;
      font-size: 8.5pt;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .html-bar-actions {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .motion-toggle-btn {
      background: transparent;
      color: #F2F2F2;
      border: 1px solid rgba(255, 255, 255, 0.35);
      padding: 4px 10px;
      font-size: 8pt;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .motion-toggle-btn[aria-pressed="true"] {
      border-color: #D9C6A0;
      color: #D9C6A0;
    }
    .html-edition-bar a {
      color: #D9C6A0;
      text-decoration: none;
      border-bottom: 1px solid rgba(217, 198, 160, 0.45);
      padding-bottom: 1px;
    }
    .cover-page {
      min-height: 760px;
      padding: 64px 56px !important;
      border-bottom: 1px solid #262626;
    }
    .toc-page, .chapter {
      padding: 40px 56px;
      border-bottom: 1px solid #ECECEC;
    }
    `
        : `
    .doc-shell {
      width: 100%;
    }
    .cover-page {
      height: 297mm;
      padding: 26mm 22mm 24mm 22mm;
      page-break-after: always;
      break-after: page;
    }
    .toc-page {
      page-break-after: always;
      break-after: page;
    }
    .chapter {
      page-break-before: always;
      break-before: page;
    }
    `
    }

    /* ===== DARK MATTE EDITORIAL COVER PAGE (#29) ===== */
    .cover-page {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #0E0E0E;
      color: #F3F3F3;
    }

    .cover-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #2A2A2A;
      padding-bottom: 12px;
      font-size: 8.2pt;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #9A9A9A;
    }

    .cover-center {
      margin: auto 0;
      padding: 20px 0;
    }

    .film-swatches {
      display: grid;
      grid-template-columns: repeat(13, 1fr);
      gap: 4px;
      margin-bottom: 30px;
      max-width: 410px;
    }

    .film-swatches .swatch {
      display: block;
      height: 10px;
    }

    .cover-title {
      margin: 0;
      font-size: 40pt;
      font-weight: 800;
      letter-spacing: -0.02em;
      line-height: 1.02;
      color: #F7F7F7;
    }

    .cover-subtitle {
      margin: 14px 0 0;
      max-width: 38ch;
      font-size: 13.5pt;
      font-weight: 400;
      line-height: 1.48;
      color: #C9C9C9;
    }

    .cover-edition-note {
      margin-top: 22px;
      font-size: 8.2pt;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #8E8E8E;
    }

    .cover-meta {
      border-top: 1px solid #303030;
      padding-top: 18px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      font-size: 9pt;
      line-height: 1.65;
      color: #B8B8B8;
    }

    .cover-meta strong {
      display: block;
      font-size: 10.5pt;
      color: #F5F5F5;
      margin-bottom: 2px;
    }

    .cover-meta-right {
      text-align: right;
    }

    /* ===== TABLE OF CONTENTS ===== */
    .toc-header {
      border-bottom: 1px solid #D8D8D8;
      padding-bottom: 11px;
      margin-bottom: 18px;
    }

    .toc-header .eyebrow {
      font-size: 7.8pt;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #6E6E6E;
      margin: 0 0 6px;
    }

    .toc-header h1 {
      margin: 0;
      font-size: 20pt;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: #111111;
    }

    .toc-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0;
    }

    .toc-table td {
      padding: 7px 4px;
      border-bottom: 1px solid #ECECEC;
      vertical-align: middle;
      font-size: 9.6pt;
    }

    .toc-swatch-cell {
      width: 18px;
      padding-left: 0 !important;
    }

    .toc-swatch {
      width: 9px;
      height: 9px;
      display: inline-block;
      vertical-align: middle;
    }

    .toc-id {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.6pt;
      font-weight: 600;
      color: #555555;
      width: 28px;
    }

    .toc-title {
      font-weight: 500;
      color: #161616;
    }

    .toc-link {
      color: inherit;
      text-decoration: none;
    }

    .toc-link:hover {
      text-decoration: underline;
    }

    .toc-pnum {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.8pt;
      color: #333333;
      width: 34px;
      text-align: right;
      padding-right: 0 !important;
    }

    .toc-note {
      margin-top: 20px;
      padding: 12px 15px;
      border-left: 2.5px solid #8099B2;
      background: #F8F8F7;
      font-size: 8.4pt;
      line-height: 1.56;
      color: #444444;
    }

    /* ===== CHAPTER HEADERS & TYPOGRAPHY ===== */
    .chapter-header {
      border-bottom: 1.5px solid var(--accent, #8099B2);
      padding-bottom: 9px;
      margin-bottom: 15px;
    }

    .chapter-eyebrow {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 7.5pt;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #666666;
      margin-bottom: 5px;
    }

    .chapter-swatch {
      width: 9px;
      height: 9px;
      display: inline-block;
    }

    .chapter-header h2 {
      margin: 0;
      font-size: 17pt;
      font-weight: 700;
      letter-spacing: -0.015em;
      line-height: 1.18;
      color: #0E0E0E;
    }

    .doc-section {
      margin-bottom: 10px;
    }

    h3 {
      margin: 12px 0 5px;
      font-size: 11.4pt;
      font-weight: 700;
      color: #161616;
      page-break-after: avoid;
      break-after: avoid;
    }

    h4.sub-label {
      margin: 9px 0 3.5px;
      font-size: 8.1pt;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      page-break-after: avoid;
      break-after: avoid;
    }

    p {
      margin: 0 0 6px;
      text-align: left;
      color: #1C1C1C;
      orphans: 3;
      widows: 3;
    }

    p.bullet {
      padding-left: 11px;
      margin-bottom: 4px;
    }

    p.interview-q {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin: 0 0 3px;
      padding: 2.5px 7px;
      background: #FAF9F7;
      border-left: 2px solid #DCDCD7;
      font-size: 9pt;
      line-height: 1.38;
      color: #1A1A1A;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    p.interview-q .q-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.1pt;
      font-weight: 700;
      flex-shrink: 0;
    }

    .meta-id-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px 14px;
      padding: 8px 11px;
      border: 1px solid #E2E1DD;
      border-left: 2.5px solid var(--accent, #BC8275);
      background: #FAF9F7;
      font-size: 8.7pt;
      line-height: 1.45;
      color: #1F1F1F;
    }

    .chapter-compact {
      font-size: 9.15pt;
      line-height: 1.46;
    }

    .chapter-compact .doc-section {
      margin-bottom: 7px;
    }

    .chapter-compact h3 {
      margin: 9px 0 4px;
      font-size: 10.8pt;
    }

    .chapter-compact p {
      margin-bottom: 4.5px;
    }

    .chapter-compact .acad-quote {
      margin: 6px 0;
      padding: 5px 11px;
    }

    .chapter-compact .eq-grid {
      margin: 5px 0 6px;
    }

    .chapter-compact .eq-box {
      padding: 6px 9px;
    }

    .keep-together {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .method-note {
      font-size: 8.3pt;
      font-style: italic;
      color: #525252;
      margin: 4px 0 8px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .acad-quote {
      margin: 10px 0;
      padding: 7px 13px;
      border-left: 2.5px solid #888888;
      background: #FAFAFA;
      font-style: italic;
      color: #242424;
      break-inside: avoid;
    }

    .ref-hanging {
      padding-left: 20px;
      text-indent: -20px;
      font-size: 8.8pt;
      line-height: 1.5;
      margin-bottom: 6px;
      word-break: break-word;
    }

    .ref-note {
      font-size: 8pt;
      color: #5B5B5B;
    }

    /* ===== TABLES (REPEATING HEADERS ACROSS PAGE BREAKS) ===== */
    .acad-table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0 13px;
      font-size: 8.5pt;
      line-height: 1.44;
    }

    .acad-table thead {
      display: table-header-group;
    }

    .acad-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .acad-table thead th {
      text-align: left;
      padding: 6px 8px;
      background: #F4F4F2;
      border-top: 1.5px solid var(--accent, #222222);
      border-bottom: 1px solid #C8C8C8;
      font-weight: 700;
      color: #111111;
    }

    .acad-table tbody td {
      padding: 5.5px 8px;
      border-bottom: 1px solid #E5E5E5;
      vertical-align: top;
      color: #1F1F1F;
    }

    .acad-table .num-col {
      text-align: right;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    .acad-table tbody tr.row-emphasis td {
      font-weight: 700;
      background: #F8F8F6;
      border-top: 1px solid #C8C8C8;
    }

    .two-col-tables {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      align-items: start;
      margin: 8px 0;
    }

    /* ===== DESIGN THINKING EDITORIAL DIAGRAM (CHAPTER 03) ===== */
    .dt-diagram {
      margin: 12px 0 14px;
      padding: 11px 12px;
      border: 1px solid #DCDCD7;
      background: #FAF9F7;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .dt-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 9px;
      border-bottom: 1px solid #E6E5E0;
      padding-bottom: 6px;
    }

    .dt-kicker {
      font-size: 7.4pt;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    .dt-legend {
      font-size: 7pt;
      color: #5B5B5B;
    }

    .dot-done, .dot-next {
      display: inline-block;
      width: 7px;
      height: 7px;
      vertical-align: middle;
      margin-right: 3px;
    }

    .dot-done { background: #8D9F83; }
    .dot-next { background: #A48CB2; }

    .dt-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 7px;
    }

    .dt-card {
      border: 1px solid #E4E3DF;
      border-top: 2.5px solid #8099B2;
      background: #FFFFFF;
      padding: 7px 7px 6px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .dt-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.5pt;
      font-weight: 700;
    }

    .dt-title {
      font-size: 7.6pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #141414;
      margin: 2px 0 4px;
    }

    .dt-desc {
      font-size: 7.4pt;
      line-height: 1.42;
      margin: 0 0 5px;
      color: #2B2B2B;
    }

    .dt-app {
      font-size: 7pt;
      line-height: 1.38;
      margin: 0 0 5px;
      padding-top: 4px;
      border-top: 1px solid #EFEFED;
      color: #555555;
    }

    .dt-status {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 6.4pt;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      font-weight: 600;
    }

    .dt-status.realizado { color: #566E4C; }
    .dt-status.proposto { color: #755887; }

    .dt-loop-box {
      margin-top: 8px;
      padding: 7px 9px 6px;
      border: 1px solid #E4E3DF;
      background: #FFFFFF;
    }

    .dt-loop-text {
      margin: 3px 0 0;
      font-size: 7.8pt;
      line-height: 1.45;
      color: #363636;
    }

    /* ===== BUSINESS MODEL & LEAN CANVAS 9-BLOCK GRID (CHAPTER 08) ===== */
    .canvas-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px;
      margin: 8px 0 12px;
    }

    .canvas-cell {
      border: 1px solid #DFDFDB;
      border-top: 2px solid var(--accent, #C39CA7);
      background: #FCFCFB;
      padding: 7px 8px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .canvas-label {
      font-size: 7.2pt;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 4px;
    }

    .canvas-cell p {
      margin: 0;
      font-size: 8pt;
      line-height: 1.42;
      color: #222222;
    }

    /* ===== EQUATION BOXES & CURVEBALL EVOLUTION (CHAPTERS 09 & 11) ===== */
    .eq-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin: 9px 0 11px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .eq-box {
      border: 1px solid #E0DFDB;
      border-top: 2px solid #9DA782;
      background: #FAF9F7;
      padding: 8px 10px;
    }

    .eq-label {
      font-size: 7pt;
      font-weight: 700;
      letter-spacing: 0.11em;
      text-transform: uppercase;
      margin-bottom: 4px;
    }

    .eq-formula {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.6pt;
      font-weight: 600;
      color: #141414;
      margin: 0 0 4px;
    }

    .eq-note {
      font-size: 7.6pt;
      line-height: 1.42;
      color: #4E4E4E;
      margin: 0;
    }

    .evo-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 7px;
      margin: 9px 0 10px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .evo-step {
      border: 1px solid #E2E1DD;
      border-top: 2px solid var(--accent, #BE8D7D);
      background: #FAF9F7;
      padding: 7px 7px 6px;
    }

    .evo-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8pt;
      font-weight: 700;
    }

    .evo-stage {
      font-size: 8pt;
      font-weight: 700;
      color: #141414;
      margin: 2px 0 4px;
    }

    .evo-step p {
      margin: 0;
      font-size: 7.3pt;
      line-height: 1.4;
      color: #303030;
    }

    /* ===== ANALYTICAL VISUAL BOARDS (COMPLEMENTARY _DOCUMENTO PNGs) ===== */
    .board-fig {
      margin: 11px auto 13px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .board-frame {
      border: 1px solid #DCDCD8;
      border-top: 2px solid var(--accent, #8099B2);
      background: #FAF9F7;
      padding: 4px;
      line-height: 0;
      text-align: center;
    }

    .board-frame img {
      display: block;
      width: 100%;
      max-height: 82mm;
      height: auto;
      object-fit: contain;
      margin: 0 auto;
    }

    /* ===== PHOTOGRAPHS (BALANCED, ZERO SPARSE PAGES, ORIGINAL ASPECT RATIOS) ===== */
    .photo-fig {
      margin: 10px auto 12px;
      text-align: center;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .fig-frame {
      display: inline-block;
      border: 1px solid #DCDCDC;
      background: #FFFFFF;
      padding: 3px;
      line-height: 0;
    }

    .photo-fig img {
      display: block;
      max-width: 100%;
      height: auto;
      object-fit: contain;
    }

    .fig-compact img {
      max-height: 44mm;
      max-width: 96mm;
    }

    .fig-medium img {
      max-height: 66mm;
      max-width: 112mm;
    }

    .fig-wide img {
      max-height: 70mm;
      max-width: 156mm;
    }

    .fig-pair {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      align-items: end;
      margin: 10px 0 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .fig-pair .fig-cell {
      margin: 0;
      text-align: center;
    }

    .fig-pair .fig-cell img {
      max-height: 54mm;
      max-width: 100%;
    }

    figcaption {
      margin-top: 5px;
      font-size: 7.9pt;
      line-height: 1.44;
      color: #4A4A4A;
      text-align: left;
    }

    .fig-num {
      font-weight: 700;
      color: #1A1A1A;
    }

    /* ===== PROPORTIONAL AUDIOVISUAL EVIDENCE PLATES ===== */
    .sequence-kicker {
      margin: 11px 0 5px;
      font-size: 7.4pt;
      font-weight: 700;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      text-align: center;
      page-break-after: avoid;
      break-after: avoid;
    }

    .gif-plate {
      margin: 10px auto 13px;
      padding: 9px 11px 8px;
      border: 1px solid #E2E1DD;
      border-top: 2px solid var(--accent, #8099B2);
      background: #FAF9F7;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .gif-plate.standard { max-width: 128mm; }
    .gif-plate.featured { max-width: 146mm; }
    .gif-plate.wide { max-width: 156mm; }
    .gif-plate.compact {
      margin: 0;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      align-items: stretch;
    }

    .gif-header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 7px;
      font-size: 7pt;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #454545;
    }

    .gif-dot {
      width: 6.5px;
      height: 6.5px;
      border-radius: 50%;
      background: var(--accent, #8099B2);
      display: inline-block;
      flex-shrink: 0;
    }

    .gif-stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }

    .gif-main-frame {
      display: inline-block;
      margin: 0 auto;
      border: 1px solid #D5D5D2;
      background: #121212;
      padding: 2px;
      line-height: 0;
      text-align: center;
    }

    .gif-plate.gif-portrait .gif-main-frame img,
    .gif-plate.gif-landscape .gif-main-frame img {
      display: block;
      max-height: 44mm;
      max-width: 100%;
      width: auto;
      height: auto;
      margin: 0 auto;
    }

    .gif-plate.compact .gif-main-frame { align-self: center; }
    .gif-plate.compact .gif-main-frame img { max-height: 44mm; }

    .gif-stage-side {
      display: grid;
      grid-template-columns: 0.96fr 1.04fr;
      gap: 6px;
      align-items: stretch;
      width: 100%;
    }

    .gif-plate.compact .gif-stage-side .gif-main-frame {
      margin: 0;
      width: 100%;
      height: 52mm;
      display: block;
      background: #141414;
      padding: 0;
      border: 1px solid #D5D5D2;
      overflow: hidden;
    }

    .gif-plate.compact .gif-stage-side .gif-main-frame img {
      width: 100%;
      height: 100%;
      max-height: none;
      max-width: none;
      object-fit: cover;
      object-position: center 22%;
      display: block;
    }

    .gif-strip-vert {
      display: grid;
      grid-template-rows: repeat(3, 1fr);
      gap: 4px;
      height: 52mm;
    }

    .gif-strip-vert .strip-cell {
      height: 100%;
    }

    .gif-strip-vert .strip-cell img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 25%;
      display: block;
    }

    .media-duo .gif-plate.compact .gif-stage-side .gif-main-frame,
    .media-duo .gif-strip-vert {
      height: 46mm;
    }

    .gif-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 5px;
      width: 100%;
      margin-top: 6px;
    }

    .strip-cell {
      position: relative;
      border: 1px solid #DFDFDC;
      background: #141414;
      overflow: hidden;
      line-height: 0;
      text-align: center;
    }

    .gif-portrait .strip-cell img,
    .gif-landscape .strip-cell img {
      width: 100%;
      height: 15mm;
      object-fit: cover;
      object-position: center 25%;
      display: block;
    }

    .gif-strip-vert .strip-cell img {
      height: 100%;
    }

    .strip-idx {
      position: absolute;
      right: 3px;
      bottom: 3px;
      padding: 1px 4px;
      background: rgba(15, 15, 15, 0.78);
      color: #F5F5F5;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 6.2pt;
      line-height: 1.2;
      letter-spacing: 0.08em;
    }

    .gif-compat-note {
      display: block;
      margin-top: 2px;
      font-size: 7.2pt;
      color: #666666;
    }

    .gif-pair, .media-duo {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      align-items: stretch;
      margin: 10px 0 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .media-duo .fig-cell {
      margin: 0;
      text-align: center;
    }

    .media-duo .fig-cell img {
      max-height: 52mm;
      max-width: 100%;
    }

    /* ===== CREDITS & COLOPHON ===== */
    .credits-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
      margin-top: 10px;
    }

    .credit-box {
      padding: 9px 12px;
      border: 1px solid #E3E3E0;
      background: #FAFAFA;
      break-inside: avoid;
    }

    .credit-box p {
      margin: 0;
      font-size: 8.7pt;
    }

    .acad-colophon {
      margin-top: 20px;
      padding-top: 12px;
      border-top: 1.5px solid #1C1C1C;
      display: flex;
      flex-direction: column;
      gap: 5px;
      break-inside: avoid;
    }

    .colophon-brand {
      font-size: 12.5pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #0E0E0E;
    }

    .colophon-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 8pt;
      color: #555555;
    }
  </style>
</head>
<body>
  <div class="doc-shell">
    ${
      isHtmlEdition
        ? `
    <div class="html-edition-bar">
      <span>EM PROCESSO. · EDIÇÃO DIGITAL DE REFERÊNCIA</span>
      <span class="html-bar-actions">
        <button type="button" id="toggle-motion-btn" class="motion-toggle-btn" aria-pressed="false">Pausar animações</button>
        <a href="../../public/documents/2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.pdf" download="2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.pdf">PDF Académico</a>
      </span>
    </div>`
        : ''
    }

    <!-- CAPA EDITORIAL ESCURA MATTE -->
    <section class="cover-page">
      <div class="cover-top">
        <span>IPAM / 2026–2027</span>
        <span>LABORATÓRIO DE INTERNACIONALIZAÇÃO</span>
      </div>

      <div class="cover-center">
        <div class="film-swatches" aria-hidden="true">${filmStripSwatches}</div>
        <h1 class="cover-title">EM PROCESSO.</h1>
        <p class="cover-subtitle">Diário de bordo de uma aprendizagem em internacionalização.</p>
        <p class="cover-edition-note">Documento académico integral · 13 capítulos · seleção representativa de 18 fotografias (de 28 no website) · 4 quadros visuais · evidências audiovisuais</p>
      </div>

      <div class="cover-meta">
        <div>
          <strong>Paloma Alexandra Jones Manuel</strong>
          N.º de estudante: 2251145 · Turma D02<br />
          CTeSP de Gestão de Negócios Internacionais
        </div>
        <div class="cover-meta-right">
          <strong>IPAM — Instituto Português de Administração de Marketing</strong>
          Docente: Mafalda Silva<br />
          Ano letivo 2026/2027 · Dezembro de 2026
        </div>
      </div>
    </section>

    <!-- ÍNDICE -->
    <section class="toc-page">
      <div class="toc-header">
        <p class="eyebrow">ESTRUTURA INTEGRAL · 13 CAPÍTULOS · ÍNDICE CLICÁVEL</p>
        <h1>Índice</h1>
      </div>
      <table class="toc-table">
        <tbody>
          ${tocItems}
        </tbody>
      </table>
      <div class="toc-note">
        <strong>Nota editorial e metodológica:</strong> este documento PDF reúne o conteúdo académico integral do Diário de Bordo <em>EM PROCESSO.</em>, sincronizado com a versão digital interativa do website. Enquanto o website apresenta a totalidade das <strong>28 fotografias autorizadas</strong> e os <strong>8 vídeos originais</strong> em reprodução contínua, esta edição PDF integra uma <strong>seleção editorial representativa de 18 fotografias</strong> (sem duplicações visuais), 4 quadros visuais analíticos de elevada legibilidade (protótipo AlibiJá, equivalência competitiva, cenários financeiros e plano operacional de 14 dias) e placas proporcionais dos registos audiovisuais (fotograma principal e tira sequencial de três fotogramas). Exclusivamente as fotografias e o registo em vídeo de infância (Capítulos 01 e 02) retratam a autora; os restantes registos documentam colegas, a docente e o contexto letivo.
      </div>
    </section>

    <!-- CAPÍTULOS 01 A 13 -->
    ${chaptersHtml}
  </div>
  ${
    isHtmlEdition
      ? `
  <script>
    (function () {
      var btn = document.getElementById('toggle-motion-btn');
      if (!btn) return;
      var imgs = Array.prototype.slice.call(document.querySelectorAll('img.animatable-gif'));
      var paused = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function apply() {
        imgs.forEach(function (img) {
          var target = paused ? img.getAttribute('data-static-src') : img.getAttribute('data-gif-src');
          if (target && img.getAttribute('src') !== target) img.setAttribute('src', target);
        });
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        btn.textContent = paused ? 'Retomar animações' : 'Pausar animações';
      }
      apply();
      btn.addEventListener('click', function () {
        paused = !paused;
        apply();
      });
    })();
  </script>`
      : ''
  }
</body>
</html>`;
}

// CLI execution: npx --yes tsx scripts/build-academic-document.mjs <mode: pdf|html> <outPath> [pageMapJson] [imgOverridesJson]
if (process.argv[1] && process.argv[1].endsWith('build-academic-document.mjs')) {
  const mode = process.argv[2] || 'pdf';
  const outPath = process.argv[3];
  const pageMapArg = process.argv[4];
  const imgOverridesArg = process.argv[5];
  const pageMap = pageMapArg ? JSON.parse(pageMapArg) : {};
  const imgOverrides = imgOverridesArg ? JSON.parse(imgOverridesArg) : {};
  const html = buildDocumentHtml({ mode, pageMap, imgOverrides });
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Wrote ${mode} HTML (${html.length} chars) -> ${outPath}`);
}
