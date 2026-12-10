/**
 * Academic Financial Viability Simulation Model & Complementary Structured Content
 * for Chapters 03, 06, 09, 11, and 13 (Single Source of Truth shared by Website, Print View, and PDF).
 *
 * Pure, deterministic calculations separated cleanly from React UI for unit testing and accuracy.
 * All financial and market figures represent explicitly declared academic simulation assumptions
 * (never observed results, real budgets, confirmed contracts, or commercial validations).
 */

export const SPAIN_UNIVERSITY_SEGMENT_SIZE = 1_827_272; // Ministerio de Ciencia, Innovación y Universidades (2024/2025, dados provisórios, SUE 2025/26, tabela 3.1.1)
export const SPAIN_DIGITAL_MATURITY_PCT = 96.3; // INE (2025), população 16–74 anos
export const SPAIN_DIGITAL_MATURITY_2026_PCT = 97.6; // INE (2026), atualização contextual complementar

export interface FinancialSimulationInputs {
  /** Number of institutional B2B contracts */
  contracts: number;
  /** Average annual revenue per institutional contract (€) */
  avgContractValue: number;
  /** Assumed adoption rate among Spanish university students (percentage, e.g. 0.10 = 0.10%) */
  adoptionRatePct: number;
  /** Annual fixed operating costs (€) */
  annualFixedCosts: number;
  /** One-off initial pilot investment (€) */
  initialInvestment: number;
  /** Annual variable operating cost per active user (€) */
  variableCostPerUser: number;
}

export interface FinancialSimulationResult {
  segmentSize: number;
  estimatedUsers: number;
  b2bRevenue: number;
  b2cRevenue: number;
  totalRevenue: number;
  annualFixedCosts: number;
  annualVariableCosts: number;
  totalOperatingCosts: number;
  operatingResult: number;
  firstYearBalanceAfterInvestment: number;
  /** Minimum integer number of institutional contracts required to cover total operating costs */
  breakEvenContracts: number | null;
  /** Minimum integer number of institutional contracts required to cover operating costs + initial investment in Year 1 */
  fullFirstYearCoverageContracts: number | null;
  /** Approximate years to recover initial investment at current positive operating result */
  paybackYears: number | null;
}

export const BASE_FINANCIAL_INPUTS: FinancialSimulationInputs = {
  contracts: 12,
  avgContractValue: 2_500,
  adoptionRatePct: 0.1,
  annualFixedCosts: 24_000,
  initialInvestment: 12_000,
  variableCostPerUser: 2,
};

export interface CostBreakdownItem {
  label: string;
  amount: number;
}

export const INITIAL_INVESTMENT_BREAKDOWN: CostBreakdownItem[] = [
  { label: 'Desenvolvimento e programação', amount: 6_000 },
  { label: 'Design e experiência do utilizador', amount: 2_000 },
  { label: 'Testes técnicos e de usabilidade', amount: 1_000 },
  { label: 'Preparação jurídica e proteção de dados', amount: 1_500 },
  { label: 'Adaptação linguística', amount: 750 },
  { label: 'Materiais de lançamento', amount: 750 },
];

export const ANNUAL_FIXED_COSTS_BREAKDOWN: CostBreakdownItem[] = [
  { label: 'Manutenção e apoio técnico', amount: 12_000 },
  { label: 'Infraestrutura digital base', amount: 3_600 },
  { label: 'Licenças e serviços tecnológicos', amount: 2_400 },
  { label: 'Administração, privacidade e apoio jurídico', amount: 2_400 },
  { label: 'Comunicação e desenvolvimento de parcerias', amount: 3_600 },
];

/**
 * Persistent paths for all complementary visual materials & data integrated in Chapters 06, 09, and 11.
 * Site variants use matte dark ground; document variants use clean light ground for the academic PDF.
 */
export const COMPLEMENTARY_VISUALS = {
  prototypeBoard: {
    siteSrc: '/assets/aistudio/04_registo_prototipo_site_bb9a78e9.png',
    docSrc: '/assets/aistudio/04_registo_prototipo_documento_a329a777.png',
    caption:
      'Registo visual do protótipo apresentado no âmbito do projeto AlibiJá. A interface demonstrada apresenta a designação DiscreetEscape.',
    editorialTag: 'EVIDÊNCIA VISUAL COMPLEMENTAR · 04 FOTOGRAMAS REAIS DO PROTÓTIPO',
    alt: 'Quatro fotogramas reais extraídos do vídeo original do protótipo apresentado no projeto AlibiJá com a designação DiscreetEscape na interface.',
  },
  competitiveEquivalence: {
    siteSrc: '/assets/aistudio/01_equivalencia_competitiva_site_6440cb9f.png',
    docSrc: '/assets/aistudio/01_equivalencia_competitiva_documento_53448d05.png',
    caption:
      'Síntese gráfica da simulação hipotética de equivalência competitiva: distinção entre taxa de penetração no universo universitário (0,10% de 1 827 272 estudantes) e exercício didático de quota de mercado (10% num mercado relevante hipotético de 18 270 contas ativas).',
    editorialTag: 'CAPÍTULO 09 · EQUIVALÊNCIA COMPETITIVA (EXERCÍCIO HIPOTÉTICO)',
    alt: 'Diagrama da simulação de equivalência competitiva comparando taxa de penetração (0,10% de 1 827 272 estudantes = 1 827 utilizadores) e quota de mercado ilustrativa (1 827 dividido por 18 270 = 10%).',
  },
  financialScenarios: {
    siteSrc: '/assets/aistudio/02_cenarios_financeiros_site_886bfdf5.png',
    docSrc: '/assets/aistudio/02_cenarios_financeiros_documento_8378925a.png',
    csvSrc: '/assets/aistudio/02_cenarios_financeiros_4f6b5f52.csv',
    caption:
      'Comparação gráfica dos três cenários financeiros hipotéticos (Prudente: 8 contratos; Base: 12 contratos; Favorável: 16 contratos), mantendo constantes os restantes pressupostos operacionais.',
    editorialTag: 'CAPÍTULO 09 · ANÁLISE DE SENSIBILIDADE (3 CENÁRIOS)',
    alt: 'Gráfico comparativo dos três cenários financeiros da simulação académica AlibiJá: Prudente (8 contratos), Base (12 contratos) e Favorável (16 contratos).',
  },
  curveballPlan14Days: {
    siteSrc: '/assets/aistudio/03_curveball_14_dias_site_77499025.png',
    docSrc: '/assets/aistudio/03_curveball_14_dias_documento_06d31450.png',
    caption:
      'Representação visual do plano operacional hipotético de 14 dias proposto individualmente em resposta à Internationalisation Curveball (dias 1–2, 3–5, 6–8, 9–12 e decisão final nos dias 13–14).',
    editorialTag: 'CAPÍTULO 11 · PLANO OPERACIONAL HIPOTÉTICO DE 14 DIAS',
    alt: 'Cronograma visual do plano operacional de 14 dias de resposta à Internationalisation Curveball distribuído em cinco fases sequenciais.',
  },
} as const;

export const BASE_SCENARIO_TABLE_ROWS: string[][] = [
  ['Indicador', 'Cenário Base (Simulação Académica — Espanha)'],
  ['Mercado internacional experimental', 'Espanha (proposta individual para efeitos de simulação académica)'],
  ['Segmento inicial', 'Estudantes universitários'],
  [
    'Dimensão do segmento em 2024/2025',
    '1 827 272 estudantes universitários (MICIU, Datos y cifras del SUE 2025/26, tabela 3.1.1 — dados provisórios)',
  ],
  [
    'Indicador de maturidade digital (base 2025)',
    '96,3% da população espanhola entre os 16 e os 74 anos utilizou a Internet nos três meses anteriores ao inquérito de 2025 (INE, 2025). Nota contextual complementar: a edição de 2026 do INE indica 97,6% (sem alterar a base desta simulação).',
  ],
  ['Concorrente funcional', 'Fake Call – Prank, GameAndro'],
  [
    'Indicador do concorrente',
    'Mais de 50 milhões de transferências globais acumuladas na Google Play',
  ],
  [
    'Quota real do concorrente',
    'Não determinável com os dados públicos disponíveis (as transferências globais acumuladas não equivalem a utilizadores ativos nem permitem calcular a quota no segmento universitário espanhol)',
  ],
  ['Taxa de adoção assumida', '0,10% do segmento universitário'],
  ['Utilizadores estimados', '1 827 utilizadores'],
  ['Investimento inicial', '12 000 €'],
  ['Custos fixos anuais', '24 000 €'],
  ['Custo variável anual por utilizador', '2 €'],
  ['Custos variáveis anuais', '3 654 € (1 827 utilizadores × 2 €)'],
  ['Contratos institucionais previstos', '12 contratos institucionais'],
  ['Valor anual por contrato', '2 500 €'],
  ['Receitas B2B previstas', '30 000 €'],
  ['Receitas B2C previstas', '0 €, mantendo gratuitamente as funcionalidades essenciais'],
  ['Custos operacionais', '27 654 €'],
  ['Resultado operacional simplificado', '+2 346 € (positivo)'],
  ['Saldo após investimento inicial', '−9 654 € (negativo no primeiro ano)'],
  [
    'Ponto de equilíbrio operacional',
    '12 contratos institucionais (27 654 € ÷ 2 500 € = 11,0616 → 12 contratos inteiros)',
  ],
  [
    'Cobertura operacional e do investimento no primeiro ano',
    '16 contratos institucionais ((27 654 € + 12 000 €) ÷ 2 500 € = 15,8616 → 16 contratos inteiros)',
  ],
];

export const INTERNATIONALISATION_ACADEMIC_RATIONALE: string[] = [
  'Para efeitos de simulação académica, selecionei Espanha como potencial mercado de expansão da AlibiJá. Esta escolha é uma proposta individual de trabalho académico — não correspondendo a uma escolha oficialmente confirmada pelo grupo — e fundamenta-se na proximidade geográfica com Portugal, na possibilidade de adaptação linguística e cultural e na existência de um segmento universitário que poderá facilitar uma estratégia inicial de entrada através de parcerias institucionais.',
  'De acordo com os dados provisórios publicados pelo Ministerio de Ciencia, Innovación y Universidades (Datos y cifras del Sistema Universitario Español 2025/26, tabela 3.1.1), o sistema universitário espanhol registou 1 827 272 estudantes no ano letivo de 2024/2025. Este valor representa a dimensão do segmento populacional considerado na análise, não correspondendo necessariamente à procura efetiva pela aplicação. Complementarmente, o Instituto Nacional de Estadística (INE) indica uma taxa de utilização da Internet de 96,3% na população entre os 16 e os 74 anos em 2025 (com atualização contextual posterior de 97,6% em 2026, referida apenas como enquadramento complementar sem alterar a base da simulação).',
  'A existência de aplicações de simulação de chamadas, como a Fake Call – Prank, demonstra que a funcionalidade tecnológica já possui expressão no mercado digital. No entanto, considero que a AlibiJá poderá diferenciar-se através de um posicionamento orientado para a autonomia, a discrição e a segurança pessoal, em vez de privilegiar exclusivamente o entretenimento.',
  'A proposta de sustentabilidade financeira baseia-se numa estratégia que combina a disponibilização gratuita das funcionalidades essenciais aos utilizadores individuais (B2C) com a possibilidade de financiamento institucional (B2B).',
  'Considerando uma taxa de adoção hipotética de 0,10% do segmento universitário espanhol, estima-se uma base inicial de aproximadamente 1 827 utilizadores.',
  'A contratação hipotética de doze programas institucionais, com um valor anual médio de 2 500 euros, permitiria gerar uma receita anual de 30 000 euros.',
  'Considerando custos operacionais anuais de 27 654 euros, o cenário base apresentaria um resultado operacional simplificado positivo de 2 346 euros. Contudo, a recuperação do investimento inicial de 12 000 euros não ocorreria integralmente durante o primeiro ano.',
  'Esta análise permite compreender que a gratuitidade para o utilizador não implica a inexistência de um modelo económico. A sustentabilidade dependeria da capacidade de estabelecer relações institucionais, controlar os custos tecnológicos e demonstrar o valor social da solução.',
  'Todos os valores financeiros apresentados constituem pressupostos académicos de um projeto-piloto — não são orçamentos comerciais, custos observados, receitas efetivas nem contratos confirmados. O termo «investimento inicial» é utilizado de forma abrangente para despesas iniciais de arranque, sem classificar automaticamente todas as rubricas de preparação, comunicação ou desenvolvimento como CAPEX contabilístico.',
];

/**
 * Mandatory Section #12: Simulação de equivalência competitiva (verbatim academic texts & calculations).
 */
export const COMPETITIVE_EQUIVALENCE_CONTENT = {
  title: 'Simulação de equivalência competitiva',
  introParagraphs: [
    'Uma das metodologias exploradas em aula consiste em assumir, para efeitos de previsão, uma quota equivalente à de um concorrente comparável.',
    'A aplicação Fake Call – Prank constitui uma referência funcional devido à possibilidade de simular chamadas. Contudo, os dados públicos disponíveis sobre as suas transferências globais não permitem calcular a sua quota efetiva no segmento universitário espanhol.',
    'Por essa razão, considero mais rigoroso desenvolver uma simulação hipotética de equivalência competitiva, distinguindo a dimensão da população-alvo, a taxa de penetração e a quota do mercado relevante.',
  ],
  penetrationExercise: {
    label: '01 · EXERCÍCIO DA TAXA DE PENETRAÇÃO (POPULAÇÃO UNIVERSITÁRIA)',
    segmentSize: SPAIN_UNIVERSITY_SEGMENT_SIZE,
    assumedRatePct: 0.1,
    rawUsers: 1827.272,
    roundedUsers: 1827,
    equation: '1 827 272 × 0,001 = 1 827,272 → 1 827 utilizadores',
    note: 'Denominador: população universitária espanhola em 2024/2025 (1 827 272 estudantes, dados provisórios MICIU). Taxa assumida: 0,10% (não observada).',
  },
  marketShareExercise: {
    label: '02 · EXERCÍCIO DIDÁTICO DE QUOTA DE MERCADO (EXCLUSIVAMENTE HIPOTÉTICO)',
    relevantMarketUsers: 18_270,
    competitorActiveUsers: 1_827,
    competitorSharePct: 10,
    alibiJaEquivalentUsers: 1_827,
    competitorEquation: '1 827 ÷ 18 270 × 100 = 10%',
    alibiJaEquation: '18 270 × 10% = 1 827 utilizadores',
    note: 'Pressupostos exclusivamente ilustrativos para aplicar a fórmula trabalhada em aula (mercado relevante hipotético de 18 270 utilizadores ativos de aplicações comparáveis, concorrente com 1 827 utilizadores ativos = 10% de quota).',
  },
  conclusion:
    'Este exercício permite aplicar a metodologia de equivalência competitiva trabalhada em aula sem apresentar dados fictícios como informação observada. Os valores de 18 270 utilizadores e 10% de quota são hipóteses exclusivamente ilustrativas, não correspondendo a medições reais do mercado espanhol. A taxa de penetração de 0,10% utiliza como denominador a população universitária, enquanto a quota hipotética de 10% utiliza como denominador um mercado relevante de utilizadores de aplicações comparáveis.',
  b2cVsB2bClarification:
    'Importa ainda sublinhar que o número de utilizadores gratuitos estimados (1 827 utilizadores B2C) não equivale diretamente ao número de clientes pagantes. Na proposta de modelo de negócio da AlibiJá, as receitas continuam a resultar exclusivamente do financiamento institucional B2B através de contratos anuais com entidades parceiras.',
} as const;

export interface FinancialScenarioSpec {
  id: 'prudente' | 'base' | 'favoravel';
  name: string;
  contracts: number;
}

export interface FinancialScenarioRow {
  id: FinancialScenarioSpec['id'];
  name: string;
  contracts: number;
  annualRevenue: number;
  fixedCosts: number;
  variableCosts: number;
  totalOperatingCosts: number;
  operatingResult: number;
  initialInvestment: number;
  balanceAfterInvestment: number;
}

export const FINANCIAL_SCENARIO_SPECS: FinancialScenarioSpec[] = [
  { id: 'prudente', name: 'Prudente', contracts: 8 },
  { id: 'base', name: 'Base', contracts: 12 },
  { id: 'favoravel', name: 'Favorável', contracts: 16 },
];

/**
 * Deterministically computes the three sensitivity scenarios (Prudente: 8, Base: 12, Favorável: 16),
 * holding users (1 827), variable costs (3 654 €), fixed costs (24 000 €), initial investment (12 000 €),
 * and contract value (2 500 €) constant. Matches `02_cenarios_financeiros_4f6b5f52.csv` exactly.
 */
export function calculateFinancialScenarios(
  baseInputs: FinancialSimulationInputs = BASE_FINANCIAL_INPUTS,
  specs: FinancialScenarioSpec[] = FINANCIAL_SCENARIO_SPECS,
): FinancialScenarioRow[] {
  return specs.map((spec) => {
    const res = calculateFinancialSimulation({
      ...baseInputs,
      contracts: spec.contracts,
    });
    return {
      id: spec.id,
      name: spec.name,
      contracts: spec.contracts,
      annualRevenue: res.totalRevenue,
      fixedCosts: res.annualFixedCosts,
      variableCosts: res.annualVariableCosts,
      totalOperatingCosts: res.totalOperatingCosts,
      operatingResult: res.operatingResult,
      initialInvestment: Math.round(baseInputs.initialInvestment),
      balanceAfterInvestment: res.firstYearBalanceAfterInvestment,
    };
  });
}

export const FINANCIAL_SCENARIOS_DATA = calculateFinancialScenarios();

export const FINANCIAL_SCENARIOS_TABLE_ROWS: string[][] = [
  ['Indicador', 'Prudente', 'Base', 'Favorável'],
  [
    'Contratos institucionais',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => String(s.contracts)),
  ],
  [
    'Receita anual',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => formatEuroPt(s.annualRevenue)),
  ],
  [
    'Custos fixos',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => formatEuroPt(s.fixedCosts)),
  ],
  [
    'Custos variáveis',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => formatEuroPt(s.variableCosts)),
  ],
  [
    'Custos operacionais totais',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => formatEuroPt(s.totalOperatingCosts)),
  ],
  [
    'Resultado operacional',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => formatEuroPt(s.operatingResult, true)),
  ],
  [
    'Investimento inicial',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => formatEuroPt(s.initialInvestment)),
  ],
  [
    'Saldo após investimento',
    ...FINANCIAL_SCENARIOS_DATA.map((s) => formatEuroPt(s.balanceAfterInvestment, true)),
  ],
];

export const FINANCIAL_SCENARIOS_CONTENT = {
  title: 'Análise de cenários financeiros',
  subtitle:
    'Análise de sensibilidade em três cenários hipotéticos, mantendo constantes o número estimado de utilizadores (1 827), o custo variável (3 654 €), os custos fixos (24 000 €), o investimento inicial (12 000 €) e o valor anual por contrato (2 500 €).',
  reflectionParagraphs: [
    'A comparação entre cenários permite compreender a sensibilidade do modelo de negócio à capacidade de estabelecer contratos institucionais.',
    'No cenário prudente, a receita não seria suficiente para cobrir os custos operacionais.',
    'No cenário base, seria possível alcançar um resultado operacional positivo, embora insuficiente para recuperar integralmente o investimento inicial durante o primeiro ano.',
    'No cenário favorável, a contratação de dezasseis programas institucionais permitiria cobrir os custos operacionais e o investimento inicial, de acordo com os pressupostos simplificados utilizados.',
    'Esta análise reforça a importância de validar o interesse dos potenciais financiadores antes de comprometer recursos significativos com a expansão internacional.',
  ],
  breakEvenEquation: '27 654 ÷ 2 500 = 11,0616 → 12 contratos inteiros',
  fullCoverageEquation: '(27 654 + 12 000) ÷ 2 500 = 15,8616 → 16 contratos inteiros',
  scopeCaveat:
    'Estes cálculos assumem que os custos permanecem constantes nos três cenários e não incluem impostos, depreciações, encargos financeiros ou alterações adicionais na estrutura de custos.',
} as const;

/**
 * Mandatory Section #07: Design Thinking 5-Stage Model + Iteration Cycle metadata.
 */
export interface DesignThinkingStage {
  num: string;
  title: string;
  color: string;
  summary: string;
  status: 'realizado' | 'proposto';
  statusLabel: string;
  application: string;
}

export const DESIGN_THINKING_STAGES: DesignThinkingStage[] = [
  {
    num: '01',
    title: 'EMPATIZAR',
    color: '#BC8275',
    summary: 'Compreender o consumidor, as suas necessidades, dificuldades, motivações e experiências.',
    status: 'realizado',
    statusLabel: 'Realizado no semestre',
    application: 'Entrevistas exploratórias qualitativas no IPAM com guião estruturado de 10 perguntas (Cap. 04).',
  },
  {
    num: '02',
    title: 'DEFINIR',
    color: '#8D9F83',
    summary: 'Organizar as dores identificadas durante a empatia e formular o problema que necessita efetivamente de ser resolvido.',
    status: 'realizado',
    statusLabel: 'Realizado no semestre',
    application: 'Enquadramento da necessidade de uma saída discreta e segura de situações sociais desconfortáveis (Cap. 04).',
  },
  {
    num: '03',
    title: 'IDEALIZAR',
    color: '#8099B2',
    summary: 'Explorar alternativas e desenvolver possíveis soluções para o problema identificado.',
    status: 'realizado',
    statusLabel: 'Realizado no semestre',
    application: 'Conceção coletiva da AlibiJá e proposta individual do modo SOS em dois níveis (Cap. 05).',
  },
  {
    num: '04',
    title: 'PROTOTIPAR',
    color: '#C7B177',
    summary: 'Criar uma versão experimental ou reduzida da solução que permita visualizar, discutir e avaliar a ideia.',
    status: 'realizado',
    statusLabel: 'Realizado no semestre',
    application: 'Protótipo visual desenvolvido em grupo com apoio do Gemini para discussão em aula (Cap. 06).',
  },
  {
    num: '05',
    title: 'TESTAR',
    color: '#A48CB2',
    summary: 'Recolher feedback e compreender se a solução responde adequadamente ao problema.',
    status: 'proposto',
    statusLabel: 'Feedback inicial em aula + testes futuros propostos',
    application: 'Feedback qualitativo da docente obtido; testes de usabilidade, fiabilidade e perceção cultural propostos para fases futuras (Caps. 06 e 11).',
  },
];

export const DESIGN_THINKING_ITERATION_NOTE =
  'O Design Thinking não constitui um processo estritamente linear. O feedback obtido na fase de teste — ou perante novos sinais de mercado, como na Internationalisation Curveball — pode justificar o regresso à empatia, à redefinição do problema, à exploração de novas ideias ou ao aperfeiçoamento do protótipo.';

/**
 * Mandatory Section #17: Curveball individual reasoning evolution (authentic, non-fabricated synthesis).
 */
export interface CurveballReasoningStep {
  num: string;
  stage: string;
  detail: string;
}

export const CURVEBALL_REASONING_EVOLUTION: {
  title: string;
  intro: string;
  steps: CurveballReasoningStep[];
  disclaimer: string;
} = {
  title: 'Evolução do raciocínio individual na Internationalisation Curveball',
  intro:
    'Em resposta individual ao desafio atribuído em aula (08/12/2026), o meu raciocínio evoluiu progressivamente da leitura imediata da crise reputacional para uma decisão estruturada, assente nas metodologias trabalhadas ao longo da unidade curricular:',
  steps: [
    {
      num: '01',
      stage: 'Reação inicial',
      detail:
        'Reconhecimento imediato de que a viralidade negativa distorcia a finalidade original da AlibiJá, associando-a a desonestidade em vez de autonomia e segurança pessoal.',
    },
    {
      num: '02',
      stage: 'Compreensão do impacto',
      detail:
        'Análise estruturada das consequências reputacionais, comerciais, financeiras, estratégicas e institucionais — incluindo o peso da suspensão de um potencial parceiro local no modelo B2B.',
    },
    {
      num: '03',
      stage: 'Avaliação das alternativas',
      detail:
        'Comparação crítica de quatro caminhos possíveis (manter sem alterações, reposicionar, alterar profundamente o serviço ou adiar temporariamente), pesando vantagens, riscos e preservação da identidade.',
    },
    {
      num: '04',
      stage: 'Reposicionamento',
      detail:
        'Escolha fundamentada pelo reposicionamento comunicacional centrado em segurança, discrição e autonomia, mantendo a funcionalidade central e a coerência ética do projeto.',
    },
    {
      num: '05',
      stage: 'Validação antes do lançamento',
      detail:
        'Condicionamento do arranque à verificação empírica da confiança e adequação cultural no plano de 14 dias, aceitando o adiamento temporário caso não existam condições adequadas.',
    },
  ],
  disclaimer:
    'Nota de rigor: esta síntese documenta exclusivamente o raciocínio individual desenvolvido para o cenário hipotético atribuído em aula, não atribuindo estas decisões ao grupo nem relatando eventos ou resultados efetivamente ocorridos.',
};

export const EXTRA_EXTERNAL_REFERENCES: Array<{ citation: string; url: string; note?: string }> = [
  {
    citation:
      'Ministerio de Ciencia, Innovación y Universidades. (2025). Datos y cifras del Sistema Universitario Español: Publicación 2025-2026 (Tabela 3.1.1 — Estadística de Estudiantes Universitarios, Curso 2024-2025, dados provisórios).',
    url: 'https://www.ciencia.gob.es/InfoGeneralPortal/documento/08f45793-116d-4df2-8ddd-207662c3c6ee',
    note: 'Fonte oficial da dimensão do segmento universitário espanhol (1 827 272 estudantes em 2024/2025).',
  },
  {
    citation:
      'Instituto Nacional de Estadística. (2025). Encuesta sobre Equipamiento y Uso de Tecnologías de Información y Comunicación en los Hogares (TICH 2025).',
    url: 'https://www.ine.es/dyngs/Prensa/TICH2025.htm',
    note: 'Base de maturidade digital utilizada na simulação (96,3% da população entre os 16 e os 74 anos).',
  },
  {
    citation:
      'Instituto Nacional de Estadística. (2026). Encuesta sobre Equipamiento y Uso de Tecnologías de Información y Comunicación en los Hogares (TICH 2026).',
    url: 'https://www.ine.es/dyngs/Prensa/TICH2026.htm',
    note: 'Atualização contextual complementar (97,6% em 2026), referida sem alterar a base 2024/2025–2025 da simulação financeira.',
  },
  {
    citation: 'GameAndro. (s.d.). Fake Call – Prank [Aplicação móvel]. Google Play.',
    url: 'https://play.google.com/store/apps/details?id=com.fakecallgame',
    note: 'Referência funcional (+50 milhões de transferências globais acumuladas; não corresponde a quota de mercado espanhola).',
  },
];

/**
 * Computes all derived financial metrics deterministically for the academic simulation.
 */
export function calculateFinancialSimulation(
  inputs: FinancialSimulationInputs,
  segmentSize = SPAIN_UNIVERSITY_SEGMENT_SIZE,
): FinancialSimulationResult {
  const safeContracts = Math.max(0, Math.round(inputs.contracts));
  const safeAvgContract = Math.max(0, inputs.avgContractValue);
  const safeAdoptionPct = Math.max(0, inputs.adoptionRatePct);
  const safeFixed = Math.max(0, inputs.annualFixedCosts);
  const safeInitial = Math.max(0, inputs.initialInvestment);
  const safeVarPerUser = Math.max(0, inputs.variableCostPerUser);

  const estimatedUsers = Math.round(segmentSize * (safeAdoptionPct / 100));
  const b2bRevenue = Math.round(safeContracts * safeAvgContract);
  const b2cRevenue = 0;
  const totalRevenue = b2bRevenue + b2cRevenue;
  const annualVariableCosts = Math.round(estimatedUsers * safeVarPerUser);
  const totalOperatingCosts = Math.round(safeFixed + annualVariableCosts);
  const operatingResult = totalRevenue - totalOperatingCosts;
  const firstYearBalanceAfterInvestment = operatingResult - Math.round(safeInitial);

  const breakEvenContracts =
    safeAvgContract > 0 ? Math.ceil(totalOperatingCosts / safeAvgContract) : null;

  const fullFirstYearCoverageContracts =
    safeAvgContract > 0
      ? Math.ceil((totalOperatingCosts + Math.round(safeInitial)) / safeAvgContract)
      : null;

  const paybackYears =
    operatingResult > 0
      ? Number((safeInitial / operatingResult).toFixed(1))
      : null;

  return {
    segmentSize,
    estimatedUsers,
    b2bRevenue,
    b2cRevenue,
    totalRevenue,
    annualFixedCosts: Math.round(safeFixed),
    annualVariableCosts,
    totalOperatingCosts,
    operatingResult,
    firstYearBalanceAfterInvestment,
    breakEvenContracts,
    fullFirstYearCoverageContracts,
    paybackYears,
  };
}

/**
 * Formats integer Euro amounts using European Portuguese thin-space grouping (e.g., "27 654 €").
 */
export function formatEuroPt(value: number, showPlus = false): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '−' : showPlus && rounded > 0 ? '+' : '';
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${sign}${absFormatted} €`;
}

export function formatIntPt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatPctPt(value: number, decimals = 2): string {
  return `${value.toFixed(decimals).replace('.', ',')}%`;
}
