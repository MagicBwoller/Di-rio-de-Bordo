import { useState, type MouseEvent } from 'react';
import { ArrowUp, Check, Download, FileText } from 'lucide-react';
import { DIARY_META } from '../data/diaryData';
import {
  ACADEMIC_PDF_FILENAME,
  getAcademicPdfUrl,
  triggerAcademicPdfDownload,
} from '../utils/academicPdfDownload';

interface AcademicFooterProps {
  onScrollTop?: () => void;
}

/**
 * Minimalist Academic Footer exclusively rendered at the end of Chapter 13.
 * - Matches the refined dark matte editorial aesthetic with thin hairlines and clean negative space.
 * - Includes all required academic identification fields and the direct static PDF download
 *   (`2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.pdf`) via the shared Blob mechanism that
 *   never interrupts music, scroll position, or chapter state.
 */
export function AcademicFooter({ onScrollTop }: AcademicFooterProps) {
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'loading' | 'done' | 'error'>(
    'idle',
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pdfUrl = getAcademicPdfUrl();

  const handleDownloadClick = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (downloadStatus === 'loading') return;
    setDownloadStatus('loading');
    setErrorMsg(null);

    const result = await triggerAcademicPdfDownload(pdfUrl);
    if (result.ok) {
      setDownloadStatus('done');
      window.setTimeout(() => setDownloadStatus('idle'), 3200);
    } else {
      setDownloadStatus('error');
      setErrorMsg(result.error ?? 'Não foi possível transferir o documento.');
    }
  };

  return (
    <footer
      aria-label="Rodapé académico e transferência da versão integral em PDF"
      data-testid="academic-footer"
      className="mt-16 border border-[#222222] bg-[#0D0D0D]/95 px-6 py-10 text-[#EBEBEB] sm:px-10 sm:py-12 md:px-12"
    >
      {/* Top Identity Row */}
      <div className="border-b border-[#202020] pb-8">
        <p className="font-brand text-[22px] font-extrabold tracking-[0.04em] text-[#F5F5F5] uppercase sm:text-[26px]">
          EM PROCESSO.
        </p>
        <p className="font-editorial mt-2 text-[14.5px] leading-relaxed text-[#A3A3A3]">
          {DIARY_META.subtitle}
        </p>
      </div>

      {/* Academic Metadata Columns */}
      <div className="grid grid-cols-1 gap-8 border-b border-[#202020] py-8 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="font-mono-tech text-[9.5px] tracking-[0.18em] text-[#787878] uppercase">
            AUTORA
          </p>
          <p className="font-editorial text-[15px] font-medium text-[#ECECEC]">
            {DIARY_META.author}
          </p>
          <p className="font-editorial text-[13.5px] text-[#B5B5B5]">
            Número de estudante: {DIARY_META.studentNumber}
          </p>
          <p className="font-editorial text-[13.5px] text-[#B5B5B5]">
            Turma: {DIARY_META.className}
          </p>
          <p className="font-editorial text-[13.5px] text-[#9E9E9E]">{DIARY_META.course}</p>
        </div>

        <div className="space-y-1.5 sm:text-right">
          <p className="font-mono-tech text-[9.5px] tracking-[0.18em] text-[#787878] uppercase">
            ENQUADRAMENTO INSTITUCIONAL
          </p>
          <p className="font-editorial text-[15px] font-medium text-[#ECECEC]">
            {DIARY_META.curricularUnit}
          </p>
          <p className="font-editorial text-[13.5px] text-[#B5B5B5]">
            Docente: {DIARY_META.teacher}
          </p>
          <p className="font-editorial text-[13.5px] text-[#B5B5B5]">
            {DIARY_META.institution} — {DIARY_META.academicYear}
          </p>
        </div>
      </div>

      {/* Direct Academic PDF Download Link (never interrupts playback, scroll position, or chapter state) */}
      <div className="border-b border-[#202020] py-6">
        <a
          href={pdfUrl}
          download={ACADEMIC_PDF_FILENAME}
          onClick={handleDownloadClick}
          data-testid="download-academic-pdf-link"
          data-download-status={downloadStatus}
          className="group flex items-center justify-between gap-4 py-2 transition-opacity hover:opacity-85 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#EBEBEB]"
        >
          <span className="flex items-center gap-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#2C2C2C] bg-[#121212] text-[#D8D8D8] transition-colors group-hover:border-[#8E8E8E] group-hover:text-white">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col text-left">
              <span className="font-mono-tech text-[11px] font-medium tracking-[0.16em] text-[#F2F2F2] uppercase sm:text-[12px]">
                TRANSFERIR TRABALHO ACADÉMICO
              </span>
              <span className="font-editorial mt-0.5 text-[13px] text-[#8E8E8E]">
                {downloadStatus === 'loading'
                  ? 'A preparar documento PDF…'
                  : downloadStatus === 'done'
                    ? 'Documento transferido · PDF'
                    : 'Versão integral · PDF'}
              </span>
            </span>
          </span>

          {downloadStatus === 'done' ? (
            <Check className="h-4 w-4 shrink-0 text-[#D9C6A0]" aria-hidden="true" />
          ) : (
            <Download
              className="h-4 w-4 shrink-0 text-[#9E9E9E] transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-[#FFFFFF]"
              aria-hidden="true"
            />
          )}
        </a>
        {errorMsg && (
          <p role="alert" className="font-editorial mt-2 text-[12.5px] text-[#D98E82]">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Quiet Bottom Copyright & Scroll-to-Top Row */}
      <div className="flex items-center justify-between gap-4 pt-6">
        <p className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#6E6E6E] uppercase">
          © 2026 {DIARY_META.author}
        </p>
        {onScrollTop && (
          <button
            type="button"
            onClick={onScrollTop}
            aria-label="Voltar ao topo do capítulo 13"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#242424] text-[#8E8E8E] transition-colors hover:border-[#787878] hover:text-[#FFFFFF] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#EBEBEB]"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </footer>
  );
}
