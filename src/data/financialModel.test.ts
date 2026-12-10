import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ANNUAL_FIXED_COSTS_BREAKDOWN,
  BASE_FINANCIAL_INPUTS,
  BASE_SCENARIO_TABLE_ROWS,
  COMPETITIVE_EQUIVALENCE_CONTENT,
  CURVEBALL_REASONING_EVOLUTION,
  DESIGN_THINKING_STAGES,
  EXTRA_EXTERNAL_REFERENCES,
  FINANCIAL_SCENARIOS_DATA,
  INITIAL_INVESTMENT_BREAKDOWN,
  SPAIN_DIGITAL_MATURITY_2026_PCT,
  SPAIN_UNIVERSITY_SEGMENT_SIZE,
  calculateFinancialScenarios,
  calculateFinancialSimulation,
  formatEuroPt,
} from './financialModel';

test('Spain base scenario matches every specified academic simulation figure exactly', () => {
  const result = calculateFinancialSimulation(BASE_FINANCIAL_INPUTS);

  assert.equal(result.segmentSize, 1_827_272);
  assert.equal(result.estimatedUsers, 1_827);
  assert.equal(result.b2bRevenue, 30_000);
  assert.equal(result.b2cRevenue, 0);
  assert.equal(result.totalRevenue, 30_000);
  assert.equal(result.annualFixedCosts, 24_000);
  assert.equal(result.annualVariableCosts, 3_654);
  assert.equal(result.totalOperatingCosts, 27_654);
  assert.equal(result.operatingResult, 2_346);
  assert.equal(result.firstYearBalanceAfterInvestment, -9_654);
  assert.equal(result.breakEvenContracts, 12);
  assert.equal(result.fullFirstYearCoverageContracts, 16);
});

test('three financial sensitivity scenarios match 02_cenarios_financeiros.csv exactly', () => {
  const scenarios = calculateFinancialScenarios();
  assert.equal(scenarios.length, 3);
  assert.deepEqual(scenarios, FINANCIAL_SCENARIOS_DATA);

  const [prudente, base, favoravel] = scenarios;
  assert.equal(prudente.name, 'Prudente');
  assert.equal(prudente.contracts, 8);
  assert.equal(prudente.annualRevenue, 20_000);
  assert.equal(prudente.totalOperatingCosts, 27_654);
  assert.equal(prudente.operatingResult, -7_654);
  assert.equal(prudente.balanceAfterInvestment, -19_654);

  assert.equal(base.name, 'Base');
  assert.equal(base.contracts, 12);
  assert.equal(base.annualRevenue, 30_000);
  assert.equal(base.totalOperatingCosts, 27_654);
  assert.equal(base.operatingResult, 2_346);
  assert.equal(base.balanceAfterInvestment, -9_654);

  assert.equal(favoravel.name, 'Favorável');
  assert.equal(favoravel.contracts, 16);
  assert.equal(favoravel.annualRevenue, 40_000);
  assert.equal(favoravel.totalOperatingCosts, 27_654);
  assert.equal(favoravel.operatingResult, 12_346);
  assert.equal(favoravel.balanceAfterInvestment, 346);

  // Verify exact parity with bundled semicolon-delimited CSV dataset
  const csvPath = path.join(
    process.cwd(),
    'public/assets/aistudio/02_cenarios_financeiros_4f6b5f52.csv',
  );
  const csvLines = fs
    .readFileSync(csvPath, 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(';'));

  assert.equal(csvLines.length, 3);
  scenarios.forEach((sc, idx) => {
    const row = csvLines[idx];
    assert.equal(row[0], sc.name);
    assert.equal(Number(row[1]), sc.contracts);
    assert.equal(Number(row[2]), sc.annualRevenue);
    assert.equal(Number(row[3]), sc.totalOperatingCosts);
    assert.equal(Number(row[4]), sc.operatingResult);
    assert.equal(Number(row[5]), sc.initialInvestment);
    assert.equal(Number(row[6]), sc.balanceAfterInvestment);
  });
});

test('competitive equivalence, Design Thinking stages, Curveball reasoning, and INE 2026 note are complete', () => {
  assert.equal(COMPETITIVE_EQUIVALENCE_CONTENT.penetrationExercise.equation.includes('1 827'), true);
  assert.equal(
    COMPETITIVE_EQUIVALENCE_CONTENT.marketShareExercise.competitorEquation.includes('18 270'),
    true,
  );
  assert.equal(DESIGN_THINKING_STAGES.length, 5);
  assert.equal(CURVEBALL_REASONING_EVOLUTION.steps.length, 5);
  assert.equal(SPAIN_DIGITAL_MATURITY_2026_PCT, 97.6);
  assert.ok(BASE_SCENARIO_TABLE_ROWS.some((r) => r.join(' ').includes('16 contratos')));
  assert.ok(
    EXTRA_EXTERNAL_REFERENCES.some((r) =>
      r.citation.includes('Instituto Nacional de Estadística. (2026)'),
    ),
  );
});

test('illustrative initial investment and annual fixed cost breakdowns sum exactly to totals', () => {
  const initialSum = INITIAL_INVESTMENT_BREAKDOWN.reduce((acc, item) => acc + item.amount, 0);
  const fixedSum = ANNUAL_FIXED_COSTS_BREAKDOWN.reduce((acc, item) => acc + item.amount, 0);

  assert.equal(initialSum, 12_000);
  assert.equal(fixedSum, 24_000);
});

test('interactive simulation responds accurately when parameters change', () => {
  const result = calculateFinancialSimulation({
    contracts: 18,
    avgContractValue: 2_500,
    adoptionRatePct: 0.2,
    annualFixedCosts: 24_000,
    initialInvestment: 12_000,
    variableCostPerUser: 2,
  });

  const expectedUsers = Math.round(SPAIN_UNIVERSITY_SEGMENT_SIZE * 0.002);
  assert.equal(result.estimatedUsers, expectedUsers);
  assert.equal(result.totalRevenue, 45_000);
  assert.equal(result.annualVariableCosts, expectedUsers * 2);
  assert.equal(result.totalOperatingCosts, 24_000 + expectedUsers * 2);
  assert.equal(result.operatingResult, 45_000 - (24_000 + expectedUsers * 2));
  assert.equal(result.firstYearBalanceAfterInvestment, result.operatingResult - 12_000);
  assert.equal(result.breakEvenContracts, Math.ceil((24_000 + expectedUsers * 2) / 2_500));
  assert.equal(
    result.fullFirstYearCoverageContracts,
    Math.ceil((24_000 + expectedUsers * 2 + 12_000) / 2_500),
  );
});

test('formatEuroPt formats positive and negative Euro amounts in European Portuguese convention', () => {
  assert.equal(formatEuroPt(27_654), '27 654 €');
  assert.equal(formatEuroPt(2_346, true), '+2 346 €');
  assert.equal(formatEuroPt(-9_654), '−9 654 €');
});
