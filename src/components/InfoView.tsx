import { Printer } from 'lucide-react';
import { DIARY_META } from '../data/diaryData';
import { MUSIC_ENVIRONMENTS } from '../audio/musicConfig';

interface InfoViewProps {
  onReturnWork: () => void;
}

/**
 * SOBRE View (#F3F3F3):
 * Complete academic identification, editorial context, ethical & privacy note,
 * clear distinction between bibliographic references, personal archives, academic records,
 * and C418 musical credits, plus real PDF download and print action.
 */
export function InfoView({ onReturnWork }: InfoViewProps) {
  return (
    <section
      aria-label="Sobre o diário de bordo"
      data-testid="info-view"
      className="no-scrollbar fixed inset-0 z-30 select-text overflow-y-auto bg-[#F3F3F3] px-6 pt-24 pb-24 text-[#0A0A0A] md:px-10 md:pt-28"
    >
      <div className="fixed top-6 left-6 z-40 md:top-8 md:left-9">
        <button
          type="button"
          onClick={onReturnWork}
          className="font-brand text-[13px] font-extrabold tracking-[0.06em] text-[#0A0A0A] uppercase transition-opacity hover:opacity-65"
        >
          {DIARY_META.title}
        </button>
      </div>

      <div className="mx-auto max-w-[1040px]">
        <div className="border-b border-[#D6D6D6] pb-8">
          <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#6E6E6E] uppercase">
            SOBRE · ENQUADRAMENTO ACADÉMICO · {DIARY_META.institution}
          </p>
          <h1 className="font-brand mt-2 text-2xl font-bold tracking-[0.02em] uppercase md:text-3xl">
            {DIARY_META.title}
          </h1>
          <p className="font-editorial mt-2 text-[16px] leading-relaxed text-[#3A3A3A]">
            {DIARY_META.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-12 md:grid-cols-2">
          <div className="font-editorial space-y-5 text-[15.5px] leading-[1.85] text-[#2B2B2B]">
            <p>
              <strong>EM PROCESSO</strong> é um diário de bordo individual e académico
              desenvolvido no âmbito da unidade curricular de{' '}
              <em>{DIARY_META.curricularUnit}</em>, lecionada pela docente{' '}
              {DIARY_META.teacher} no {DIARY_META.course} do {DIARY_META.institution}.
            </p>
            <p>
              Ao longo de treze capítulos sequenciais, este registo documenta o percurso
              de aprendizagem individual no desenvolvimento do projeto de grupo{' '}
              <strong>{DIARY_META.groupProject}</strong>, articulando a aplicação do{' '}
              <em>Design Thinking</em>, entrevistas exploratórias, prototipagem,
              modelos de negócio, análise de internacionalização e resposta estratégica
              ao <em>Internationalisation Curveball</em>.
            </p>
            <p>
              Todo o conteúdo académico, reflexivo, metodológico e bibliográfico é
              apresentado de forma integral, distinguindo com transparência o contributo
              individual do trabalho coletivo do grupo, sem fabricação de dados,
              métricas financeiras ou resultados por validar.
            </p>
          </div>

          <dl className="font-mono-tech space-y-4 border-t border-[#D6D6D6] pt-6 text-[10.5px] tracking-[0.12em] uppercase md:border-t-0 md:pt-0">
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">AUTORA</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.author}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">NÚMERO DE ESTUDANTE</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.studentNumber}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">TURMA</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.className}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">CURSO</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.course}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">INSTITUIÇÃO</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.institution}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">UNIDADE CURRICULAR</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.curricularUnit}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">DOCENTE</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.teacher}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">ANO LETIVO</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.academicYear}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E2E2E2] pb-3">
              <dt className="text-[#6E6E6E]">PROJETO DE GRUPO</dt>
              <dd className="text-right text-[#0A0A0A]">{DIARY_META.groupProject}</dd>
            </div>
          </dl>
        </div>

        {/* Ethics, Personal Archive, Academic Records & Musical Credits */}
        <div className="mt-14 grid gap-8 border-t border-[#D6D6D6] pt-10 md:grid-cols-2">
          <div>
            <h2 className="font-mono-tech text-[10.5px] font-medium tracking-[0.16em] text-[#555555] uppercase">
              ARQUIVO PESSOAL E REGISTOS ACADÉMICOS
            </h2>
            <p className="font-editorial mt-3 text-[14px] leading-[1.8] text-[#3A3A3A]">
              Os registos fotográficos e audiovisuais integram-se exclusivamente no
              contexto académico da unidade curricular. Apenas as fotografias e o registo em vídeo
              de infância pertencem ao arquivo pessoal da autora, enquanto todos os restantes
              registos atuais documentam colegas, a docente, o quotidiano académico e o protótipo
              coletivo AlibiJá sem identificação nominal desnecessária. As entrevistas
              exploratórias no campus decorreram sem gravação anexada nem identificação pessoal dos
              participantes.
            </p>
          </div>
          <div>
            <h2 className="font-mono-tech text-[10.5px] font-medium tracking-[0.16em] text-[#555555] uppercase">
              CRÉDITOS MUSICAIS E AUDIOVISUAIS
            </h2>
            <p className="font-editorial mt-3 text-[14px] leading-[1.8] text-[#3A3A3A]">
              Banda sonora adaptativa composta por <strong>C418 (Daniel Rosenfeld)</strong>{' '}
              — <em>Minecraft — Volume Alpha</em> e <em>Volume Beta</em>, utilizada
              exclusivamente para reprodução ambiental autorizada neste diário digital
              (não disponível para transferência):{' '}
              {MUSIC_ENVIRONMENTS.map((m) => m.title).join(', ')}.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onReturnWork}
            className="font-mono-tech border border-[#0A0A0A] px-6 py-3 text-[10.5px] tracking-[0.16em] text-[#0A0A0A] uppercase transition-colors hover:bg-[#0A0A0A] hover:text-[#F3F3F3]"
          >
            VOLTAR À PELÍCULA
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="font-mono-tech inline-flex items-center gap-2 border border-[#B8B8B8] px-6 py-3 text-[10.5px] tracking-[0.16em] text-[#333333] uppercase transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>IMPRIMIR</span>
          </button>
        </div>
      </div>
    </section>
  );
}
