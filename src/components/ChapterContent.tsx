import { ArrowUpRight } from 'lucide-react';
import {
  CHAPTERS,
  DiaryChapter,
  DiarySection,
  getMediaSequence,
} from '../data/diaryData';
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
} from '../data/financialModel';
import {
  GenericSectionRenderer,
  SemanticTable,
  pairLabelAndBodyBlocks,
  renderTextLines,
} from './ChapterBlockRenderer';
import { EditorialPhotoSequence, EditorialVideo } from './MediaElements';
import {
  CompositionCinemaVideo,
  CompositionDiptych,
  CompositionHeroPhoto,
  CompositionHierarchical,
  CompositionPhotoAndVideo,
  CompositionTextAndImage,
} from './EditorialCompositions';
import { FinancialSimulator } from './FinancialSimulator';
import { AcademicFooter } from './AcademicFooter';
import { MUSIC_ENVIRONMENTS } from '../audio/soundEngine';

interface ChapterContentProps {
  chapter: DiaryChapter;
  onJumpToChapter: (chapterIndex: number) => void;
  onScrollTop?: () => void;
}

function SectionHeading({
  title,
  accentColor,
  eyebrow,
}: {
  title: string;
  accentColor: string;
  eyebrow?: string;
}) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p
          className="font-mono-tech mb-2.5 text-[10.5px] font-medium tracking-[0.18em] uppercase"
          style={{ color: accentColor }}
        >
          {eyebrow}
        </p>
      )}
      <h2 className="font-brand text-[26px] leading-[1.14] font-bold tracking-[-0.015em] text-[#F5F5F5] [text-wrap:balance] md:text-[34px]">
        {title}
      </h2>
    </div>
  );
}

function PullQuote({ text }: { text: string; accentColor?: string }) {
  return (
    <blockquote className="my-10 border-y border-[#262626] py-7 font-editorial text-[20px] leading-[1.56] tracking-[0.004em] text-[#F4F4F4] md:text-[24px]">
      {text}
    </blockquote>
  );
}

/**
 * Stable, non-floating editorial figure reserved exclusively for analytical graphics,
 * financial charts, timelines, and prototype visual evidence boards requiring high legibility.
 */
function AnalyticalBoardFigure({
  src,
  alt,
  editorialTag,
  caption,
  accentColor,
  testId,
}: {
  src: string;
  alt: string;
  editorialTag: string;
  caption: string;
  accentColor: string;
  testId?: string;
}) {
  return (
    <figure
      data-testid={testId}
      className="border border-[#242424] bg-[#0D0D0D] p-4 sm:p-6"
    >
      <div className="overflow-hidden border border-[#1E1E1E] bg-[#0F0F0F]">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="block h-auto w-full object-contain"
        />
      </div>
      <figcaption className="mt-4 space-y-1.5 border-t border-[#1E1E1E] pt-3.5">
        <p
          className="font-mono-tech text-[9.5px] font-medium tracking-[0.18em] uppercase"
          style={{ color: accentColor }}
        >
          {editorialTag}
        </p>
        <p className="font-editorial text-[13.5px] leading-[1.68] text-[#C6C6C6]">
          {caption}
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * Helper to pull block text safely by index without ever dropping content.
 */
function textOf(section: DiarySection | undefined, idx: number): string {
  return section?.blocks[idx]?.text ?? '';
}

/* ==========================================================================
   CHAPTER 01 — Apresentação
   Opening typographic dossier + childhood portrait + interactive 13-chapter index
   ========================================================================== */
function Chapter01Layout({ chapter, onJumpToChapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secCover, secIntro, secId, secIndex] = chapter.sections;
  // Curated childhood photograph sequence of the author (P3140490 + P3140489)
  const childhoodSequence = getMediaSequence(chapter, 'ch01-childhood-school');

  const idLines = textOf(secId, 1)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="space-y-24">
      {/* Composição D — Texto e Sequência do Arquivo Pessoal equilibrados na grelha de 12 colunas */}
      <section className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="space-y-8 lg:col-span-6">
          <div className="space-y-3 border-b border-[#222222] pb-8">
            <p
              className="font-mono-tech text-[11px] font-medium tracking-[0.2em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secCover, 0)}
            </p>
            <p className="font-editorial text-[22px] leading-[1.48] text-[#F2F2F2] md:text-[26px]">
              {textOf(secCover, 1)}
            </p>
            <div className="font-mono-tech space-y-1 pt-2 text-[11.5px] leading-[1.7] tracking-[0.06em] text-[#9E9E9E]">
              <p className="text-[#E5E5E5]">{textOf(secCover, 2)}</p>
              <p>{textOf(secCover, 3)}</p>
              <p>{textOf(secCover, 4)}</p>
            </div>
          </div>

          <div className="max-w-[62ch] space-y-6">
            <SectionHeading title={textOf(secIntro, 0)} accentColor={accent} />
            {renderTextLines(textOf(secIntro, 1), accent, 'ch01-intro')}
            <PullQuote text={textOf(secIntro, 2)} />
            <p className="font-mono-tech text-[11px] tracking-[0.12em] text-[#8E8E8E] uppercase">
              {textOf(secIntro, 3)}
            </p>
          </div>
        </div>

        <div className="space-y-10 lg:col-span-6">
          {childhoodSequence.length > 0 && (
            <EditorialPhotoSequence
              items={childhoodSequence}
              accentColor={accent}
              glowRgb={glow}
              floatPhase={0}
              frameAspectRatio="4 / 3"
              intervalMs={6800}
            />
          )}

          {/* Academic Identification Dossier */}
          <div className="border border-[#222222] bg-[#0F0F0F]/85 p-8">
            <h2
              className="font-mono-tech mb-5 text-[10.5px] font-medium tracking-[0.2em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secId, 0)}
            </h2>
            <ul className="divide-y divide-[#1D1D1D]">
              {idLines.map((line, idx) => (
                <li
                  key={idx}
                  className="font-editorial py-3 text-[14.5px] leading-relaxed text-[#E2E2E2]"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Interactive 13-Chapter Index embedded directly in Chapter 01 */}
      <section className="border-t border-[#222222] pt-16">
        <div className="mb-10 max-w-[65ch]">
          <SectionHeading
            title={textOf(secIndex, 0)}
            accentColor={accent}
            eyebrow="ESTRUTURA INTEGRAL · 13 CAPÍTULOS"
          />
          {renderTextLines(textOf(secIndex, 1), accent, 'ch01-idx-desc')}
        </div>

        <nav aria-label="Índice dos treze capítulos" className="divide-y divide-[#1E1E1E] border-y border-[#1E1E1E]">
          {secIndex.blocks.slice(2).map((b, idx) => {
            const targetChapter = CHAPTERS[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onJumpToChapter(idx)}
                className="group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#131313] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#EBEBEB] sm:px-3"
              >
                <span className="flex items-center gap-4">
                  <span
                    className="h-2.5 w-2.5 shrink-0"
                    style={{ backgroundColor: targetChapter?.colors.interactive ?? accent }}
                    aria-hidden="true"
                  />
                  <span className="font-editorial text-[16px] text-[#E6E6E6] transition-colors group-hover:text-white">
                    {b.text}
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#666666] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EBEBEB]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 02 — Identidade e expectativas
   Personal narrative + childhood archive diptychs + transport portraits & street video
   ========================================================================== */
function Chapter02Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secIdentity, secExpectations, secDaily] = chapter.sections;

  // Author childhood archive — verified chronological evolution (zero invented dates or ages)
  const childhoodKindergartenLandscape = getMediaSequence(
    chapter,
    'ch02-childhood-kindergarten-landscape',
  ).sort((a, b) => a.originalFile.localeCompare(b.originalFile));
  const childhoodKindergartenPortrait = getMediaSequence(
    chapter,
    'ch02-childhood-kindergarten-portrait',
  );
  const childhoodHomeSequence = getMediaSequence(chapter, 'ch02-childhood-home');
  const childhoodPortraitSequence = getMediaSequence(chapter, 'ch02-childhood-portrait');
  const childhoodVideo = getMediaSequence(chapter, 'ch02-childhood-video')[0];

  // Academic routine: colleague photo sequence (16.22.36-2, -3, -4) + coherent 2-video colleague sequence
  // (outdoor night video 16.23.53.mp4 followed immediately by colleague running for the bus 04.58.10.mp4)
  const dailyColleagueSequence = getMediaSequence(chapter, 'ch02-daily-colleagues');
  const dailyVideos = getMediaSequence(chapter, 'ch02-daily-videos').sort((a, b) =>
    a.originalFile.localeCompare(b.originalFile),
  );

  const competencies = pairLabelAndBodyBlocks(
    secExpectations.blocks.slice(3),
    (t) => /^\d{2}\.\s/.test(t),
  );

  return (
    <div className="space-y-24">
      {/* Section 1: Author Identity prose + Chronological Childhood Archive (Etapas I, II e III) */}
      <section className="space-y-16">
        <div className="mx-auto max-w-[760px] space-y-6">
          <SectionHeading
            title={textOf(secIdentity, 0)}
            accentColor={accent}
            eyebrow="IDENTIDADE PESSOAL · AUTORA"
          />
          {renderTextLines(textOf(secIdentity, 1), accent, 'ch02-id')}
          <PullQuote text={textOf(secIdentity, 2)} />
          <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#8E8E8E] uppercase">
            {textOf(secIdentity, 3)}
          </p>
        </div>

        {/* Chronological Childhood Archive (adapts cleanly when supplemental childhood photos are present) */}
        {childhoodHomeSequence.length > 0 ? (
          <>
            {(childhoodKindergartenLandscape.length > 0 ||
              childhoodKindergartenPortrait.length > 0) && (
              <div className="space-y-6">
                <p
                  className="font-mono-tech text-center text-[10px] font-medium tracking-[0.2em] uppercase"
                  style={{ color: accent }}
                >
                  ARQUIVO PESSOAL DA AUTORA · EVOLUÇÃO NA INFÂNCIA
                </p>
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                  {childhoodKindergartenLandscape.length > 0 && (
                    <div className="lg:col-span-7">
                      <EditorialPhotoSequence
                        items={childhoodKindergartenLandscape}
                        accentColor={accent}
                        glowRgb={glow}
                        floatPhase={0}
                        frameAspectRatio="4 / 3"
                        intervalMs={6600}
                      />
                    </div>
                  )}
                  {childhoodKindergartenPortrait.length > 0 && (
                    <div className="lg:col-span-5">
                      <EditorialPhotoSequence
                        items={childhoodKindergartenPortrait}
                        accentColor={accent}
                        glowRgb={glow}
                        floatPhase={1}
                        frameAspectRatio="3 / 4"
                        intervalMs={7200}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {childhoodPortraitSequence.length > 0 && (
              <CompositionDiptych
                left={childhoodHomeSequence}
                right={childhoodPortraitSequence}
                accentColor={accent}
                glowRgb={glow}
                sharedAspectRatio="4 / 3"
              />
            )}

            {childhoodVideo && (
              <div
                data-testid="ch02-childhood-video"
                className="mx-auto w-full max-w-[740px]"
              >
                <EditorialVideo
                  item={childhoodVideo}
                  accentColor={accent}
                  glowRgb={glow}
                  floatPhase={2}
                  frameAspectRatio="4 / 3"
                  maxHeightClass=""
                  silentOnly
                />
              </div>
            )}
          </>
        ) : (
          childhoodKindergartenLandscape.length > 0 &&
          childhoodPortraitSequence.length > 0 && (
            <CompositionDiptych
              left={childhoodKindergartenLandscape}
              right={childhoodPortraitSequence}
              accentColor={accent}
              glowRgb={glow}
              sharedAspectRatio="4 / 3"
            />
          )
        )}
      </section>

      {/* Section 2: Expectations + 5 Competencies in 12-column balanced split */}
      <section className="border-t border-[#222222] pt-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="max-w-[62ch] space-y-6 lg:col-span-6">
            <SectionHeading title={textOf(secExpectations, 0)} accentColor={accent} />
            {renderTextLines(textOf(secExpectations, 1), accent, 'ch02-exp')}
          </div>

          <div className="border border-[#222222] bg-[#0F0F0F]/85 p-8 lg:col-span-6">
            <h3
              className="font-mono-tech mb-6 text-[10.5px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secExpectations, 2)}
            </h3>
            <div className="divide-y divide-[#1E1E1E]">
              {competencies.map((item, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <p className="font-brand text-[16px] font-bold text-[#F2F2F2]">
                    {item.label}
                  </p>
                  <p className="font-editorial mt-1.5 text-[14.5px] leading-relaxed text-[#B8B8B8]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Academic routine — Prose + Colleagues Sequence + Coherent Video Sequence */}
      <section className="space-y-16 border-t border-[#222222] pt-16">
        <div className="mx-auto max-w-[760px] space-y-6">
          <SectionHeading
            title={textOf(secDaily, 0)}
            accentColor={accent}
            eyebrow="QUOTIDIANO ACADÉMICO · COLEGAS E DESLOCAÇÕES"
          />
          {renderTextLines(textOf(secDaily, 1), accent, 'ch02-daily')}
          <PullQuote text={textOf(secDaily, 2)} />
        </div>

        {dailyVideos.length >= 2 ? (
          <>
            {dailyColleagueSequence.length > 0 && (
              <div className="mx-auto w-full max-w-[540px]">
                <EditorialPhotoSequence
                  items={dailyColleagueSequence}
                  accentColor={accent}
                  glowRgb={glow}
                  floatPhase={2}
                  frameAspectRatio="3 / 4"
                  intervalMs={6400}
                />
              </div>
            )}

            <div
              data-testid="ch02-daily-video-sequence"
              className="mx-auto w-full max-w-[920px] space-y-8"
            >
              <div className="mx-auto max-w-[64ch] space-y-2 text-center">
                <p
                  className="font-mono-tech text-[10px] font-medium tracking-[0.2em] uppercase"
                  style={{ color: accent }}
                >
                  SEQUÊNCIA AUDIOVISUAL · DESLOCAÇÕES NO QUOTIDIANO ACADÉMICO
                </p>
              </div>

              <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-2 lg:gap-14">
                {dailyVideos.map((videoItem, idx) => (
                  <div key={videoItem.src} className="mx-auto w-full max-w-[380px] md:max-w-none">
                    <EditorialVideo
                      item={videoItem}
                      accentColor={accent}
                      glowRgb={glow}
                      floatPhase={(idx % 3) as 0 | 1 | 2}
                      frameAspectRatio="9 / 16"
                      maxHeightClass=""
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          dailyColleagueSequence.length > 0 &&
          dailyVideos[0] && (
            <CompositionPhotoAndVideo
              photo={dailyColleagueSequence}
              video={dailyVideos[0]}
              accentColor={accent}
              glowRgb={glow}
              eyebrow="MEMÓRIAS DO QUOTIDIANO ACADÉMICO · FOTOGRAFIA & VÍDEO"
              sharedAspectRatio="3 / 4"
            />
          )
        )}
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 03 — O projeto AlibiJá e a metodologia
   Composição D (Docente em aula) + Composição A (Sala de aula) + Ciclo Design Thinking
   ========================================================================== */
function Chapter03Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secTheory, secAlibi, secDT] = chapter.sections;
  const teacherPhoto = chapter.curatedMedia.find((m) => m.subjectCategory === 'teacher');
  const classroomPhoto = chapter.curatedMedia.find((m) => m.subjectCategory === 'classroom');

  const alibiPillars = pairLabelAndBodyBlocks(
    secAlibi.blocks.slice(2),
    (t) => t === t.toUpperCase() && t.length < 40,
  );
  const dtPhases = pairLabelAndBodyBlocks(
    secDT.blocks.slice(5, 15),
    (t) => /^\d{2}\.\s/.test(t),
  );
  const dtIterationLine = textOf(secDT, 15);

  return (
    <div className="space-y-24">
      {/* Composição D — Da teoria à prática + Fotografia da docente em aula */}
      <section>
        {teacherPhoto ? (
          <CompositionTextAndImage item={teacherPhoto} accentColor={accent} glowRgb={glow}>
            <div className="space-y-6">
              <SectionHeading title={textOf(secTheory, 0)} accentColor={accent} />
              {renderTextLines(textOf(secTheory, 1), accent, 'ch03-theory')}
              <div className="space-y-2 border-t border-[#202020] pt-5">
                <p className="font-mono-tech text-[11px] leading-relaxed text-[#8E8E8E]">
                  {textOf(secTheory, 2)}
                </p>
                <p className="font-editorial text-[14.5px] italic text-[#B8B8B8]">
                  {textOf(secTheory, 3)}
                </p>
              </div>
            </div>
          </CompositionTextAndImage>
        ) : null}
      </section>

      {/* Section 2: AlibiJá value proposition + Composição A (Fotografia Principal centrada) */}
      <section className="space-y-14 border-t border-[#222222] pt-16">
        <div className="mx-auto max-w-[760px] space-y-6">
          <SectionHeading
            title={textOf(secAlibi, 0)}
            accentColor={accent}
            eyebrow="PROJETO DE GRUPO · ALIBIJÁ"
          />
          {renderTextLines(textOf(secAlibi, 1), accent, 'ch03-alibi')}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {alibiPillars.map((pillar, idx) => (
            <div
              key={idx}
              className="border border-[#222222] bg-[#0F0F0F]/85 p-7"
              style={{ borderTopWidth: '2px', borderTopColor: accent }}
            >
              <p
                className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {pillar.label}
              </p>
              <p className="font-editorial mt-3.5 text-[15.5px] leading-relaxed text-[#E6E6E6]">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>

        {classroomPhoto && (
          <CompositionHeroPhoto
            item={classroomPhoto}
            accentColor={accent}
            glowRgb={glow}
          />
        )}
      </section>

      {/* Section 3: Design Thinking editorial diagram (pure Swiss typography) */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secDT, 0)} accentColor={accent} />
          {renderTextLines(textOf(secDT, 1), accent, 'ch03-dt')}
          <PullQuote text={textOf(secDT, 2)} accentColor={accent} />
          <p className="font-mono-tech text-[11px] text-[#8E8E8E]">
            {textOf(secDT, 3)}
          </p>
        </div>

        {/* Matte-coded 5-Stage Design Thinking + Iteration Visual Diagram (complements full academic text) */}
        <div
          data-testid="ch03-design-thinking-diagram"
          className="mt-12 border border-[#222222] bg-[#0F0F0F] p-6 md:p-8"
        >
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#1E1E1E] pb-4">
            <p
              className="font-mono-tech text-[11px] font-medium tracking-[0.2em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secDT, 4)} · DIAGRAMA EDITORIAL E CICLO DE ITERAÇÃO
            </p>
            <div className="font-mono-tech flex flex-wrap items-center gap-4 text-[9.5px] tracking-[0.14em] text-[#9A9A9A] uppercase">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 bg-[#8D9F83]" aria-hidden="true" />
                <span>Realizado no semestre (01–04)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 border border-[#A48CB2] bg-[#A48CB2]/35" aria-hidden="true" />
                <span>Feedback inicial + testes futuros propostos (05)</span>
              </span>
            </div>
          </div>

          <ol className="grid gap-4 md:grid-cols-5">
            {DESIGN_THINKING_STAGES.map((stage, idx) => {
              const originalPhase = dtPhases[idx];
              return (
                <li
                  key={stage.num}
                  className="flex flex-col justify-between border border-[#222222] bg-[#121212] p-4"
                  style={{ borderTopWidth: '3px', borderTopColor: stage.color }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-tech text-[11px] font-semibold tracking-[0.16em]"
                        style={{ color: stage.color }}
                      >
                        {stage.num}
                      </span>
                      {idx < DESIGN_THINKING_STAGES.length - 1 && (
                        <span
                          className="font-mono-tech hidden text-[11px] text-[#555555] md:inline"
                          aria-hidden="true"
                        >
                          →
                        </span>
                      )}
                    </div>
                    <p className="font-mono-tech mt-2 text-[11px] font-medium tracking-[0.14em] text-[#F5F5F5] uppercase">
                      {originalPhase ? originalPhase.label.replace(/^\d{2}\.\s*/, '') : stage.title}
                    </p>
                    <p className="font-editorial mt-2.5 text-[13px] leading-[1.62] text-[#C6C6C6]">
                      {originalPhase ? originalPhase.body : stage.summary}
                    </p>
                    <p className="font-editorial mt-2.5 border-t border-[#1F1F1F] pt-2.5 text-[12px] leading-[1.58] text-[#9A9A9A]">
                      {stage.application}
                    </p>
                  </div>
                  <p
                    className="font-mono-tech mt-4 pt-2 text-[9px] tracking-[0.14em] uppercase"
                    style={{ color: stage.status === 'realizado' ? '#9EB393' : '#C4A8D4' }}
                  >
                    {stage.statusLabel}
                  </p>
                </li>
              );
            })}
          </ol>

          {/* Visual Iteration Return Loop */}
          <div className="mt-7 border border-[#222222] bg-[#111111] p-5">
            <svg
              viewBox="0 0 900 54"
              className="mb-3 block h-auto w-full"
              role="img"
              aria-label="Ciclo de iteração: o feedback obtido na fase 05 Testar regressa às fases 01 Empatizar, 02 Definir, 03 Idealizar e 04 Prototipar"
            >
              <line x1="78" y1="14" x2="822" y2="14" stroke="#2D2D2D" strokeWidth="1.25" />
              <path
                d="M 822 14 C 822 44, 78 44, 78 18"
                fill="none"
                stroke={accent}
                strokeWidth="1.6"
                strokeDasharray="5 4"
              />
              <polygon points="78,12 72,22 84,22" fill={accent} />
              <circle cx="78" cy="14" r="4.5" fill="#BC8275" />
              <circle cx="264" cy="14" r="4.5" fill="#8D9F83" />
              <circle cx="450" cy="14" r="4.5" fill="#8099B2" />
              <circle cx="636" cy="14" r="4.5" fill="#C7B177" />
              <circle cx="822" cy="14" r="4.5" fill="#A48CB2" />
              <text
                x="450"
                y="49"
                textAnchor="middle"
                fill="#C5C5C5"
                fontSize="10"
                fontFamily="monospace"
                letterSpacing="2"
              >
                ↺ REGRESSO ITERATIVO — FEEDBACK DE TESTE ALIMENTA EMPATIA, DEFINIÇÃO, IDEAÇÃO E PROTOTIPAGEM
              </text>
            </svg>
            <p className="font-editorial text-[13.5px] leading-[1.68] text-[#CECECE]">
              {DESIGN_THINKING_ITERATION_NOTE}
            </p>
            {dtIterationLine && (
              <p
                className="font-mono-tech mt-3 text-[10.5px] tracking-[0.1em] uppercase"
                style={{ color: accent }}
              >
                {dtIterationLine}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 04 — Investigação e definição do problema
   Field interviews + 10-question script + critical analysis + free access insight + HMW
   ========================================================================== */
function Chapter04Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secEmp, secField, secScript, secCritique, secAccess, secDef] = chapter.sections;
  const informalPhoto = chapter.curatedMedia.find((m) => m.type === 'image');
  const classroomVideo = chapter.curatedMedia.find((m) => m.type === 'video');

  const empCards = pairLabelAndBodyBlocks(
    secEmp.blocks.slice(3),
    (t) => t === t.toUpperCase() && t.length < 45,
  );
  const accessCards = pairLabelAndBodyBlocks(
    secAccess.blocks.slice(2),
    (t) => t === t.toUpperCase() && t.length < 45,
  );
  const defCards = pairLabelAndBodyBlocks(
    secDef.blocks.slice(4),
    (t) => t === t.toUpperCase() && t.length < 45,
  );

  return (
    <div className="space-y-24">
      {/* Section 1: Empathy & user research */}
      <section className="space-y-10">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secEmp, 0)} accentColor={accent} />
          {renderTextLines(textOf(secEmp, 1), accent, 'ch04-emp')}
          <p className="font-mono-tech text-[11px] text-[#8E8E8E]">{textOf(secEmp, 2)}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {empCards.map((c, idx) => (
            <div key={idx} className="border border-[#222222] bg-[#0F0F0F]/85 p-7">
              <p
                className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {c.label}
              </p>
              <p className="font-editorial mt-3 text-[14.5px] leading-relaxed text-[#DADADA]">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Fieldwork prose + Balanced Photo & Classroom Discussion Video */}
      <section className="space-y-14 border-t border-[#222222] pt-16">
        <div className="mx-auto max-w-[760px] space-y-6">
          <SectionHeading title={textOf(secField, 0)} accentColor={accent} />
          {renderTextLines(textOf(secField, 1), accent, 'ch04-field')}
        </div>

        {informalPhoto && classroomVideo ? (
          <CompositionPhotoAndVideo
            photo={informalPhoto}
            video={classroomVideo}
            accentColor={accent}
            glowRgb={glow}
            eyebrow="CONTEXTO ACADÉMICO EM SALA DE AULA · IPAM"
            sharedAspectRatio="3 / 4"
          />
        ) : informalPhoto ? (
          <CompositionHeroPhoto item={informalPhoto} accentColor={accent} glowRgb={glow} />
        ) : null}
      </section>

      {/* Section 3 & 4: Full 10-question interview script + Critical analysis */}
      <section className="grid items-start gap-12 border-t border-[#222222] pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div className="border border-[#242424] bg-[#0F0F0F] p-7 md:p-9">
          <SectionHeading
            title={textOf(secScript, 0)}
            accentColor={accent}
            eyebrow={textOf(secScript, 1)}
          />
          <ol className="divide-y divide-[#1D1D1D]">
            {secScript.blocks.slice(2, 12).map((q, idx) => (
              <li
                key={idx}
                className="font-editorial py-3.5 text-[15.5px] leading-[1.65] text-[#E6E6E6]"
              >
                {q.text}
              </li>
            ))}
          </ol>
          <p className="font-mono-tech mt-6 border-t border-[#1E1E1E] pt-4 text-[10.5px] text-[#8A8A8A]">
            {textOf(secScript, 12)}
          </p>
        </div>

        <div className="max-w-[62ch] space-y-6 lg:pt-4">
          <SectionHeading title={textOf(secCritique, 0)} accentColor={accent} />
          {renderTextLines(textOf(secCritique, 1), accent, 'ch04-critique')}
          <p className="font-mono-tech border-t border-[#1E1E1E] pt-4 text-[11px] leading-relaxed text-[#8E8E8E]">
            {textOf(secCritique, 2)}
          </p>
        </div>
      </section>

      {/* Section 5: Accessibility & willingness to pay */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[66ch] space-y-6">
          <SectionHeading title={textOf(secAccess, 0)} accentColor={accent} />
          {renderTextLines(textOf(secAccess, 1), accent, 'ch04-access')}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {accessCards.map((c, idx) => (
            <div key={idx} className="border border-[#222222] bg-[#101010] p-5">
              <p
                className="font-mono-tech text-[10px] tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {c.label}
              </p>
              <p className="font-editorial mt-3 text-[14px] leading-relaxed text-[#DCDCDC]">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Problem definition + HMW statement */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[66ch] space-y-6">
          <SectionHeading title={textOf(secDef, 0)} accentColor={accent} />
          {renderTextLines(textOf(secDef, 1), accent, 'ch04-def')}
        </div>

        <div
          className="my-10 border border-[#262626] bg-[#111111] p-8 md:p-10"
          style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
        >
          <p
            className="font-mono-tech text-[10.5px] tracking-[0.2em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secDef, 2)}
          </p>
          <p className="font-editorial mt-4 text-[22px] leading-[1.45] text-[#F5F5F5] md:text-[27px]">
            {textOf(secDef, 3)}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {defCards.map((c, idx) => (
            <div key={idx} className="border border-[#202020] bg-[#0F0F0F] p-6">
              <p
                className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {c.label}
              </p>
              <p className="font-editorial mt-3 text-[15px] leading-relaxed text-[#DADADA]">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 05 — Ideação e responsabilidade
   Pure typographic editorial composition + Two-level SOS ethical architecture
   ========================================================================== */
function Chapter05Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const [secIdeation, secSos] = chapter.sections;

  return (
    <div className="space-y-24">
      <section className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="max-w-[65ch] space-y-6">
          <SectionHeading title={textOf(secIdeation, 0)} accentColor={accent} />
          {renderTextLines(textOf(secIdeation, 1), accent, 'ch05-idea')}
          <p className="font-mono-tech text-[11px] text-[#8E8E8E]">
            {textOf(secIdeation, 2)}
          </p>
        </div>

        <div className="space-y-8">
          <div className="border border-[#242424] bg-[#101010] p-7">
            <h3
              className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secIdeation, 3)}
            </h3>
            {renderTextLines(textOf(secIdeation, 4), accent, 'ch05-cond')}
          </div>
          <PullQuote text={textOf(secIdeation, 5)} accentColor={accent} />
        </div>
      </section>

      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secSos, 0)} accentColor={accent} />
          {renderTextLines(textOf(secSos, 1), accent, 'ch05-sos')}
        </div>

        <div className="mt-12">
          <p
            className="font-mono-tech mb-5 text-[11px] tracking-[0.2em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secSos, 2)}
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="border border-[#262626] bg-[#101010] p-7">
              <p
                className="font-mono-tech text-[11px] tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {textOf(secSos, 3)}
              </p>
              <p className="font-editorial mt-4 text-[15.5px] leading-[1.75] text-[#E2E2E2]">
                {textOf(secSos, 4)}
              </p>
            </div>
            <div className="border border-[#262626] bg-[#101010] p-7">
              <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#B8B8B8] uppercase">
                {textOf(secSos, 5)}
              </p>
              <p className="font-editorial mt-4 text-[15.5px] leading-[1.75] text-[#D8D8D8]">
                {textOf(secSos, 6)}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 06 — Prototipagem, teste e iteração
   Featured AlibiJá prototype demo video (original aspect ratio) + test & iteration
   ========================================================================== */
function Chapter06Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secProto, secDemo, secTest] = chapter.sections;
  const protoVideo = chapter.curatedMedia.find((m) => m.type === 'video');

  return (
    <div className="space-y-24">
      {/* Composição E (Destaque Académico) — Demonstração do Protótipo AlibiJá + 4 Fotogramas Reais */}
      {protoVideo && (
        <section className="space-y-12">
          <CompositionCinemaVideo
            item={protoVideo}
            accentColor={accent}
            glowRgb={glow}
            featured
            contextEyebrow="DEMONSTRAÇÃO ACADÉMICA · PROTÓTIPO COLETIVO ALIBIJÁ"
            contextTitle={textOf(secProto, 0)}
          >
            {renderTextLines(textOf(secProto, 1), accent, 'ch06-proto')}
            <div className="border-t border-[#222222] pt-5">
              {renderTextLines(textOf(secProto, 2), accent, 'ch06-proto-meta')}
            </div>
            <div className="border border-[#222222] bg-[#121212] p-6">
              <h3
                className="font-mono-tech mb-3 text-[10.5px] font-medium tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {textOf(secDemo, 0)}
              </h3>
              {renderTextLines(textOf(secDemo, 1), accent, 'ch06-demo')}
            </div>
          </CompositionCinemaVideo>

          {/* Evidência Visual Complementar — 4 Fotogramas Reais do Vídeo do Protótipo (estável, sem flutuação) */}
          <div className="mx-auto max-w-[1060px] space-y-4">
            <AnalyticalBoardFigure
              src={COMPLEMENTARY_VISUALS.prototypeBoard.siteSrc}
              alt={COMPLEMENTARY_VISUALS.prototypeBoard.alt}
              editorialTag={COMPLEMENTARY_VISUALS.prototypeBoard.editorialTag}
              caption={COMPLEMENTARY_VISUALS.prototypeBoard.caption}
              accentColor={accent}
              testId="ch06-prototype-frames-board"
            />
          </div>
        </section>
      )}

      {/* Section 3: Testing, feedback & iteration in 12-column grid */}
      <section className="border-t border-[#222222] pt-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="max-w-[62ch] space-y-6 lg:col-span-7">
            <SectionHeading title={textOf(secTest, 0)} accentColor={accent} />
            {renderTextLines(textOf(secTest, 1), accent, 'ch06-test')}
            <PullQuote text={textOf(secTest, 4)} />
          </div>

          <div className="border border-[#242424] bg-[#0F0F0F]/85 p-8 lg:col-span-5">
            <h3
              className="font-mono-tech mb-5 text-[10.5px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secTest, 2)}
            </h3>
            {renderTextLines(textOf(secTest, 3), accent, 'ch06-priorities')}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 07 — Colaboração e contributo individual
   Strict Swiss 12-column symmetry: Composição C (1 hero landscape + 2 aligned portraits)
   + Composição E (single curated classroom collaboration video) — zero repetitive burst photos
   ========================================================================== */
function Chapter07Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secTeam, secContrib, secTools] = chapter.sections;

  // All 8 classroom group photos organized into 3 clean non-repetitive slots (two slow sequences + 1 dusk frame) + group video
  const wideSequence = getMediaSequence(chapter, 'ch07-group-wide');
  const tableSequence = getMediaSequence(chapter, 'ch07-group-table');
  const eveningSlot = getMediaSequence(chapter, 'ch07-group-evening');
  const groupVideo = chapter.curatedMedia.find((m) => m.type === 'video');

  const teamCards = pairLabelAndBodyBlocks(
    secTeam.blocks.slice(2),
    (t) => t === t.toUpperCase() && t.length < 45,
  );

  return (
    <div className="space-y-24">
      {/* Section 1: Teamwork dynamics in 12-column balanced split */}
      <section className="space-y-14">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="max-w-[62ch] space-y-6 lg:col-span-7">
            <SectionHeading title={textOf(secTeam, 0)} accentColor={accent} />
            {renderTextLines(textOf(secTeam, 1), accent, 'ch07-team')}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {teamCards.map((c, idx) => (
              <div key={idx} className="border border-[#222222] bg-[#0F0F0F]/85 p-6">
                <p
                  className="font-mono-tech text-[10px] font-medium tracking-[0.16em] uppercase"
                  style={{ color: accent }}
                >
                  {c.label}
                </p>
                <p className="font-editorial mt-2.5 text-[14.5px] leading-relaxed text-[#E2E2E2]">
                  {c.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Composição C — Composição Hierárquica Simétrica com sequências suaves (zero repetição lado a lado) */}
        {wideSequence.length > 0 && tableSequence.length > 0 && eveningSlot.length > 0 && (
          <CompositionHierarchical
            primary={wideSequence}
            secondaryLeft={tableSequence}
            secondaryRight={eveningSlot}
            accentColor={accent}
            glowRgb={glow}
          />
        )}
      </section>

      {/* Section 2: Individual contribution vs. collective work (12-column Swiss layout) */}
      <section className="border-t border-[#222222] pt-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="max-w-[62ch] space-y-6 lg:col-span-7">
            <SectionHeading title={textOf(secContrib, 0)} accentColor={accent} />
            {renderTextLines(textOf(secContrib, 1), accent, 'ch07-contrib')}
          </div>

          <div className="space-y-8 lg:col-span-5">
            <div className="border border-[#242424] bg-[#0F0F0F]/85 p-7">
              <h3
                className="font-mono-tech mb-4 text-[10.5px] font-medium tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {textOf(secContrib, 2)}
              </h3>
              {renderTextLines(textOf(secContrib, 3), accent, 'ch07-distinction')}
            </div>

            <div className="space-y-6 border-t border-[#222222] pt-6">
              <div>
                <h3
                  className="font-mono-tech mb-3.5 text-[10.5px] font-medium tracking-[0.18em] uppercase"
                  style={{ color: accent }}
                >
                  {textOf(secContrib, 4)}
                </h3>
                <ul className="space-y-2.5">
                  {secContrib.blocks.slice(5, 10).map((ev, idx) => (
                    <li
                      key={idx}
                      className="font-editorial text-[14.5px] leading-relaxed text-[#E2E2E2]"
                    >
                      {ev.text}
                    </li>
                  ))}
                </ul>
              </div>

              {secContrib.blocks.length > 10 && (
                <div className="border border-[#222222] bg-[#0D0D0D] p-5">
                  <h3 className="font-mono-tech mb-3 text-[10px] font-medium tracking-[0.18em] text-[#9E9E9E] uppercase">
                    {textOf(secContrib, 10)}
                  </h3>
                  <ul className="space-y-2">
                    {secContrib.blocks.slice(11).map((ev, idx) => (
                      <li
                        key={idx}
                        className="font-editorial text-[13.5px] leading-relaxed text-[#A8A8A8]"
                      >
                        {ev.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Composição E — Vídeo cinematográfico centrado da sessão de trabalho em grupo */}
      {groupVideo && (
        <section className="border-t border-[#222222] pt-16">
          <CompositionCinemaVideo
            item={groupVideo}
            accentColor={accent}
            glowRgb={glow}
            contextEyebrow="REGISTO DE SESSÃO · TRABALHO EM EQUIPA"
          />
        </section>
      )}

      {/* Section 3: Methodological tools (pure Swiss 12-column typography) */}
      <section className="border-t border-[#222222] pt-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="max-w-[62ch] space-y-6 lg:col-span-6">
            <SectionHeading title={textOf(secTools, 0)} accentColor={accent} />
            {renderTextLines(textOf(secTools, 1), accent, 'ch07-tools')}
            <p className="font-mono-tech border-t border-[#1E1E1E] pt-4 text-[11px] leading-relaxed text-[#9A9A9A]">
              {textOf(secTools, 2)}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-6">
            <div className="border border-[#242424] bg-[#0F0F0F]/85 p-7">
              <p
                className="font-mono-tech mb-4 text-[10px] font-medium tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {textOf(secTools, 3)}
              </p>
              {renderTextLines(textOf(secTools, 4), accent, 'ch07-t1')}
            </div>
            <div className="border border-[#242424] bg-[#0F0F0F]/85 p-7">
              <p
                className="font-mono-tech mb-4 text-[10px] font-medium tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {textOf(secTools, 5)}
              </p>
              {renderTextLines(textOf(secTools, 6), accent, 'ch07-t2')}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 08 — Modelo de negócio e financiamento
   Complete semantic HTML 9-block Business Model Canvas + 9-block Lean Canvas
   ========================================================================== */
function Chapter08Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const [secSust, secBmc, secLean, secFunding] = chapter.sections;

  const bmcBlocks = pairLabelAndBodyBlocks(secBmc.blocks.slice(2), (t) => /^\d\.\s/.test(t));
  const leanBlocks = pairLabelAndBodyBlocks(secLean.blocks.slice(1), (t) => /^\d\.\s/.test(t));

  return (
    <div className="space-y-24">
      {/* Section 1: Sustainability + BMC vs Lean contrast */}
      <section className="space-y-10">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secSust, 0)} accentColor={accent} />
          {renderTextLines(textOf(secSust, 1), accent, 'ch08-sust')}
          <p className="font-mono-tech text-[11px] text-[#8E8E8E]">{textOf(secSust, 2)}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="border border-[#242424] bg-[#101010] p-7">
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secSust, 3)}
            </p>
            <p className="font-editorial mt-3 text-[15px] leading-[1.75] text-[#DCDCDC]">
              {textOf(secSust, 4)}
            </p>
          </div>
          <div className="border border-[#242424] bg-[#101010] p-7">
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secSust, 5)}
            </p>
            <p className="font-editorial mt-3 text-[15px] leading-[1.75] text-[#DCDCDC]">
              {textOf(secSust, 6)}
            </p>
          </div>
        </div>

        <PullQuote text={textOf(secSust, 7)} accentColor={accent} />
      </section>

      {/* Section 2: Complete 9-block Business Model Canvas in semantic HTML */}
      <section className="border-t border-[#222222] pt-16">
        <SectionHeading
          title={textOf(secBmc, 0)}
          accentColor={accent}
          eyebrow="9 BLOCOS ESTRUTURAIS · PROPOSTA INDIVIDUAL"
        />
        <p className="font-mono-tech mb-8 text-[11.5px] leading-relaxed text-[#9A9A9A]">
          {textOf(secBmc, 1)}
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bmcBlocks.map((block, idx) => (
            <article
              key={idx}
              className="flex flex-col justify-between border border-[#242424] bg-[#0F0F0F] p-6"
              style={idx === 3 ? { borderColor: accent } : undefined}
            >
              <div>
                <h3
                  className="font-mono-tech text-[10.5px] font-medium tracking-[0.16em] uppercase"
                  style={{ color: accent }}
                >
                  {block.label}
                </h3>
                <p className="font-editorial mt-3.5 text-[14.5px] leading-[1.72] text-[#E0E0E0]">
                  {block.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Complete 9-block Lean Canvas in semantic HTML */}
      <section className="border-t border-[#222222] pt-16">
        <SectionHeading
          title={textOf(secLean, 0)}
          accentColor={accent}
          eyebrow="9 BLOCOS DE VALIDAÇÃO · LEAN CANVAS"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leanBlocks.map((block, idx) => (
            <article
              key={idx}
              className="border border-[#242424] bg-[#101010] p-6"
              style={idx === 2 ? { borderColor: accent } : undefined}
            >
              <h3
                className="font-mono-tech text-[10.5px] font-medium tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {block.label}
              </h3>
              <p className="font-editorial mt-3.5 text-[14.5px] leading-[1.72] text-[#E0E0E0]">
                {block.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 4: Free access & institutional funding */}
      <section className="border-t border-[#222222] pt-16">
        <div className="grid items-start gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <div className="max-w-[65ch] space-y-6">
            <SectionHeading title={textOf(secFunding, 0)} accentColor={accent} />
            {renderTextLines(textOf(secFunding, 1), accent, 'ch08-fund')}
          </div>

          <div className="space-y-6">
            <div className="border border-[#242424] bg-[#101010] p-7">
              <h3
                className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {textOf(secFunding, 2)}
              </h3>
              {renderTextLines(textOf(secFunding, 3), accent, 'ch08-ethics')}
            </div>

            <div className="border border-[#242424] bg-[#0F0F0F] p-7">
              <h3
                className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {textOf(secFunding, 4)}
              </h3>
              {renderTextLines(textOf(secFunding, 5), accent, 'ch08-steps')}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 09 — Internacionalização e viabilidade
   7-step internationalization sequence + Cultural dual reading + B2B/B2C + Formulas + Table
   ========================================================================== */
function Chapter09Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secGlobal, secResearch, secCulture, secB2, secCosts, secProj] = chapter.sections;

  const sequenceSteps = pairLabelAndBodyBlocks(
    secResearch.blocks.slice(3, 17),
    (t) => /^\d{2}\.\s/.test(t),
  );
  const costCategories = pairLabelAndBodyBlocks(
    secCosts.blocks.slice(4),
    (t) => /^\d{2}\.\s/.test(t),
  );

  return (
    <div className="space-y-24">
      {/* Section 1: Global availability vs Market readiness */}
      <section className="grid items-start gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
        <div className="max-w-[65ch] space-y-6">
          <SectionHeading title={textOf(secGlobal, 0)} accentColor={accent} />
          {renderTextLines(textOf(secGlobal, 1), accent, 'ch09-glob')}
          <p className="font-mono-tech text-[11px] text-[#8E8E8E]">{textOf(secGlobal, 2)}</p>
        </div>

        <div
          className="border border-[#262626] bg-[#101010] p-7"
          style={{ borderTopWidth: '2px', borderTopColor: accent }}
        >
          <p
            className="font-mono-tech text-[11.5px] font-medium tracking-[0.16em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secGlobal, 3)}
          </p>
          <div className="mt-5">{renderTextLines(textOf(secGlobal, 4), accent, 'ch09-prep')}</div>
        </div>
      </section>

      {/* Section 2: Market research + 7-step typographic sequence */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secResearch, 0)} accentColor={accent} />
          {renderTextLines(textOf(secResearch, 1), accent, 'ch09-res')}
        </div>

        <div className="mt-12 border border-[#222222] bg-[#0F0F0F] p-6 md:p-8">
          <p
            className="font-mono-tech mb-7 text-[11px] tracking-[0.2em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secResearch, 2)}
          </p>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sequenceSteps.map((step, idx) => (
              <li key={idx} className="border-t border-[#2A2A2A] pt-4">
                <p className="font-mono-tech text-[11px] font-medium tracking-[0.14em] text-[#F2F2F2]">
                  {step.label}
                </p>
                <p className="font-editorial mt-2.5 text-[14px] leading-relaxed text-[#BDBDBD]">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-8 border-t border-[#202020] pt-5">
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secResearch, 17)}
            </p>
            <p className="font-editorial mt-2 text-[14.5px] leading-relaxed text-[#CFCFCF]">
              {textOf(secResearch, 18)}
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Cultural differences & dual reading */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secCulture, 0)} accentColor={accent} />
          {renderTextLines(textOf(secCulture, 1), accent, 'ch09-cult')}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="border border-[#242424] bg-[#101010] p-7">
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.16em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secCulture, 2)}
            </p>
            <p className="font-editorial mt-3.5 text-[15px] leading-[1.75] text-[#E0E0E0]">
              {textOf(secCulture, 3)}
            </p>
          </div>
          <div className="border border-[#242424] bg-[#101010] p-7">
            <p className="font-mono-tech text-[10.5px] tracking-[0.16em] text-[#B8B8B8] uppercase">
              {textOf(secCulture, 4)}
            </p>
            <p className="font-editorial mt-3.5 text-[15px] leading-[1.75] text-[#D8D8D8]">
              {textOf(secCulture, 5)}
            </p>
          </div>
        </div>

        <PullQuote text={textOf(secCulture, 6)} accentColor={accent} />
      </section>

      {/* Section 4: B2C & B2B */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secB2, 0)} accentColor={accent} />
          {renderTextLines(textOf(secB2, 1), accent, 'ch09-b2')}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="border border-[#242424] bg-[#101010] p-7">
            <h3
              className="font-mono-tech mb-4 text-[10.5px] tracking-[0.16em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secB2, 2)}
            </h3>
            {renderTextLines(textOf(secB2, 3), accent, 'ch09-b2c')}
          </div>
          <div className="border border-[#242424] bg-[#101010] p-7">
            <h3
              className="font-mono-tech mb-4 text-[10.5px] tracking-[0.16em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secB2, 4)}
            </h3>
            {renderTextLines(textOf(secB2, 5), accent, 'ch09-b2b')}
          </div>
        </div>
      </section>

      {/* Section 5: Investment & costs */}
      <section className="border-t border-[#222222] pt-16">
        <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="max-w-[65ch] space-y-6">
            <SectionHeading title={textOf(secCosts, 0)} accentColor={accent} />
            {renderTextLines(textOf(secCosts, 1), accent, 'ch09-cost')}
          </div>
          <div className="border border-[#282828] bg-[#111111] p-6">
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secCosts, 2)}
            </p>
            <p className="font-editorial mt-3 text-[14.5px] leading-relaxed text-[#CCCCCC]">
              {textOf(secCosts, 3)}
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {costCategories.map((cat, idx) => (
            <div key={idx} className="border border-[#222222] bg-[#0F0F0F] p-6">
              <h3
                className="font-mono-tech mb-4 text-[10.5px] tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {cat.label}
              </h3>
              {renderTextLines(cat.body, accent, `ch09-cat-${idx}`)}
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Financial formulas, Completed Spain Viability Simulation, Academic Rationale, Cost Breakdowns & Interactive Simulator */}
      <section className="space-y-16 border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secProj, 0)} accentColor={accent} />
          {renderTextLines(textOf(secProj, 1), accent, 'ch09-proj')}
        </div>

        <div className="border border-[#242424] bg-[#0E0E0E] p-7">
          <h3
            className="font-mono-tech mb-5 text-[10.5px] tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secProj, 2)}
          </h3>
          <div className="space-y-3">
            {textOf(secProj, 3)
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((formula, idx) => (
                <div
                  key={idx}
                  className="font-mono-tech border-l border-[#2D2D2D] pl-4 text-[12px] leading-[1.7] text-[#E4E4E4]"
                >
                  {formula.replace(/^•\s*/, '')}
                </div>
              ))}
          </div>
        </div>

        <PullQuote text={textOf(secProj, 4)} accentColor={accent} />

        {/* Completed Base Scenario Table (replaces previous 'Por validar' table) */}
        <div data-testid="spain-viability-table" className="space-y-4">
          <div className="space-y-1.5">
            <p
              className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              EXERCÍCIO INDIVIDUAL DE SIMULAÇÃO · MERCADO ESPANHOL
            </p>
            <h3 className="font-brand text-[22px] leading-snug font-bold text-[#F5F5F5] md:text-[26px]">
              Simulação de viabilidade económica — cenário base de internacionalização
            </h3>
          </div>
          <SemanticTable rows={BASE_SCENARIO_TABLE_ROWS} accentColor={accent} />
        </div>

        {/* Illustrative Cost Breakdown Cards */}
        <div className="space-y-6">
          <div className="space-y-1.5">
            <p
              className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              DECOMPOSIÇÃO ILUSTRATIVA DOS CUSTOS DO CENÁRIO BASE
            </p>
            <p className="font-editorial max-w-[70ch] text-[14.5px] leading-relaxed text-[#B8B8B8]">
              Estimativa académica ilustrativa construída para efeitos de modelização económica. Estes montantes não correspondem a orçamentos comerciais reais obtidos junto de fornecedores.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Initial Investment */}
            <div className="flex flex-col justify-between border border-[#242424] bg-[#0F0F0F]/90 p-6">
              <div>
                <p
                  className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                  style={{ color: accent }}
                >
                  INVESTIMENTO INICIAL (ANO 0)
                </p>
                <ul className="mt-4 divide-y divide-[#1E1E1E]">
                  {INITIAL_INVESTMENT_BREAKDOWN.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-baseline justify-between gap-3 py-2.5 text-[13.5px]"
                    >
                      <span className="font-editorial text-[#D8D8D8]">{row.label}</span>
                      <span className="font-mono-tech shrink-0 text-[12px] text-[#F2F2F2]">
                        {formatEuroPt(row.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 flex items-baseline justify-between border-t border-[#2A2A2A] pt-3">
                <span className="font-mono-tech text-[10.5px] tracking-[0.14em] text-[#9A9A9A] uppercase">
                  TOTAL INVESTIMENTO
                </span>
                <span
                  className="font-mono-tech text-[15px] font-semibold"
                  style={{ color: accent }}
                >
                  12 000 €
                </span>
              </div>
            </div>

            {/* Annual Fixed Costs */}
            <div className="flex flex-col justify-between border border-[#242424] bg-[#0F0F0F]/90 p-6">
              <div>
                <p
                  className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                  style={{ color: accent }}
                >
                  CUSTOS FIXOS ANUAIS (ANO 1)
                </p>
                <ul className="mt-4 divide-y divide-[#1E1E1E]">
                  {ANNUAL_FIXED_COSTS_BREAKDOWN.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-baseline justify-between gap-3 py-2.5 text-[13.5px]"
                    >
                      <span className="font-editorial text-[#D8D8D8]">{row.label}</span>
                      <span className="font-mono-tech shrink-0 text-[12px] text-[#F2F2F2]">
                        {formatEuroPt(row.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 flex items-baseline justify-between border-t border-[#2A2A2A] pt-3">
                <span className="font-mono-tech text-[10.5px] tracking-[0.14em] text-[#9A9A9A] uppercase">
                  TOTAL CUSTOS FIXOS
                </span>
                <span
                  className="font-mono-tech text-[15px] font-semibold"
                  style={{ color: accent }}
                >
                  24 000 €
                </span>
              </div>
            </div>

            {/* Variable Costs */}
            <div className="flex flex-col justify-between border border-[#242424] bg-[#0F0F0F]/90 p-6">
              <div className="space-y-4">
                <p
                  className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                  style={{ color: accent }}
                >
                  CUSTOS VARIÁVEIS ANUAIS (ANO 1)
                </p>
                <p className="font-editorial text-[14px] leading-[1.7] text-[#D8D8D8]">
                  Considerando 1 827 utilizadores estimados (0,10% de 1 827 272 estudantes universitários em Espanha) e um custo variável anual estimado de 2 € por utilizador ativo (infraestrutura cloud, comunicações de chamada simulada, notificações e suporte técnico ligeiro).
                </p>
                <div className="border-l border-[#2E2E2E] pl-3.5 font-mono-tech text-[12px] leading-[1.75] text-[#E6E6E6]">
                  1 827 utilizadores × 2 € = 3 654 € / ano
                </div>
                <p className="font-editorial text-[13px] leading-[1.65] text-[#9E9E9E]">
                  Estes valores pressupõem uma operação piloto enxuta e deverão ser validados mediante orçamentos reais numa fase posterior.
                </p>
              </div>
              <div className="mt-4 flex items-baseline justify-between border-t border-[#2A2A2A] pt-3">
                <span className="font-mono-tech text-[10.5px] tracking-[0.14em] text-[#9A9A9A] uppercase">
                  TOTAL CUSTOS VARIÁVEIS
                </span>
                <span
                  className="font-mono-tech text-[15px] font-semibold"
                  style={{ color: accent }}
                >
                  3 654 €
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full Verbatim Academic Rationale */}
        <div
          className="border border-[#242424] bg-[#0F0F0F]/85 p-7 md:p-10"
          style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
        >
          <p
            className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            FUNDAMENTAÇÃO ACADÉMICA DA SIMULAÇÃO · ESPANHA
          </p>
          <h3 className="font-brand mt-2.5 text-[22px] leading-snug font-bold text-[#F5F5F5] md:text-[26px]">
            Enquadramento metodológico, fontes estatísticas e análise de resultados
          </h3>
          <div className="mt-6 max-w-[74ch] space-y-4">
            {INTERNATIONALISATION_ACADEMIC_RATIONALE.map((paragraph, idx) => (
              <p
                key={idx}
                className="font-editorial text-[15.5px] leading-[1.82] text-[#DCDCDC]"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Mandatory Section #12: Simulação de Equivalência Competitiva */}
        <div
          data-testid="ch09-competitive-equivalence"
          className="space-y-8 border-t border-[#222222] pt-14"
        >
          <div className="max-w-[74ch] space-y-4">
            <p
              className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              METODOLOGIA DE PREVISÃO · EXERCÍCIO NUMÉRICO HIPOTÉTICO
            </p>
            <h3 className="font-brand text-[22px] leading-snug font-bold text-[#F5F5F5] md:text-[26px]">
              {COMPETITIVE_EQUIVALENCE_CONTENT.title}
            </h3>
            {COMPETITIVE_EQUIVALENCE_CONTENT.introParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="font-editorial text-[15.5px] leading-[1.82] text-[#DCDCDC]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="border border-[#242424] bg-[#0F0F0F] p-6">
              <p
                className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.label}
              </p>
              <p className="font-mono-tech mt-4 border-l-2 border-[#3A3A3A] pl-4 text-[13.5px] leading-relaxed text-[#F5F5F5]">
                {COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.equation}
              </p>
              <p className="font-editorial mt-3.5 text-[13.5px] leading-[1.68] text-[#B8B8B8]">
                {COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.note}
              </p>
            </div>

            <div className="border border-[#242424] bg-[#0F0F0F] p-6">
              <p
                className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                {COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.label}
              </p>
              <div className="font-mono-tech mt-4 space-y-2 border-l-2 border-[#3A3A3A] pl-4 text-[13.5px] leading-relaxed text-[#F5F5F5]">
                <p>Quota hipotética do concorrente: {COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.competitorEquation}</p>
                <p>Quota equivalente da AlibiJá: {COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.alibiJaEquation}</p>
              </div>
              <p className="font-editorial mt-3.5 text-[13.5px] leading-[1.68] text-[#B8B8B8]">
                {COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.note}
              </p>
            </div>
          </div>

          <AnalyticalBoardFigure
            src={COMPLEMENTARY_VISUALS.competitiveEquivalence.siteSrc}
            alt={COMPLEMENTARY_VISUALS.competitiveEquivalence.alt}
            editorialTag={COMPLEMENTARY_VISUALS.competitiveEquivalence.editorialTag}
            caption={COMPLEMENTARY_VISUALS.competitiveEquivalence.caption}
            accentColor={accent}
            testId="ch09-competitive-equivalence-board"
          />

          <div
            className="space-y-3 border border-[#242424] bg-[#101010] p-6 md:p-7"
            style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
          >
            <p className="font-editorial text-[15px] leading-[1.8] text-[#E4E4E4]">
              {COMPETITIVE_EQUIVALENCE_CONTENT.conclusion}
            </p>
            <p className="font-editorial border-t border-[#202020] pt-3 text-[14.5px] leading-[1.75] text-[#C8C8C8]">
              {COMPETITIVE_EQUIVALENCE_CONTENT.b2cVsB2bClarification}
            </p>
          </div>
        </div>

        {/* Mandatory Section #13: Análise de Cenários Financeiros (Prudente / Base / Favorável) */}
        <div
          data-testid="ch09-financial-scenarios"
          className="space-y-8 border-t border-[#222222] pt-14"
        >
          <div className="max-w-[74ch] space-y-3">
            <p
              className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              ANÁLISE DE SENSIBILIDADE · TRÊS CENÁRIOS INSTITUCIONAIS
            </p>
            <h3 className="font-brand text-[22px] leading-snug font-bold text-[#F5F5F5] md:text-[26px]">
              {FINANCIAL_SCENARIOS_CONTENT.title}
            </h3>
            <p className="font-editorial text-[15px] leading-[1.78] text-[#CCCCCC]">
              {FINANCIAL_SCENARIOS_CONTENT.subtitle}
            </p>
          </div>

          <SemanticTable rows={FINANCIAL_SCENARIOS_TABLE_ROWS} accentColor={accent} />

          <AnalyticalBoardFigure
            src={COMPLEMENTARY_VISUALS.financialScenarios.siteSrc}
            alt={COMPLEMENTARY_VISUALS.financialScenarios.alt}
            editorialTag={COMPLEMENTARY_VISUALS.financialScenarios.editorialTag}
            caption={COMPLEMENTARY_VISUALS.financialScenarios.caption}
            accentColor={accent}
            testId="ch09-financial-scenarios-board"
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3.5 border border-[#242424] bg-[#0F0F0F] p-6 md:p-7 lg:col-span-7">
              <p
                className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                style={{ color: accent }}
              >
                REFLEXÃO SOBRE SENSIBILIDADE E VALIDAÇÃO INSTITUCIONAL
              </p>
              {FINANCIAL_SCENARIOS_CONTENT.reflectionParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="font-editorial text-[14.5px] leading-[1.78] text-[#DCDCDC]"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="flex flex-col justify-between space-y-5 border border-[#242424] bg-[#101010] p-6 md:p-7 lg:col-span-5">
              <div className="space-y-4">
                <p
                  className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                  style={{ color: accent }}
                >
                  LIMIARES CRÍTICOS DE CONTRATOS B2B
                </p>
                <div className="space-y-3">
                  <div className="border-l-2 border-[#3A3A3A] pl-3.5">
                    <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#9E9E9E] uppercase">
                      Equilíbrio operacional
                    </p>
                    <p className="font-mono-tech mt-1 text-[13px] text-[#F5F5F5]">
                      {FINANCIAL_SCENARIOS_CONTENT.breakEvenEquation}
                    </p>
                  </div>
                  <div className="border-l-2 border-[#3A3A3A] pl-3.5">
                    <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#9E9E9E] uppercase">
                      Cobertura operacional + investimento no 1.º ano
                    </p>
                    <p className="font-mono-tech mt-1 text-[13px] text-[#F5F5F5]">
                      {FINANCIAL_SCENARIOS_CONTENT.fullCoverageEquation}
                    </p>
                  </div>
                </div>
              </div>

              <p className="font-editorial border-t border-[#202020] pt-4 text-[13px] leading-[1.65] text-[#9E9E9E]">
                {FINANCIAL_SCENARIOS_CONTENT.scopeCaveat}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Financial Sensitivity Simulator */}
        <FinancialSimulator
          accentPrimary={chapter.colors.interactive}
          accentSecondary={chapter.colors.default}
          luminousHex={chapter.lighting.hex}
        />
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 10 — Curveball: diagnóstico e alternativas
   Sober strategic dossier + Impact matrix + DT crisis response + 2x2 Alternatives
   ========================================================================== */
function Chapter10Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const [secIntro, secPrompt, secImpact, secDtCrisis, secAlts] = chapter.sections;

  const guideSteps = pairLabelAndBodyBlocks(
    secPrompt.blocks.slice(4),
    (t) => /^\d{2}\.\s/.test(t),
  );
  const impacts = pairLabelAndBodyBlocks(
    secImpact.blocks.slice(2),
    (t) => /^\d\.\s/.test(t),
  );
  const crisisPhases = pairLabelAndBodyBlocks(
    secDtCrisis.blocks.slice(3),
    (t) => t === t.toUpperCase() && t.length < 25,
  );
  const alternatives = pairLabelAndBodyBlocks(
    secAlts.blocks.slice(1, 9),
    (t) => t.startsWith('ALTERNATIVA '),
  );

  return (
    <div className="space-y-24">
      {/* Section 1: Confidential brief framing */}
      <section className="grid items-start gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="max-w-[65ch] space-y-6">
          <SectionHeading title={textOf(secIntro, 0)} accentColor={accent} />
          {renderTextLines(textOf(secIntro, 1), accent, 'ch10-intro')}
        </div>

        <div
          className="border border-[#2A2A2A] bg-[#111111] p-7"
          style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
        >
          <p
            className="font-mono-tech text-[10.5px] tracking-[0.2em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secIntro, 2)}
          </p>
          <div className="mt-4">{renderTextLines(textOf(secIntro, 3), accent, 'ch10-meta')}</div>
        </div>
      </section>

      {/* Section 2: Verbatim Curveball prompt + 5-step resolution guide */}
      <section className="border-t border-[#222222] pt-16">
        <SectionHeading
          title={textOf(secPrompt, 0)}
          accentColor={accent}
          eyebrow={textOf(secPrompt, 1)}
        />
        <blockquote
          className="border border-[#262626] bg-[#101010] p-8 font-editorial text-[19px] leading-[1.65] text-[#F2F2F2] md:p-10 md:text-[21px]"
          style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
        >
          {textOf(secPrompt, 2)}
        </blockquote>

        <div className="mt-12">
          <p
            className="font-mono-tech mb-6 text-[10.5px] tracking-[0.2em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secPrompt, 3)}
          </p>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {guideSteps.map((step, idx) => (
              <li key={idx} className="border-t border-[#2A2A2A] pt-4">
                <p className="font-mono-tech text-[11px] font-medium tracking-[0.14em] text-[#F2F2F2]">
                  {step.label}
                </p>
                <p className="font-editorial mt-2.5 text-[14px] leading-relaxed text-[#BDBDBD]">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 3: 5-dimension impact analysis */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secImpact, 0)} accentColor={accent} />
          {renderTextLines(textOf(secImpact, 1), accent, 'ch10-imp')}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {impacts.map((imp, idx) => (
            <div key={idx} className="border border-[#222222] bg-[#0F0F0F] p-5">
              <p
                className="font-mono-tech text-[10.5px] tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {imp.label}
              </p>
              <p className="font-editorial mt-3 text-[14px] leading-relaxed text-[#DCDCDC]">
                {imp.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Applying Design Thinking to the crisis */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secDtCrisis, 0)} accentColor={accent} />
          {renderTextLines(textOf(secDtCrisis, 1), accent, 'ch10-dtc')}
          <p className="font-editorial border-y border-[#242424] py-5 text-[18px] leading-relaxed text-[#EBEBEB]">
            {textOf(secDtCrisis, 2)}
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#1E1E1E] border-y border-[#1E1E1E]">
          {crisisPhases.map((p, idx) => (
            <div key={idx} className="grid gap-3 py-5 md:grid-cols-[180px_1fr]">
              <span
                className="font-mono-tech text-[11px] font-medium tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {p.label}
              </span>
              <p className="font-editorial text-[15px] leading-relaxed text-[#DCDCDC]">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: 4 Strategic Alternatives + Personal Strategic Assessment */}
      <section className="border-t border-[#222222] pt-16">
        <SectionHeading title={textOf(secAlts, 0)} accentColor={accent} />

        <div className="grid gap-6 md:grid-cols-2">
          {alternatives.map((alt, idx) => (
            <article
              key={idx}
              className="border border-[#242424] bg-[#101010] p-7"
              style={idx === 1 ? { borderColor: accent } : undefined}
            >
              <h3
                className="font-mono-tech text-[11px] font-medium tracking-[0.14em] uppercase"
                style={{ color: idx === 1 ? accent : '#EBEBEB' }}
              >
                {alt.label}
              </h3>
              <div className="mt-4">{renderTextLines(alt.body, accent, `ch10-alt-${idx}`)}</div>
            </article>
          ))}
        </div>

        <div
          className="mt-10 border border-[#262626] bg-[#111111] p-7 md:p-9"
          style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
        >
          <p
            className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secAlts, 9)}
          </p>
          <p className="font-editorial mt-4 text-[16.5px] leading-[1.8] text-[#EBEBEB]">
            {textOf(secAlts, 10)}
          </p>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 11 — Curveball: decisão e adaptação
   Decision + Repositioning + 14-Day Typographic Timeline + Public Statement + Indicators
   ========================================================================== */
function Chapter11Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const [secDec, secRepo, secPlan, secStmt, secPartner, secRes, secSynth] = chapter.sections;

  const timelineSteps = pairLabelAndBodyBlocks(
    secPlan.blocks.slice(1, 11),
    (t) => t.startsWith('DIAS '),
  );

  return (
    <div className="space-y-24">
      {/* Section 1: Decision & identity preservation */}
      <section className="grid items-start gap-12 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="max-w-[65ch] space-y-6">
          <SectionHeading title={textOf(secDec, 0)} accentColor={accent} />
          {renderTextLines(textOf(secDec, 1), accent, 'ch11-dec')}
        </div>

        <div className="space-y-6">
          <div
            className="border border-[#262626] bg-[#101010] p-7"
            style={{ borderTopWidth: '2px', borderTopColor: accent }}
          >
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secDec, 2)}
            </p>
            <p className="font-brand mt-3 text-[20px] font-bold leading-snug text-[#F5F5F5]">
              {textOf(secDec, 3)}
            </p>
          </div>
          <div className="border border-[#222222] bg-[#0F0F0F] p-7">
            <h3
              className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secDec, 4)}
            </h3>
            {renderTextLines(textOf(secDec, 5), accent, 'ch11-safe')}
          </div>
        </div>
      </section>

      {/* Section 2: Repositioning & Preserve vs Adapt */}
      <section className="border-t border-[#222222] pt-16">
        <SectionHeading
          title={textOf(secRepo, 0)}
          accentColor={accent}
          eyebrow={textOf(secRepo, 1)}
        />
        <PullQuote text={textOf(secRepo, 2)} accentColor={accent} />
        <div className="max-w-[68ch]">{renderTextLines(textOf(secRepo, 3), accent, 'ch11-repo')}</div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="border border-[#242424] bg-[#101010] p-7">
            <h3
              className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secRepo, 4)}
            </h3>
            {renderTextLines(textOf(secRepo, 5), accent, 'ch11-pres')}
          </div>
          <div className="border border-[#242424] bg-[#101010] p-7">
            <h3
              className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secRepo, 6)}
            </h3>
            {renderTextLines(textOf(secRepo, 7), accent, 'ch11-adap')}
          </div>
        </div>
      </section>

      {/* Section 3: 14-Day Typographic Timeline */}
      <section className="border-t border-[#222222] pt-16">
        <SectionHeading
          title={textOf(secPlan, 0)}
          accentColor={accent}
          eyebrow="LINHA TEMPORAL OPERACIONAL"
        />

        <ol className="relative space-y-8 border-l border-[#2B2B2B] pl-7 md:pl-10">
          {timelineSteps.map((step, idx) => (
            <li key={idx} className="relative">
              <span
                className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 rounded-full md:-left-[45px]"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
              />
              <p
                className="font-mono-tech text-[11px] font-medium tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {step.label}
              </p>
              <p className="font-editorial mt-2.5 max-w-[66ch] text-[15.5px] leading-[1.78] text-[#DFDFDF]">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <AnalyticalBoardFigure
            src={COMPLEMENTARY_VISUALS.curveballPlan14Days.siteSrc}
            alt={COMPLEMENTARY_VISUALS.curveballPlan14Days.alt}
            editorialTag={COMPLEMENTARY_VISUALS.curveballPlan14Days.editorialTag}
            caption={COMPLEMENTARY_VISUALS.curveballPlan14Days.caption}
            accentColor={accent}
            testId="ch11-14day-board"
          />
        </div>

        <PullQuote text={textOf(secPlan, 11)} accentColor={accent} />
      </section>

      {/* Section 4: Hypothetical Public Statement */}
      <section className="grid items-start gap-12 border-t border-[#222222] pt-16 lg:grid-cols-[1fr_1fr]">
        <div>
          <SectionHeading
            title={textOf(secStmt, 0)}
            accentColor={accent}
            eyebrow={textOf(secStmt, 1)}
          />
          <blockquote
            className="border border-[#2A2A2A] bg-[#111111] p-7 md:p-8"
            style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
          >
            {renderTextLines(textOf(secStmt, 2), accent, 'ch11-quote')}
          </blockquote>
        </div>

        <div className="border border-[#222222] bg-[#0F0F0F] p-7 lg:mt-14">
          <h3
            className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secStmt, 3)}
          </h3>
          {renderTextLines(textOf(secStmt, 4), accent, 'ch11-posture')}
        </div>
      </section>

      {/* Section 5: Local partner management */}
      <section className="grid items-start gap-12 border-t border-[#222222] pt-16 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="max-w-[65ch] space-y-6">
          <SectionHeading title={textOf(secPartner, 0)} accentColor={accent} />
          {renderTextLines(textOf(secPartner, 1), accent, 'ch11-part')}
        </div>

        <div className="space-y-6">
          <div className="border border-[#242424] bg-[#101010] p-6">
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secPartner, 2)}
            </p>
            <div className="mt-3">{renderTextLines(textOf(secPartner, 3), accent, 'ch11-altp')}</div>
          </div>
          <div className="border border-[#242424] bg-[#0F0F0F] p-6">
            <p
              className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secPartner, 4)}
            </p>
            <p className="font-editorial mt-3 text-[14.5px] leading-relaxed text-[#DCDCDC]">
              {textOf(secPartner, 5)}
            </p>
          </div>
        </div>
      </section>

      {/* Section 6: Resources, justification & 7 decision indicators */}
      <section className="border-t border-[#222222] pt-16">
        <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-[65ch] space-y-6">
            <SectionHeading title={textOf(secRes, 0)} accentColor={accent} />
            {renderTextLines(textOf(secRes, 1), accent, 'ch11-res')}
          </div>

          <div className="border border-[#242424] bg-[#101010] p-7">
            <h3
              className="font-mono-tech mb-5 text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secRes, 2)}
            </h3>
            <ol className="divide-y divide-[#1E1E1E]">
              {secRes.blocks.slice(3, 10).map((ind, idx) => (
                <li key={idx} className="font-editorial py-3 text-[14.5px] text-[#E2E2E2]">
                  {ind.text}
                </li>
              ))}
            </ol>
            <p className="font-mono-tech mt-5 border-t border-[#1E1E1E] pt-4 text-[10.5px] text-[#8E8E8E]">
              {textOf(secRes, 10)}
            </p>
          </div>
        </div>
      </section>

      {/* Section 7: Evolução do Raciocínio Individual (#17) + Individual Response Synthesis */}
      <section className="space-y-14 border-t border-[#222222] pt-16">
        <div
          data-testid="ch11-reasoning-evolution"
          className="border border-[#242424] bg-[#0F0F0F] p-6 md:p-8"
        >
          <p
            className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            SÍNTESE RETROSPETIVA · PERCURSO DE DECISÃO INDIVIDUAL
          </p>
          <h3 className="font-brand mt-2.5 text-[22px] leading-snug font-bold text-[#F5F5F5] md:text-[26px]">
            {CURVEBALL_REASONING_EVOLUTION.title}
          </h3>
          <p className="font-editorial mt-3 max-w-[72ch] text-[15px] leading-[1.78] text-[#CCCCCC]">
            {CURVEBALL_REASONING_EVOLUTION.intro}
          </p>

          <ol className="mt-8 grid gap-4 md:grid-cols-5">
            {CURVEBALL_REASONING_EVOLUTION.steps.map((step, idx) => (
              <li
                key={step.num}
                className="flex flex-col border border-[#222222] bg-[#121212] p-4"
                style={{ borderTopWidth: '2px', borderTopColor: accent }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-tech text-[10.5px] font-semibold tracking-[0.16em]"
                    style={{ color: accent }}
                  >
                    {step.num}
                  </span>
                  {idx < CURVEBALL_REASONING_EVOLUTION.steps.length - 1 && (
                    <span
                      className="font-mono-tech hidden text-[11px] text-[#555555] md:inline"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  )}
                </div>
                <p className="font-brand mt-2 text-[15px] font-bold text-[#F3F3F3]">
                  {step.stage}
                </p>
                <p className="font-editorial mt-2 text-[13px] leading-[1.64] text-[#BDBDBD]">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>

          <p className="font-mono-tech mt-6 border-t border-[#1E1E1E] pt-4 text-[10.5px] leading-relaxed text-[#9A9A9A]">
            {CURVEBALL_REASONING_EVOLUTION.disclaimer}
          </p>
        </div>

        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secSynth, 0)} accentColor={accent} />
          {renderTextLines(textOf(secSynth, 1), accent, 'ch11-synth')}
          <PullQuote text={textOf(secSynth, 2)} accentColor={accent} />
          <p className="font-mono-tech text-[11px] tracking-[0.12em] text-[#9E9E9E] uppercase">
            {textOf(secSynth, 3)}
          </p>
        </div>

        <div className="border border-[#242424] bg-[#101010] p-7">
          <h3
            className="font-mono-tech mb-4 text-[10.5px] tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secSynth, 4)}
          </h3>
          {renderTextLines(textOf(secSynth, 5), accent, 'ch11-art')}
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 12 — Reflexão e evolução pessoal
   Generous essay typography + 4 growth pillars + 5 retrospective points + personal memory
   ========================================================================== */
function Chapter12Layout({ chapter }: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secGrowth, secRetro, secMem, secFuture] = chapter.sections;

  const dailyBreaksSequence = getMediaSequence(chapter, 'ch12-daily-breaks');
  const corridorVideo = chapter.curatedMedia.find((m) => m.type === 'video');

  const pillars = pairLabelAndBodyBlocks(
    secGrowth.blocks.slice(2),
    (t) => t === t.toUpperCase() && t.length < 40,
  );
  const retroItems = pairLabelAndBodyBlocks(
    secRetro.blocks.slice(2, 12),
    (t) => /^\d\.\s/.test(t),
  );

  return (
    <div className="space-y-24">
      {/* Section 1: Growth + 4 pillars */}
      <section className="space-y-12">
        <div className="max-w-[66ch] space-y-6">
          <SectionHeading title={textOf(secGrowth, 0)} accentColor={accent} />
          {renderTextLines(textOf(secGrowth, 1), accent, 'ch12-grow')}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, idx) => (
            <div
              key={idx}
              className="border border-[#222222] bg-[#101010] p-6"
              style={{ borderTopWidth: '2px', borderTopColor: accent }}
            >
              <p
                className="font-mono-tech text-[10.5px] tracking-[0.16em] uppercase"
                style={{ color: accent }}
              >
                {p.label}
              </p>
              <p className="font-editorial mt-3 text-[14.5px] leading-relaxed text-[#DCDCDC]">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Retrospective analysis */}
      <section className="grid items-start gap-12 border-t border-[#222222] pt-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-[65ch] space-y-6">
          <SectionHeading title={textOf(secRetro, 0)} accentColor={accent} />
          {renderTextLines(textOf(secRetro, 1), accent, 'ch12-retro')}
          <PullQuote text={textOf(secRetro, 12)} accentColor={accent} />
        </div>

        <ol className="divide-y divide-[#202020] border-y border-[#202020]">
          {retroItems.map((item, idx) => (
            <li key={idx} className="py-5">
              <p className="font-brand text-[17px] font-bold text-[#F2F2F2]">{item.label}</p>
              <p className="font-editorial mt-1.5 text-[14.5px] leading-relaxed text-[#BDBDBD]">
                {item.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Section 3: Personal memory (senhoras dos iPhones — typographic focus) */}
      <section className="space-y-16 border-t border-[#222222] pt-16">
        <div className="mx-auto max-w-[72ch] border border-[#242424] bg-[#101010] p-8 md:p-12">
          <SectionHeading
            title={textOf(secMem, 0)}
            accentColor={accent}
            eyebrow="MEMÓRIA PESSOAL DO PERCURSO"
          />
          {renderTextLines(textOf(secMem, 1), accent, 'ch12-mem')}
          <PullQuote text={textOf(secMem, 2)} accentColor={accent} />
        </div>

        {/* Balanced Photo Sequence + Campus Corridor Video */}
        {dailyBreaksSequence.length > 0 && corridorVideo && (
          <CompositionPhotoAndVideo
            photo={dailyBreaksSequence}
            video={corridorVideo}
            accentColor={accent}
            glowRgb={glow}
            eyebrow="MEMÓRIAS DO QUOTIDIANO ACADÉMICO · PAUSAS NO CAMPUS"
            sharedAspectRatio="3 / 4"
          />
        )}
      </section>

      {/* Section 4: Future competencies & goals */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secFuture, 0)} accentColor={accent} />
          {renderTextLines(textOf(secFuture, 1), accent, 'ch12-fut')}
        </div>

        <div className="mt-10 border border-[#242424] bg-[#0F0F0F] p-7">
          <h3
            className="font-mono-tech mb-3 text-[11px] tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            {textOf(secFuture, 2)}
          </h3>
          <p className="font-editorial text-[16px] leading-[1.8] text-[#E6E6E6]">
            {textOf(secFuture, 3)}
          </p>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 13 — Arquivo, referências e conclusão
   Complementary classroom gallery + Evidence Archive with real internal links
   (zero buttons for missing files!) + APA 7 References + Credits + Conclusion
   ========================================================================== */
const EVIDENCE_CHAPTER_LINKS: Record<string, { chapterIndex: number; label: string }> = {
  'DOCUMENTO 01': { chapterIndex: 3, label: 'Ver no Capítulo 04' },
  'DOCUMENTO 02': { chapterIndex: 4, label: 'Ver no Capítulo 05' },
  'DOCUMENTO 05': { chapterIndex: 5, label: 'Ver no Capítulo 06' },
  'DOCUMENTO 06': { chapterIndex: 6, label: 'Ver no Capítulo 07' },
  'DOCUMENTO 08': { chapterIndex: 9, label: 'Ver no Capítulo 10' },
};

function Chapter13Layout({
  chapter,
  onJumpToChapter,
  onScrollTop,
}: ChapterContentProps) {
  const accent = chapter.colors.interactive;
  const glow = chapter.lighting.primaryRgb;
  const [secMemImg, secComp, secArchive, secRefs, secCredits, secConc] = chapter.sections;

  const closingPhotoSequence = getMediaSequence(chapter, 'ch13-closing-sequence');
  const closingVideo = chapter.curatedMedia.find((m) => m.type === 'video');

  const docs = pairLabelAndBodyBlocks(
    secArchive.blocks.slice(2, 18),
    (t) => t.startsWith('DOCUMENTO '),
  );

  return (
    <div className="space-y-24">
      {/* Section 1 & 2: Closing classroom notes + Balanced 2-Column Photo Sequence & Closing Video */}
      <section className="space-y-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-4">
            <SectionHeading title={textOf(secMemImg, 0)} accentColor={accent} />
            {renderTextLines(textOf(secMemImg, 1), accent, 'ch13-m1')}
          </div>
          <div className="space-y-4">
            <SectionHeading title={textOf(secComp, 0)} accentColor={accent} />
            {renderTextLines(textOf(secComp, 1), accent, 'ch13-m2')}
          </div>
        </div>

        {closingPhotoSequence.length > 0 && closingVideo && (
          <CompositionPhotoAndVideo
            photo={closingPhotoSequence}
            video={closingVideo}
            accentColor={accent}
            glowRgb={glow}
            eyebrow="REGISTO DE ENCERRAMENTO · CAMPUS IPAM"
            sharedAspectRatio="3 / 4"
          />
        )}
      </section>

      {/* Section 3: Evidence Archive (real internal links ONLY for available chapters, never fake buttons) */}
      <section className="border-t border-[#222222] pt-16">
        <div className="max-w-[68ch] space-y-4">
          <SectionHeading
            title={textOf(secArchive, 0)}
            accentColor={accent}
            eyebrow="INVENTÁRIO DOCUMENTAL"
          />
          {renderTextLines(textOf(secArchive, 1), accent, 'ch13-arch-intro')}
        </div>

        <div className="mt-10 divide-y divide-[#1F1F1F] border-y border-[#1F1F1F]">
          {docs.map((doc, idx) => {
            const internalLink = EVIDENCE_CHAPTER_LINKS[doc.label];
            return (
              <div
                key={idx}
                className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p
                    className="font-mono-tech text-[10.5px] tracking-[0.18em] uppercase"
                    style={{ color: accent }}
                  >
                    {doc.label}
                  </p>
                  <p className="font-editorial text-[15px] leading-relaxed text-[#E2E2E2]">
                    {doc.body}
                  </p>
                </div>

                {internalLink ? (
                  <button
                    type="button"
                    onClick={() => onJumpToChapter(internalLink.chapterIndex)}
                    className="font-mono-tech inline-flex shrink-0 items-center gap-1.5 border border-[#343434] px-3.5 py-2 text-[10px] tracking-[0.14em] text-[#EBEBEB] uppercase transition-colors hover:border-[#EBEBEB] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#EBEBEB]"
                  >
                    <span>{internalLink.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="font-mono-tech shrink-0 text-[10px] tracking-[0.14em] text-[#6E6E6E] uppercase">
                    Registo não anexado
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 max-w-[70ch] space-y-4">
          <p className="font-mono-tech text-[11px] leading-relaxed text-[#9A9A9A]">
            {textOf(secArchive, 18)}
          </p>
          <p className="font-editorial text-[14.5px] leading-relaxed text-[#BDBDBD]">
            {textOf(secArchive, 19)}
          </p>
        </div>
      </section>

      {/* Section 4: APA 7 Bibliographic References, Primary Sources & Statistical Market Sources */}
      <section className="border-t border-[#222222] pt-16">
        <SectionHeading title={textOf(secRefs, 0)} accentColor={accent} />

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="border border-[#222222] bg-[#0F0F0F] p-7">
            <h3
              className="font-mono-tech mb-5 text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secRefs, 1)}
            </h3>
            <ul className="space-y-3.5">
              {textOf(secRefs, 2)
                .split('\n')
                .map((ref) => ref.trim())
                .filter(Boolean)
                .map((ref, idx) => (
                  <li
                    key={idx}
                    className="font-editorial pl-5 -indent-5 text-[14px] leading-[1.7] text-[#DCDCDC]"
                  >
                    {ref}
                  </li>
                ))}
            </ul>
          </div>

          <div className="border border-[#222222] bg-[#0F0F0F] p-7">
            <h3
              className="font-mono-tech mb-5 text-[10.5px] tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              {textOf(secRefs, 3)}
            </h3>
            {renderTextLines(textOf(secRefs, 4), accent, 'ch13-prim')}
            <p className="font-mono-tech mt-6 border-t border-[#1E1E1E] pt-4 text-[11px] leading-relaxed text-[#8E8E8E]">
              {textOf(secRefs, 5)}
            </p>
          </div>
        </div>

        {/* External Statistical & Market Sources used in Chapter 09 Simulation */}
        <div className="mt-10 border border-[#222222] bg-[#0F0F0F] p-7">
          <h3
            className="font-mono-tech mb-5 text-[10.5px] tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            FONTES ESTATÍSTICAS E DE MERCADO (SIMULAÇÃO DE INTERNACIONALIZAÇÃO — CAPÍTULO 09)
          </h3>
          <ul className="space-y-4">
            {EXTRA_EXTERNAL_REFERENCES.map((ref) => (
              <li
                key={ref.url}
                className="flex flex-col justify-between gap-2 border-b border-[#1D1D1D] pb-4 last:border-b-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <div className="space-y-1">
                  <p className="font-editorial text-[14px] leading-[1.7] text-[#DCDCDC]">
                    {ref.citation}
                  </p>
                  {ref.note && (
                    <p className="font-editorial text-[12.5px] leading-[1.6] text-[#9A9A9A]">
                      {ref.note}
                    </p>
                  )}
                </div>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech inline-flex shrink-0 items-center gap-1 text-[10px] tracking-[0.14em] uppercase transition-opacity hover:opacity-75"
                  style={{ color: accent }}
                >
                  <span>FONTE OFICIAL</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 5: Credits, Rights & Clear Distinction between Personal Archive, Academic Records & Soundtrack */}
      <section className="space-y-10 border-t border-[#222222] pt-16">
        <div className="max-w-[70ch] space-y-5">
          <SectionHeading
            title={textOf(secCredits, 0)}
            accentColor={accent}
            eyebrow="CRÉDITOS, DIREITOS E INTEGRIDADE ACADÉMICA"
          />
          {renderTextLines(textOf(secCredits, 1), accent, 'ch13-cred1')}
          {renderTextLines(textOf(secCredits, 2), accent, 'ch13-cred2')}
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="border border-[#222222] bg-[#0F0F0F] p-6">
            <h3
              className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              ARQUIVO PESSOAL DA AUTORA
            </h3>
            <p className="font-editorial mt-3 text-[13.5px] leading-[1.72] text-[#D0D0D0]">
              Exclusivamente as dez fotografias e o registo em vídeo da infância (Capítulos 01 e
              02) retratam Paloma Alexandra Jones Manuel e pertencem ao seu arquivo pessoal.
            </p>
          </div>

          <div className="border border-[#222222] bg-[#0F0F0F] p-6">
            <h3
              className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              REGISTOS ACADÉMICOS E COLETIVOS
            </h3>
            <p className="font-editorial mt-3 text-[13.5px] leading-[1.72] text-[#D0D0D0]">
              Todas as restantes fotografias e vídeos atuais (incluindo registos de deslocações e
              quotidiano académico) documentam colegas, a docente Mafalda Silva, o campus do IPAM
              e a demonstração do protótipo coletivo AlibiJá.
            </p>
          </div>

          <div className="border border-[#222222] bg-[#0F0F0F] p-6">
            <h3
              className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accent }}
            >
              CRÉDITOS MUSICAIS · C418
            </h3>
            <p className="font-editorial mt-3 text-[13.5px] leading-[1.72] text-[#D0D0D0]">
              Banda sonora ambiente de C418 (<em>Minecraft — Volume Alpha</em> e{' '}
              <em>Volume Beta</em>):{' '}
              {MUSIC_ENVIRONMENTS.map((m) => m.title).join(', ')}. Utilização exclusivamente
              ambiental no contexto académico; os ficheiros de áudio não são disponibilizados para
              transferência.
            </p>
          </div>
        </div>
      </section>

      {/* Section 6: Final Academic Conclusion */}
      <section className="border-t border-[#222222] pt-16">
        <div className="mx-auto max-w-[68ch] space-y-6">
          <SectionHeading title={textOf(secConc, 0)} accentColor={accent} />
          {renderTextLines(textOf(secConc, 1), accent, 'ch13-conc')}
          <div className="font-mono-tech pt-4 text-[11.5px] leading-[1.8] tracking-[0.12em] text-[#A8A8A8] uppercase">
            {textOf(secConc, 2)
              .split('\n')
              .map((l, i) => (
                <p key={i}>{l}</p>
              ))}
          </div>
        </div>
      </section>

      {/* Minimalist Academic Footer & Direct Academic PDF Download (exclusively at end of Chapter 13) */}
      <AcademicFooter onScrollTop={onScrollTop} />
    </div>
  );
}

/**
 * Dispatches each of the 13 chapters to its bespoke editorial composition,
 * with a fallback generic renderer ensuring no section can ever be missed.
 */
export function ChapterContent({
  chapter,
  onJumpToChapter,
  onScrollTop,
}: ChapterContentProps) {
  const accent = chapter.colors.interactive;

  const renderBody = () => {
    switch (chapter.id) {
      case '01':
        return <Chapter01Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '02':
        return <Chapter02Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '03':
        return <Chapter03Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '04':
        return <Chapter04Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '05':
        return <Chapter05Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '06':
        return <Chapter06Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '07':
        return <Chapter07Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '08':
        return <Chapter08Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '09':
        return <Chapter09Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '10':
        return <Chapter10Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '11':
        return <Chapter11Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '12':
        return <Chapter12Layout chapter={chapter} onJumpToChapter={onJumpToChapter} />;
      case '13':
        return (
          <Chapter13Layout
            chapter={chapter}
            onJumpToChapter={onJumpToChapter}
            onScrollTop={onScrollTop}
          />
        );
      default:
        return (
          <div className="space-y-16">
            {chapter.sections.map((sec, idx) => (
              <GenericSectionRenderer key={idx} section={sec} accentColor={accent} />
            ))}
          </div>
        );
    }
  };

  return (
    <article className="mx-auto w-full max-w-[1320px] select-text px-6 pt-16 pb-12 text-[#EBEBEB] sm:px-10 lg:px-16 md:pt-20">
      {/* Chapter Editorial Title Header — Swiss 12-column alignment */}
      <header className="mb-16 border-b border-[#242424] pb-12 md:mb-20 md:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p
            className="font-mono-tech text-[11px] font-medium tracking-[0.2em] uppercase"
            style={{ color: accent }}
          >
            {chapter.kicker}
          </p>
          <p className="font-mono-tech text-[10.5px] tracking-[0.16em] text-[#848484] uppercase">
            CAPÍTULO {chapter.id} DE 13
          </p>
        </div>
        <h1 className="font-brand mt-5 max-w-[22ch] text-[34px] leading-[1.06] font-extrabold tracking-[-0.02em] text-[#FFFFFF] [text-wrap:balance] sm:text-[46px] md:text-[56px]">
          {chapter.title}.
        </h1>
        <p className="font-editorial mt-5 max-w-[64ch] text-[15.5px] leading-[1.74] text-[#A8A8A8] md:text-[17px]">
          {chapter.summary}
        </p>
      </header>

      {renderBody()}
    </article>
  );
}
