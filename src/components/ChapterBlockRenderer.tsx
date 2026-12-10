import { ReactNode } from 'react';
import { DiaryBlock, DiarySection } from '../data/diaryData';

/**
 * Splits a multi-line text block into clean paragraphs or bullet items while preserving 100% of text verbatim.
 */
export function renderTextLines(text: string, accentColor: string, keyPrefix: string): ReactNode {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return null;

  const isAllBullets = lines.every((l) => l.startsWith('•') || l.startsWith('✓'));
  if (isAllBullets) {
    return (
      <ul key={keyPrefix} className="space-y-3.5">
        {lines.map((line, i) => {
          const clean = line.replace(/^[•✓]\s*/, '');
          const isCheck = line.startsWith('✓');
          return (
            <li
              key={`${keyPrefix}-li-${i}`}
              className="font-editorial flex items-start gap-3.5 text-[15.5px] leading-[1.82] tracking-[0.006em] text-[#DADADA]"
            >
              <span
                className="font-mono-tech mt-[5px] shrink-0 text-[11px]"
                style={{ color: accentColor }}
                aria-hidden="true"
              >
                {isCheck ? '✓' : '—'}
              </span>
              <span>{clean}</span>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div key={keyPrefix} className="space-y-4">
      {lines.map((line, i) => {
        const isBullet = line.startsWith('•') || line.startsWith('✓');
        if (isBullet) {
          const clean = line.replace(/^[•✓]\s*/, '');
          return (
            <div
              key={`${keyPrefix}-p-${i}`}
              className="font-editorial flex items-start gap-3.5 text-[15.5px] leading-[1.82] tracking-[0.006em] text-[#DADADA]"
            >
              <span
                className="font-mono-tech mt-[5px] shrink-0 text-[11px]"
                style={{ color: accentColor }}
                aria-hidden="true"
              >
                —
              </span>
              <span>{clean}</span>
            </div>
          );
        }
        return (
          <p
            key={`${keyPrefix}-p-${i}`}
            className="font-editorial text-[16px] leading-[1.84] tracking-[0.006em] text-[#DCDCDC]"
          >
            {line}
          </p>
        );
      })}
    </div>
  );
}

function isUppercaseLabel(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.includes('\n') || trimmed.length > 90 || trimmed.length < 3) return false;
  if (trimmed.startsWith('«')) return false;
  return trimmed === trimmed.toUpperCase() && /[A-ZÀ-Ú]/.test(trimmed);
}

function isPullQuote(text: string): boolean {
  const trimmed = text.trim();
  return trimmed.startsWith('«') && trimmed.endsWith('»');
}

function isSourceNote(text: string): boolean {
  const trimmed = text.trim();
  return (
    trimmed.startsWith('Fonte') ||
    trimmed.startsWith('Nota ') ||
    trimmed.startsWith('Nota de ') ||
    trimmed.startsWith('Data de atribuição') ||
    trimmed.startsWith('Paloma Alexandra Jones Manuel —') ||
    trimmed.startsWith('Paloma Alexandra Jones Manuel •') ||
    trimmed.startsWith('Paloma Alexandra Jones Manuel\nIPAM')
  );
}

/**
 * Pairs sequential [LABEL, BODY] blocks into structured items without losing a single character.
 */
export function pairLabelAndBodyBlocks(
  blocks: DiaryBlock[],
  matcher: (text: string) => boolean,
): Array<{ label: string; body: string }> {
  const pairs: Array<{ label: string; body: string }> = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === 'text' && b.text && matcher(b.text)) {
      const next = blocks[i + 1];
      if (next && next.type === 'text' && next.text && !matcher(next.text)) {
        pairs.push({ label: b.text, body: next.text });
        i++;
      } else {
        pairs.push({ label: b.text, body: '' });
      }
    }
  }
  return pairs;
}

interface SemanticTableProps {
  rows: string[][];
  accentColor: string;
}

export function SemanticTable({ rows, accentColor }: SemanticTableProps) {
  if (!rows || rows.length === 0) return null;
  const [header, ...body] = rows;

  return (
    <div className="my-8 overflow-x-auto border border-[#242424] bg-[#0E0E0E]/90">
      <table className="w-full border-collapse text-left tabular-nums">
        <thead>
          <tr className="border-b border-[#2A2A2A] bg-[#141414]">
            {header.map((cell, idx) => (
              <th
                key={idx}
                scope="col"
                className="font-mono-tech px-5 py-4 text-[10.5px] font-medium tracking-[0.16em] uppercase"
                style={{ color: idx === 0 ? '#F2F2F2' : accentColor }}
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1E1E1E]">
          {body.map((row, rIdx) => (
            <tr key={rIdx} className="transition-colors hover:bg-[#141414]/80">
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={
                    cIdx === 0
                      ? 'font-editorial px-5 py-4 text-[14.5px] leading-relaxed text-[#E5E5E5]'
                      : 'font-mono-tech px-5 py-4 text-[11px] tracking-[0.12em] text-[#A2A2A2] uppercase'
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface GenericSectionProps {
  section: DiarySection;
  accentColor: string;
  hideFirstHeading?: boolean;
}

/**
 * Swiss-editorial semantic renderer for any DiarySection.
 * Uses hairline horizontal dividers and negative space instead of thick left borders.
 */
export function GenericSectionRenderer({
  section,
  accentColor,
  hideFirstHeading = false,
}: GenericSectionProps) {
  return (
    <div className="space-y-6">
      {section.blocks.map((block, bIdx) => {
        if (block.type === 'heading' && block.text) {
          if (hideFirstHeading && bIdx === 0) return null;
          return (
            <h2
              key={bIdx}
              className="font-brand text-[26px] leading-[1.16] font-bold tracking-[-0.015em] text-[#F5F5F5] [text-wrap:balance] md:text-[32px]"
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === 'table' && block.rows) {
          return <SemanticTable key={bIdx} rows={block.rows} accentColor={accentColor} />;
        }

        const text = block.text ?? '';
        if (!text.trim()) return null;

        if (isPullQuote(text)) {
          return (
            <blockquote
              key={bIdx}
              className="my-10 border-y border-[#262626] py-7 font-editorial text-[20px] leading-[1.58] font-normal tracking-[0.005em] text-[#F2F2F2] md:text-[24px]"
            >
              {text}
            </blockquote>
          );
        }

        if (isSourceNote(text)) {
          return (
            <p
              key={bIdx}
              className="font-mono-tech border-t border-[#1F1F1F] pt-4 text-[11px] leading-[1.8] tracking-[0.04em] text-[#8E8E8E]"
            >
              {text.split('\n').map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </p>
          );
        }

        if (isUppercaseLabel(text)) {
          return (
            <h3
              key={bIdx}
              className="font-mono-tech pt-4 text-[11px] font-medium tracking-[0.18em] uppercase"
              style={{ color: accentColor }}
            >
              {text}
            </h3>
          );
        }

        return renderTextLines(text, accentColor, `b-${bIdx}`);
      })}
    </div>
  );
}
