import { useState, type MouseEvent } from 'react';
import { BookOpen, Check, Download, FileText } from 'lucide-react';
import { DIARY_META } from '../data/diaryData';
import { useReadingMode } from '../context/ReadingModeContext';
import {
  ACADEMIC_PDF_FILENAME,
  getAcademicPdfUrl,
  triggerAcademicPdfDownload,
} from '../utils/academicPdfDownload';

export type RouteSection = 'WORK' | 'INDEX' | 'ARCHIVE' | 'INFO';

interface MenuButtonProps {
  isOpen: boolean;
  isLightButton: boolean; // true on dark surfaces (white circle, black lines), false on light home (black circle, white lines)
  onToggle: () => void;
}

/**
 * Minimal circular menu button (top-right corner) containing two thin horizontal lines
 * that smoothly morph into an X when open, switching cleanly between black and white surfaces.
 */
export function MenuButton({ isOpen, isLightButton, onToggle }: MenuButtonProps) {
  const bgColor = isOpen || isLightButton ? '#F3F3F3' : '#0A0A0A';
  const lineColor = isOpen || isLightButton ? '#0A0A0A' : '#F3F3F3';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
      aria-expanded={isOpen}
      data-testid="menu-toggle-button"
      className="fixed top-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-400 focus-visible:outline-1 focus-visible:outline-offset-4 md:top-8 md:right-9"
      style={{
        backgroundColor: bgColor,
        outlineColor: bgColor,
      }}
    >
      <span className="relative block h-2.5 w-4">
        <span
          className="absolute left-0 block h-[1.25px] w-full transition-transform duration-300"
          style={{
            backgroundColor: lineColor,
            top: isOpen ? '4.5px' : '2px',
            transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
          }}
        />
        <span
          className="absolute left-0 block h-[1.25px] w-full transition-transform duration-300"
          style={{
            backgroundColor: lineColor,
            top: isOpen ? '4.5px' : '7px',
            transform: isOpen ? 'rotate(-45deg)' : 'rotate(0deg)',
          }}
        />
      </span>
    </button>
  );
}

interface MenuOverlayProps {
  isOpen: boolean;
  activeSection: RouteSection;
  onSelectSection: (section: RouteSection) => void;
  onClose: () => void;
}

const MENU_ITEMS: Array<{ id: RouteSection; num: string; label: string; hint: string }> = [
  { id: 'WORK', num: '01', label: 'PELÍCULA', hint: 'Navegação cinematográfica 3D' },
  { id: 'INDEX', num: '02', label: 'CAPÍTULOS', hint: 'Índice integral de 13 capítulos' },
  { id: 'ARCHIVE', num: '03', label: 'ARQUIVO', hint: 'Registos fotográficos, vídeos e evidências' },
  { id: 'INFO', num: '04', label: 'SOBRE', hint: 'Enquadramento académico e ficha técnica' },
];

export function MenuOverlay({
  isOpen,
  activeSection,
  onSelectSection,
  onClose,
}: MenuOverlayProps) {
  const { readingMode, toggleReadingMode } = useReadingMode();
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'loading' | 'done' | 'error'>(
    'idle',
  );
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const pdfUrl = getAcademicPdfUrl();

  if (!isOpen) return null;

  const handleDownloadPdf = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (downloadStatus === 'loading') return;
    setDownloadStatus('loading');
    setDownloadError(null);

    const result = await triggerAcademicPdfDownload(pdfUrl);
    if (result.ok) {
      setDownloadStatus('done');
      window.setTimeout(() => setDownloadStatus('idle'), 3200);
    } else {
      setDownloadStatus('error');
      setDownloadError(result.error ?? 'Não foi possível transferir o documento.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Navegação do diário de bordo"
      data-testid="menu-overlay"
      className="no-scrollbar fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#0B0B0B] px-6 py-8 text-[#EBEBEB] md:px-9 md:py-9"
    >
      {/* Top-left wordmark inside menu */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => {
            onSelectSection('WORK');
            onClose();
          }}
          className="font-brand text-[13px] font-extrabold tracking-[0.06em] text-[#F3F3F3] uppercase"
        >
          {DIARY_META.title}
        </button>
      </div>

      {/* Centered restrained vertical navigation */}
      <nav
        aria-label="Navegação principal"
        className="my-auto flex flex-col items-start gap-4 py-8 md:gap-5 md:pl-[14vw]"
      >
        {MENU_ITEMS.map((item, idx) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onClose();
              }}
              className="hc-reveal group flex items-baseline gap-5 py-1 text-left focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#E5E5E5]"
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#6E6E6E]">
                {item.num}
              </span>
              <span className="flex flex-col">
                <span
                  className={`font-brand text-3xl font-bold tracking-[0.04em] uppercase transition-colors md:text-5xl ${
                    isActive
                      ? 'text-[#FFFFFF]'
                      : 'text-[#666666] group-hover:text-[#EBEBEB]'
                  }`}
                >
                  {item.label}
                </span>
                <span className="font-mono-tech mt-1 text-[10px] tracking-[0.12em] text-[#666666] uppercase transition-colors group-hover:text-[#9A9A9A]">
                  {item.hint}
                </span>
              </span>
            </button>
          );
        })}

        {/* Discreet MODO DE LEITURA & TRANSFERIR TRABALHO ACADÉMICO (PDF) utility rows */}
        <div className="mt-5 w-full max-w-[480px] divide-y divide-[#1E1E1E] border-y border-[#1E1E1E]">
          <div className="py-5">
            <button
              type="button"
              role="switch"
              aria-checked={readingMode}
              onClick={toggleReadingMode}
              data-testid="reading-mode-toggle"
              className="group flex w-full items-center justify-between gap-4 py-0.5 text-left focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#E5E5E5]"
            >
              <span className="flex items-start gap-3.5">
                <BookOpen
                  className={`mt-0.5 h-4 w-4 shrink-0 transition-colors ${
                    readingMode ? 'text-[#D9C6A0]' : 'text-[#6E6E6E] group-hover:text-[#B8B8B8]'
                  }`}
                  aria-hidden="true"
                />
                <span className="flex flex-col">
                  <span className="font-mono-tech text-[11px] font-medium tracking-[0.18em] text-[#E5E5E5] uppercase">
                    MODO DE LEITURA
                  </span>
                  <span className="font-editorial mt-0.5 text-[12.5px] leading-relaxed text-[#7E7E7E]">
                    Pausa flutuação, vídeos automáticos e música ambiente para leitura confortável.
                  </span>
                </span>
              </span>

              <span
                className={`font-mono-tech shrink-0 border px-2.5 py-1 text-[9.5px] tracking-[0.16em] uppercase transition-colors ${
                  readingMode
                    ? 'border-[#D9C6A0] bg-[#D9C6A0]/12 text-[#D9C6A0]'
                    : 'border-[#2E2E2E] text-[#8E8E8E] group-hover:border-[#6E6E6E] group-hover:text-[#D8D8D8]'
                }`}
              >
                {readingMode ? 'ATIVO' : 'DESATIVO'}
              </span>
            </button>
          </div>

          <div className="py-5">
            <a
              href={pdfUrl}
              download={ACADEMIC_PDF_FILENAME}
              onClick={handleDownloadPdf}
              data-testid="menu-download-academic-pdf-link"
              data-download-status={downloadStatus}
              className="group flex w-full items-center justify-between gap-4 py-0.5 text-left transition-opacity hover:opacity-85 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#E5E5E5]"
            >
              <span className="flex items-start gap-3.5">
                <FileText
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8E8E8E] transition-colors group-hover:text-[#D9C6A0]"
                  aria-hidden="true"
                />
                <span className="flex flex-col">
                  <span className="font-mono-tech text-[11px] font-medium tracking-[0.18em] text-[#E5E5E5] uppercase transition-colors group-hover:text-[#FFFFFF]">
                    TRANSFERIR TRABALHO ACADÉMICO · PDF
                  </span>
                  <span className="font-editorial mt-0.5 text-[12.5px] text-[#7E7E7E]">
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
                  className="h-4 w-4 shrink-0 text-[#8E8E8E] transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-[#FFFFFF]"
                  aria-hidden="true"
                />
              )}
            </a>
            {downloadError && (
              <p role="alert" className="font-editorial mt-2 text-[12px] text-[#D98E82]">
                {downloadError}
              </p>
            )}
          </div>
        </div>
      </nav>

      {/* Quiet bottom colophon strip */}
      <div className="font-mono-tech flex flex-wrap items-center justify-between gap-4 border-t border-[#1F1F1F] pt-5 text-[10px] tracking-[0.16em] text-[#6E6E6E] uppercase">
        <span>
          {DIARY_META.title} · DIÁRIO DE BORDO · {DIARY_META.author}
        </span>
        <span>
          {DIARY_META.institution} · TURMA {DIARY_META.className} · {DIARY_META.academicYear}
        </span>
      </div>
    </div>
  );
}
