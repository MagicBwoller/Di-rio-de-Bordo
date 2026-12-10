import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  BASE_FINANCIAL_INPUTS,
  FinancialSimulationInputs,
  SPAIN_UNIVERSITY_SEGMENT_SIZE,
  calculateFinancialSimulation,
  formatEuroPt,
  formatIntPt,
  formatPctPt,
} from '../data/financialModel';

interface FinancialSimulatorProps {
  /** Chapter 09 matte color palette */
  accentPrimary: string;
  accentSecondary: string;
  luminousHex: string;
}

interface SliderFieldProps {
  id: string;
  label: string;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accentColor: string;
  onChange: (value: number) => void;
  helper?: string;
}

function EditorialSlider({
  id,
  label,
  displayValue,
  min,
  max,
  step,
  value,
  accentColor,
  onChange,
  helper,
}: SliderFieldProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="space-y-2.5 border-b border-[#1E1E1E] pb-5 last:border-b-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className="font-mono-tech text-[10px] font-medium tracking-[0.16em] text-[#B8B8B8] uppercase"
        >
          {label}
        </label>
        <span className="font-mono-tech text-[14px] font-medium text-[#F5F5F5] tabular-nums">
          {displayValue}
        </span>
      </div>

      <div className="relative flex items-center py-1">
        <div className="pointer-events-none h-[2px] w-full bg-[#262626]">
          <div
            className="h-full transition-[width] duration-150 ease-out"
            style={{ width: `${pct}%`, backgroundColor: accentColor }}
          />
        </div>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="hc-editorial-range absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-valuetext={displayValue}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 border border-[#0B0B0B] transition-[left] duration-150 ease-out"
          style={{ left: `${pct}%`, backgroundColor: accentColor }}
        />
      </div>

      {helper && (
        <p className="font-editorial text-[12px] leading-relaxed text-[#7E7E7E]">{helper}</p>
      )}
    </div>
  );
}

/**
 * Editorial Interactive Financial Viability Simulator for Chapter 09 (AlibiJá — Spain).
 * Designed as an architectural editorial monograph plate using Chapter 09's matte palette
 * rather than a generic SaaS dashboard. Always displays explicit academic simulation framing.
 */
export function FinancialSimulator({
  accentPrimary,
  accentSecondary,
  luminousHex,
}: FinancialSimulatorProps) {
  const [inputs, setInputs] = useState<FinancialSimulationInputs>(BASE_FINANCIAL_INPUTS);

  const result = useMemo(() => calculateFinancialSimulation(inputs), [inputs]);

  const isBaseScenario =
    inputs.contracts === BASE_FINANCIAL_INPUTS.contracts &&
    inputs.avgContractValue === BASE_FINANCIAL_INPUTS.avgContractValue &&
    Math.abs(inputs.adoptionRatePct - BASE_FINANCIAL_INPUTS.adoptionRatePct) < 0.001 &&
    inputs.annualFixedCosts === BASE_FINANCIAL_INPUTS.annualFixedCosts &&
    inputs.initialInvestment === BASE_FINANCIAL_INPUTS.initialInvestment &&
    inputs.variableCostPerUser === BASE_FINANCIAL_INPUTS.variableCostPerUser;

  const updateField = <K extends keyof FinancialSimulationInputs>(
    key: K,
    value: FinancialSimulationInputs[K],
  ) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  // Normalized scales for minimalist horizontal bar visualizations
  const maxBarScale = Math.max(
    1,
    result.totalRevenue,
    result.totalOperatingCosts,
    result.totalOperatingCosts + inputs.initialInvestment,
  );
  const revenuePct = (result.totalRevenue / maxBarScale) * 100;
  const fixedPct = (result.annualFixedCosts / maxBarScale) * 100;
  const variablePct = (result.annualVariableCosts / maxBarScale) * 100;
  const investPct = (inputs.initialInvestment / maxBarScale) * 100;

  const operatingPositive = result.operatingResult >= 0;
  const year1Positive = result.firstYearBalanceAfterInvestment >= 0;

  return (
    <div
      data-testid="financial-simulator"
      className="border border-[#262626] bg-[#0E0E0E]/92 p-6 sm:p-8 lg:p-10"
    >
      {/* Header & Mandatory Academic Disclaimer */}
      <div className="flex flex-col justify-between gap-5 border-b border-[#222222] pb-7 md:flex-row md:items-end">
        <div className="max-w-[66ch] space-y-2">
          <p
            className="font-mono-tech text-[10.5px] font-medium tracking-[0.2em] uppercase"
            style={{ color: luminousHex }}
          >
            FERRAMENTA INTERATIVA · SIMULAÇÃO ACADÉMICA (ESPANHA)
          </p>
          <h3 className="font-brand text-[24px] leading-[1.18] font-bold tracking-[-0.015em] text-[#F7F7F7] [text-wrap:balance] md:text-[30px]">
            Simulador de sensibilidade económica
          </h3>
          <p className="font-editorial text-[14.5px] leading-[1.7] text-[#A8A8A8]">
            Ajuste os pressupostos do modelo B2B institucional e de adoção universitária para
            observar o impacto imediato nos custos operacionais, no resultado e no ponto de
            equilíbrio. As funcionalidades essenciais mantêm-se gratuitas para o utilizador
            individual (receita B2C = 0 €).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInputs(BASE_FINANCIAL_INPUTS)}
          disabled={isBaseScenario}
          data-testid="sim-reset-button"
          className="font-mono-tech inline-flex shrink-0 items-center gap-2 border border-[#343434] px-4 py-2.5 text-[10px] tracking-[0.16em] text-[#E2E2E2] uppercase whitespace-nowrap transition-colors hover:border-[#F2F2F2] hover:text-white disabled:cursor-default disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>REPOR CENÁRIO BASE</span>
        </button>
      </div>

      {/* Main 12-column editorial split: Controls (left 5 cols) + Results & Minimalist Charts (right 7 cols) */}
      <div className="mt-9 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left: 6 Tactile Parameter Sliders */}
        <div className="space-y-5 lg:col-span-5">
          <EditorialSlider
            id="sim-contracts"
            label="Contratos institucionais"
            displayValue={`${inputs.contracts} ${inputs.contracts === 1 ? 'contrato' : 'contratos'}`}
            min={0}
            max={40}
            step={1}
            value={inputs.contracts}
            accentColor={accentSecondary}
            onChange={(v) => updateField('contracts', v)}
            helper="Programas anuais com universidades, associações académicas ou municípios."
          />

          <EditorialSlider
            id="sim-contract-value"
            label="Valor médio anual por contrato"
            displayValue={formatEuroPt(inputs.avgContractValue)}
            min={500}
            max={8000}
            step={250}
            value={inputs.avgContractValue}
            accentColor={accentSecondary}
            onChange={(v) => updateField('avgContractValue', v)}
          />

          <EditorialSlider
            id="sim-adoption"
            label="Taxa de adoção universitária"
            displayValue={formatPctPt(inputs.adoptionRatePct, 2)}
            min={0.02}
            max={1.0}
            step={0.02}
            value={inputs.adoptionRatePct}
            accentColor={luminousHex}
            onChange={(v) => updateField('adoptionRatePct', Number(v.toFixed(2)))}
            helper={`Base de referência: ${formatIntPt(SPAIN_UNIVERSITY_SEGMENT_SIZE)} estudantes universitários em Espanha (2024/2025).`}
          />

          <EditorialSlider
            id="sim-fixed-costs"
            label="Custos fixos anuais"
            displayValue={formatEuroPt(inputs.annualFixedCosts)}
            min={8000}
            max={60000}
            step={1000}
            value={inputs.annualFixedCosts}
            accentColor={accentPrimary}
            onChange={(v) => updateField('annualFixedCosts', v)}
          />

          <EditorialSlider
            id="sim-initial-investment"
            label="Investimento inicial"
            displayValue={formatEuroPt(inputs.initialInvestment)}
            min={4000}
            max={40000}
            step={1000}
            value={inputs.initialInvestment}
            accentColor={accentPrimary}
            onChange={(v) => updateField('initialInvestment', v)}
          />

          <EditorialSlider
            id="sim-var-cost"
            label="Custo variável anual / utilizador"
            displayValue={`${inputs.variableCostPerUser.toFixed(2).replace('.', ',')} €`}
            min={0.5}
            max={10}
            step={0.5}
            value={inputs.variableCostPerUser}
            accentColor={accentPrimary}
            onChange={(v) => updateField('variableCostPerUser', v)}
          />
        </div>

        {/* Right: Tabular Editorial Metrics + Smooth Matte Bar Visualizations */}
        <div className="space-y-10 lg:col-span-7">
          {/* 6 Live Tabular Outputs in crisp 2x3 architectural grid */}
          <dl className="grid grid-cols-1 gap-px border border-[#222222] bg-[#222222] sm:grid-cols-2">
            <div className="bg-[#0C0C0C] p-5">
              <dt className="font-mono-tech text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                Utilizadores estimados
              </dt>
              <dd
                data-testid="sim-out-users"
                className="font-mono-tech mt-2 text-[24px] font-medium text-[#F5F5F5] tabular-nums"
              >
                {formatIntPt(result.estimatedUsers)}
              </dd>
              <p className="font-editorial mt-1 text-[12px] text-[#7E7E7E]">
                Acesso gratuito (B2C = 0 €)
              </p>
            </div>

            <div className="bg-[#0C0C0C] p-5">
              <dt className="font-mono-tech text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                Receitas B2B previstas
              </dt>
              <dd
                data-testid="sim-out-revenue"
                className="font-mono-tech mt-2 text-[24px] font-medium tabular-nums"
                style={{ color: accentSecondary }}
              >
                {formatEuroPt(result.totalRevenue)}
              </dd>
              <p className="font-editorial mt-1 text-[12px] text-[#7E7E7E]">
                {inputs.contracts} × {formatEuroPt(inputs.avgContractValue)} / ano
              </p>
            </div>

            <div className="bg-[#0C0C0C] p-5">
              <dt className="font-mono-tech text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                Custos operacionais anuais
              </dt>
              <dd
                data-testid="sim-out-costs"
                className="font-mono-tech mt-2 text-[24px] font-medium text-[#E5E5E5] tabular-nums"
              >
                {formatEuroPt(result.totalOperatingCosts)}
              </dd>
              <p className="font-editorial mt-1 text-[12px] text-[#7E7E7E]">
                Fixos {formatEuroPt(result.annualFixedCosts)} + Variáveis{' '}
                {formatEuroPt(result.annualVariableCosts)}
              </p>
            </div>

            <div className="bg-[#0C0C0C] p-5">
              <dt className="font-mono-tech text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                Resultado operacional
              </dt>
              <dd
                data-testid="sim-out-operating"
                className="font-mono-tech mt-2 text-[24px] font-medium tabular-nums"
                style={{ color: operatingPositive ? accentPrimary : '#D48A80' }}
              >
                {formatEuroPt(result.operatingResult, true)}
              </dd>
              <p className="font-editorial mt-1 text-[12px] text-[#7E7E7E]">
                {operatingPositive
                  ? 'Excedente operacional anual'
                  : 'Défice operacional anual'}
              </p>
            </div>

            <div className="bg-[#0C0C0C] p-5">
              <dt className="font-mono-tech text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                Saldo 1.º ano após investimento
              </dt>
              <dd
                data-testid="sim-out-year1"
                className="font-mono-tech mt-2 text-[24px] font-medium tabular-nums"
                style={{ color: year1Positive ? accentPrimary : '#D48A80' }}
              >
                {formatEuroPt(result.firstYearBalanceAfterInvestment, true)}
              </dd>
              <p className="font-editorial mt-1 text-[12px] text-[#7E7E7E]">
                {result.paybackYears
                  ? `Recuperação estimada em ~${String(result.paybackYears).replace('.', ',')} anos`
                  : 'Sem recuperação do investimento neste cenário'}
              </p>
            </div>

            <div className="bg-[#0C0C0C] p-5">
              <dt className="font-mono-tech text-[9.5px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                Ponto de equilíbrio operacional
              </dt>
              <dd
                data-testid="sim-out-breakeven"
                className="font-mono-tech mt-2 text-[24px] font-medium tabular-nums"
                style={{ color: luminousHex }}
              >
                {result.breakEvenContracts !== null
                  ? `${result.breakEvenContracts} contratos`
                  : '—'}
              </dd>
              <p className="font-editorial mt-1 text-[12px] text-[#7E7E7E]">
                Mínimo anual para cobrir custos operacionais
              </p>
            </div>
          </dl>

          {/* Minimalist Animated Bar Comparisons */}
          <div className="space-y-6 border-t border-[#202020] pt-7">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#9A9A9A] uppercase">
              EQUILÍBRIO ECONÓMICO DO CENÁRIO SIMULADO
            </p>

            {/* Bar 1: B2B Revenue */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between font-mono-tech text-[10.5px] tracking-[0.12em] uppercase">
                <span className="text-[#CFCFCF]">Receitas anuais B2B</span>
                <span className="text-[#F2F2F2] tabular-nums">
                  {formatEuroPt(result.totalRevenue)}
                </span>
              </div>
              <div className="h-3 w-full bg-[#161616]">
                <div
                  className="h-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{
                    width: `${Math.min(100, revenuePct)}%`,
                    backgroundColor: accentSecondary,
                  }}
                />
              </div>
            </div>

            {/* Bar 2: Operating Costs (Fixed + Variable stacked) */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between font-mono-tech text-[10.5px] tracking-[0.12em] uppercase">
                <span className="text-[#CFCFCF]">
                  Custos operacionais (fixos + variáveis)
                </span>
                <span className="text-[#F2F2F2] tabular-nums">
                  {formatEuroPt(result.totalOperatingCosts)}
                </span>
              </div>
              <div className="flex h-3 w-full bg-[#161616]">
                <div
                  className="h-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{
                    width: `${Math.min(100, fixedPct)}%`,
                    backgroundColor: accentPrimary,
                  }}
                  title={`Custos fixos: ${formatEuroPt(result.annualFixedCosts)}`}
                />
                <div
                  className="h-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{
                    width: `${Math.min(100 - fixedPct, variablePct)}%`,
                    backgroundColor: luminousHex,
                  }}
                  title={`Custos variáveis: ${formatEuroPt(result.annualVariableCosts)}`}
                />
              </div>
            </div>

            {/* Bar 3: Total First-Year Outflow (Operating + Initial Investment) */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between font-mono-tech text-[10.5px] tracking-[0.12em] uppercase">
                <span className="text-[#CFCFCF]">
                  Esforço total do 1.º ano (operação + investimento inicial)
                </span>
                <span className="text-[#F2F2F2] tabular-nums">
                  {formatEuroPt(result.totalOperatingCosts + inputs.initialInvestment)}
                </span>
              </div>
              <div className="flex h-3 w-full bg-[#161616]">
                <div
                  className="h-full opacity-55 transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{
                    width: `${Math.min(100, fixedPct + variablePct)}%`,
                    backgroundColor: accentPrimary,
                  }}
                />
                <div
                  className="h-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{
                    width: `${Math.min(100 - (fixedPct + variablePct), investPct)}%`,
                    backgroundColor: '#C58C78',
                  }}
                />
              </div>
            </div>

            {/* Discreet inline color legend (zero pills) */}
            <div className="font-mono-tech flex flex-wrap gap-x-6 gap-y-2 pt-1 text-[9.5px] tracking-[0.14em] text-[#8E8E8E] uppercase">
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2"
                  style={{ backgroundColor: accentSecondary }}
                  aria-hidden="true"
                />
                Receitas B2B
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2"
                  style={{ backgroundColor: accentPrimary }}
                  aria-hidden="true"
                />
                Custos fixos
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2"
                  style={{ backgroundColor: luminousHex }}
                  aria-hidden="true"
                />
                Custos variáveis
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2 bg-[#C58C78]"
                  aria-hidden="true"
                />
                Investimento inicial
              </span>
            </div>
          </div>

          {/* Permanent Academic Simulation Notice */}
          <p className="font-mono-tech border-t border-[#222222] pt-5 text-[10px] leading-[1.7] tracking-[0.1em] text-[#8F8F8F] uppercase">
            Nota académica: todos os valores apresentados resultam de uma simulação individual
            com pressupostos ilustrativos de pequena escala. Não representam vendas efetivas,
            orçamentos comerciais nem decisões tomadas pelo grupo.
          </p>
        </div>
      </div>
    </div>
  );
}
