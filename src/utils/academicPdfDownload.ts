export const ACADEMIC_PDF_FILENAME = '2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.pdf';
export const ACADEMIC_PDF_RELATIVE_PATH = `documents/${ACADEMIC_PDF_FILENAME}`;

/**
 * Resolves the static PDF URL safely against Vite's configured base path
 * (works on root domain, subpath deployments, dev server, and AI Studio preview).
 */
export function getAcademicPdfUrl(baseUrl?: string): string {
  const rawBase =
    baseUrl !== undefined
      ? baseUrl
      : typeof import.meta !== 'undefined' &&
          typeof import.meta.env !== 'undefined' &&
          typeof import.meta.env.BASE_URL === 'string'
        ? import.meta.env.BASE_URL
        : '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${normalizedBase}${ACADEMIC_PDF_RELATIVE_PATH}`;
}

/**
 * Verifies the raw binary payload begins with the standard `%PDF-` signature
 * so an HTML SPA fallback or error page is never downloaded as a corrupt PDF.
 */
export function isPdfMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 5) return false;
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  );
}

export interface PdfDownloadResult {
  ok: boolean;
  bytes?: number;
  error?: string;
}

/**
 * Reliable, zero-navigation static PDF download compatible with Chrome, Safari,
 * Firefox, embedded preview iframes, and published static/Express hosts.
 * Never interrupts Web Audio playback, chapter state, or reading scroll position.
 */
export async function triggerAcademicPdfDownload(
  explicitUrl?: string,
): Promise<PdfDownloadResult> {
  const targetUrl = explicitUrl ?? getAcademicPdfUrl();

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/pdf',
      },
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `Não foi possível transferir o documento (código ${response.status}).`,
      };
    }

    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (!isPdfMagicHeader(bytes)) {
      return {
        ok: false,
        error: 'O servidor não devolveu um ficheiro PDF válido.',
      };
    }

    const blob = new Blob([buffer], { type: 'application/pdf' });
    const objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = ACADEMIC_PDF_FILENAME;
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 60_000);

    return { ok: true, bytes: bytes.byteLength };
  } catch {
    return {
      ok: false,
      error: 'Erro de ligação ao transferir o documento PDF. Tente novamente.',
    };
  }
}
