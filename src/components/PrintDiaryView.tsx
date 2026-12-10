import { CHAPTERS, DIARY_META } from '../data/diaryData';
import {
  ANNUAL_FIXED_COSTS_BREAKDOWN,
  BASE_SCENARIO_TABLE_ROWS,
  COMPETITIVE_EQUIVALENCE_CONTENT,
  CURVEBALL_REASONING_EVOLUTION,
  EXTRA_EXTERNAL_REFERENCES,
  FINANCIAL_SCENARIOS_CONTENT,
  FINANCIAL_SCENARIOS_TABLE_ROWS,
  INITIAL_INVESTMENT_BREAKDOWN,
  INTERNATIONALISATION_ACADEMIC_RATIONALE,
  formatEuroPt,
} from '../data/financialModel';

/**
 * Clean, semantic printable view of the entire 13-chapter academic logbook.
 * Hidden on screen (`hidden print:block`) and revealed cleanly under `@media print`
 * with zero animations, preserving every paragraph, table, formula, Spain viability
 * simulation, cost breakdowns, and APA 7 + statistical references.
 */
export function PrintDiaryView() {
  return (
    <article
      aria-label="Versão de impressão do Diário de Bordo EM PROCESSO"
      className="hidden bg-white text-black print:block"
    >
      {/* Print Cover / Academic Identification */}
      <header className="border-b-2 border-black pb-8">
        <p className="font-mono-tech text-[10pt] tracking-[0.16em] uppercase">
          {DIARY_META.institution} · {DIARY_META.course}
        </p>
        <h1 className="font-brand mt-3 text-[28pt] leading-tight font-bold uppercase">
          {DIARY_META.title}
        </h1>
        <p className="font-editorial mt-2 text-[13pt]">{DIARY_META.subtitle}</p>

        <dl className="font-mono-tech mt-6 grid grid-cols-2 gap-x-8 gap-y-2 text-[9pt] uppercase">
          <div>
            <dt className="text-neutral-600">Autora</dt>
            <dd className="font-medium">{DIARY_META.author}</dd>
          </div>
          <div>
            <dt className="text-neutral-600">Número de estudante / Turma</dt>
            <dd className="font-medium">
              {DIARY_META.studentNumber} · Turma {DIARY_META.className}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-600">Unidade curricular</dt>
            <dd className="font-medium">{DIARY_META.curricularUnit}</dd>
          </div>
          <div>
            <dt className="text-neutral-600">Docente / Ano letivo</dt>
            <dd className="font-medium">
              {DIARY_META.teacher} · {DIARY_META.academicYear}
            </dd>
          </div>
        </dl>
      </header>

      {/* All 13 Chapters sequentially */}
      <div className="mt-8 space-y-10">
        {CHAPTERS.map((chapter) => (
          <section
            key={chapter.id}
            className="break-before-page border-b border-neutral-300 pb-8 last:border-b-0"
          >
            <p className="font-mono-tech text-[9pt] tracking-[0.14em] text-neutral-600 uppercase">
              Capítulo {chapter.id} · {chapter.kicker}
            </p>
            <h2 className="font-brand mt-1 text-[18pt] leading-snug font-bold">
              {chapter.title}
            </h2>

            <div className="mt-5 space-y-6">
              {chapter.sections.map((section, sIdx) => (
                <div key={`${chapter.id}-print-s-${sIdx}`} className="space-y-2.5">
                  {section.blocks.map((block, bIdx) => {
                    if (block.type === 'heading' && block.text) {
                      return (
                        <h3
                          key={`h-${bIdx}`}
                          className="font-brand mt-4 text-[12pt] font-bold text-black"
                        >
                          {block.text}
                        </h3>
                      );
                    }
                    if (block.type === 'table' && block.rows && block.rows.length > 0) {
                      // Replace Chapter 09 placeholder table with completed Spain viability simulation
                      const rowsToRender =
                        chapter.id === '09' ? BASE_SCENARIO_TABLE_ROWS : block.rows;
                      const [header, ...body] = rowsToRender;
                      return (
                        <div key={`t-${bIdx}`} className="space-y-4">
                          {chapter.id === '09' && (
                            <p className="font-brand text-[11pt] font-bold">
                              Simulação de viabilidade económica — cenário base de internacionalização
                            </p>
                          )}
                          <table className="my-3 w-full border-collapse border border-neutral-400 text-left text-[9pt]">
                            <thead>
                              <tr className="bg-neutral-100">
                                {header.map((cell, ci) => (
                                  <th
                                    key={ci}
                                    className="border border-neutral-400 px-2.5 py-1.5 font-semibold"
                                  >
                                    {cell}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {body.map((row, ri) => (
                                <tr key={ri}>
                                  {row.map((cell, ci) => (
                                    <td
                                      key={ci}
                                      className="border border-neutral-400 px-2.5 py-1.5 align-top whitespace-pre-line"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>

                          {chapter.id === '09' && (
                            <div className="space-y-3 pt-2">
                              <p className="font-brand text-[10.5pt] font-bold">
                                Decomposição ilustrativa dos custos (simulação académica)
                              </p>
                              <p className="font-editorial text-[9.5pt]">
                                Investimento inicial (12 000 €):{' '}
                                {INITIAL_INVESTMENT_BREAKDOWN.map(
                                  (r) => `${r.label} (${formatEuroPt(r.amount)})`,
                                ).join('; ')}
                                .
                              </p>
                              <p className="font-editorial text-[9.5pt]">
                                Custos fixos anuais (24 000 €):{' '}
                                {ANNUAL_FIXED_COSTS_BREAKDOWN.map(
                                  (r) => `${r.label} (${formatEuroPt(r.amount)})`,
                                ).join('; ')}
                                .
                              </p>
                              <p className="font-editorial text-[9.5pt]">
                                Custos variáveis anuais (3 654 €): 1 827 utilizadores estimados × 2 € / utilizador ativo.
                              </p>
                              <div className="space-y-2 pt-2">
                                <p className="font-brand text-[10.5pt] font-bold">
                                  Fundamentação académica da simulação (Espanha)
                                </p>
                                {INTERNATIONALISATION_ACADEMIC_RATIONALE.map((p, pi) => (
                                  <p
                                    key={pi}
                                    className="font-editorial text-[9.5pt] leading-[1.55] text-neutral-900"
                                  >
                                    {p}
                                  </p>
                                ))}
                              </div>

                              <div className="space-y-2 pt-2">
                                <p className="font-brand text-[10.5pt] font-bold">
                                  {COMPETITIVE_EQUIVALENCE_CONTENT.title}
                                </p>
                                {COMPETITIVE_EQUIVALENCE_CONTENT.introParagraphs.map((p, pi) => (
                                  <p key={pi} className="font-editorial text-[9.5pt] leading-[1.55]">
                                    {p}
                                  </p>
                                ))}
                                <p className="font-mono-tech text-[9pt]">
                                  Taxa de penetração: {COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.equation}
                                </p>
                                <p className="font-mono-tech text-[9pt]">
                                  Quota didática hipotética: {COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.competitorEquation} | {COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.alibiJaEquation}
                                </p>
                                <p className="font-editorial text-[9.5pt] leading-[1.55]">
                                  {COMPETITIVE_EQUIVALENCE_CONTENT.conclusion}
                                </p>
                                <p className="font-editorial text-[9.5pt] leading-[1.55]">
                                  {COMPETITIVE_EQUIVALENCE_CONTENT.b2cVsB2bClarification}
                                </p>
                              </div>

                              <div className="space-y-2 pt-2">
                                <p className="font-brand text-[10.5pt] font-bold">
                                  {FINANCIAL_SCENARIOS_CONTENT.title}
                                </p>
                                <table className="my-2 w-full border-collapse border border-neutral-400 text-left text-[9pt]">
                                  <thead>
                                    <tr className="bg-neutral-100">
                                      {FINANCIAL_SCENARIOS_TABLE_ROWS[0].map((cell, ci) => (
                                        <th key={ci} className="border border-neutral-400 px-2.5 py-1.5 font-semibold">
                                          {cell}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {FINANCIAL_SCENARIOS_TABLE_ROWS.slice(1).map((row, ri) => (
                                      <tr key={ri}>
                                        {row.map((cell, ci) => (
                                          <td key={ci} className="border border-neutral-400 px-2.5 py-1.5">
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                                {FINANCIAL_SCENARIOS_CONTENT.reflectionParagraphs.map((p, pi) => (
                                  <p key={pi} className="font-editorial text-[9.5pt] leading-[1.55]">
                                    {p}
                                  </p>
                                ))}
                                <p className="font-mono-tech text-[8.5pt]">
                                  Equilíbrio operacional: {FINANCIAL_SCENARIOS_CONTENT.breakEvenEquation} · Cobertura no 1.º ano: {FINANCIAL_SCENARIOS_CONTENT.fullCoverageEquation}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }
                    if (block.text) {
                      return (
                        <p
                          key={`p-${bIdx}`}
                          className="font-editorial text-[10pt] leading-[1.6] whitespace-pre-line text-neutral-900"
                        >
                          {block.text}
                        </p>
                      );
                    }
                    return null;
                  })}
                </div>
              ))}

              {chapter.id === '11' && (
                <div className="mt-4 border-t border-neutral-300 pt-3">
                  <p className="font-brand text-[10.5pt] font-bold">
                    {CURVEBALL_REASONING_EVOLUTION.title}
                  </p>
                  <p className="font-editorial mt-1 text-[9.5pt]">
                    {CURVEBALL_REASONING_EVOLUTION.intro}
                  </p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-[9pt] text-neutral-900">
                    {CURVEBALL_REASONING_EVOLUTION.steps.map((s) => (
                      <li key={s.num}>
                        <strong>{s.stage}:</strong> {s.detail}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {chapter.id === '13' && (
                <div className="mt-4 border-t border-neutral-300 pt-3">
                  <p className="font-brand text-[10.5pt] font-bold">
                    Fontes estatísticas e de mercado (Simulação Capítulo 09)
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[9pt] text-neutral-900">
                    {EXTRA_EXTERNAL_REFERENCES.map((ref) => (
                      <li key={ref.url}>
                        {ref.citation} ({ref.url})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {chapter.curatedMedia.length > 0 && (
                <div className="mt-4 border-t border-neutral-200 pt-3">
                  <p className="font-mono-tech text-[8pt] tracking-[0.12em] text-neutral-600 uppercase">
                    Registos visuais integrados no capítulo {chapter.id}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[9pt] text-neutral-800">
                    {chapter.curatedMedia.map((m) => (
                      <li key={m.sourcePath}>
                        [{m.type === 'video' ? 'Vídeo' : 'Fotografia'}] {m.caption}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
