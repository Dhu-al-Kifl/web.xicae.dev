/**
 * formula-encyclopedia.ts - OpenFormula & Excel Syntax Encyclopedia Engine
 * Matches weboffice.xicae.dev/sheets/formula/ encyclopedia data.
 */

export interface FormulaArgument {
  name: string;
  type: 'number' | 'range' | 'text' | 'boolean' | 'date' | 'any';
  required: boolean;
  description: string;
}

export interface FormulaDefinition {
  name: string;
  category: 'Math & Trig' | 'Statistical' | 'Lookup & Reference' | 'Logical' | 'Text' | 'Date & Time' | 'Financial';
  syntax: string;
  summary: string;
  arguments: FormulaArgument[];
  exampleFormula: string;
  exampleData: Record<string, string | number>;
  expectedResult: string | number | boolean;
  useCase: string;
  commonPitfall: string;
  webofficeGuideUrl: string;
}

const FORMULA_REGISTRY: Record<string, FormulaDefinition> = {
  SUM: {
    name: 'SUM',
    category: 'Math & Trig',
    syntax: 'SUM(number1, [number2], ...)',
    summary: 'Calculates the mathematical sum of all numeric values in a specified range or list.',
    arguments: [
      { name: 'number1', type: 'range', required: true, description: 'First number, cell, or range to sum.' },
      { name: 'number2', type: 'range', required: false, description: 'Optional additional ranges up to 255 items.' }
    ],
    exampleFormula: '=SUM(A1:A4)',
    exampleData: { 'A1': 10, 'A2': 25, 'A3': 15, 'A4': 50 },
    expectedResult: 100,
    useCase: 'Calculating total payroll, departmental budgets, or sales receipts.',
    commonPitfall: 'Text strings formatted as numbers are ignored rather than coerced.',
    webofficeGuideUrl: 'https://weboffice.xicae.dev/sheets/'
  },
  SUMIF: {
    name: 'SUMIF',
    category: 'Math & Trig',
    syntax: 'SUMIF(range, criteria, [sum_range])',
    summary: 'Sums cells matching a single logical criterion.',
    arguments: [
      { name: 'range', type: 'range', required: true, description: 'Range to evaluate against criteria.' },
      { name: 'criteria', type: 'any', required: true, description: 'Condition, e.g. ">100" or "Apples".' },
      { name: 'sum_range', type: 'range', required: false, description: 'Actual cells to sum if distinct from range.' }
    ],
    exampleFormula: '=SUMIF(A1:A4, ">20")',
    exampleData: { 'A1': 10, 'A2': 25, 'A3': 15, 'A4': 50 },
    expectedResult: 75,
    useCase: 'Summing sales orders that exceed a high-value threshold.',
    commonPitfall: 'Unequal lengths between range and sum_range cause silent truncation.',
    webofficeGuideUrl: 'https://weboffice.xicae.dev/sheets/'
  },
  VLOOKUP: {
    name: 'VLOOKUP',
    category: 'Lookup & Reference',
    syntax: 'VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])',
    summary: 'Searches for a value in the first column of a table and returns a value in the same row from a specified column.',
    arguments: [
      { name: 'lookup_value', type: 'any', required: true, description: 'Value to search for in column 1.' },
      { name: 'table_array', type: 'range', required: true, description: 'Two or more columns of data.' },
      { name: 'col_index_num', type: 'number', required: true, description: '1-based column offset to retrieve.' },
      { name: 'range_lookup', type: 'boolean', required: false, description: 'FALSE for exact match, TRUE for approximate.' }
    ],
    exampleFormula: '=VLOOKUP(102, A1:B3, 2, FALSE)',
    exampleData: { 'A1': 101, 'B1': 'Alice', 'A2': 102, 'B2': 'Bob', 'A3': 103, 'B3': 'Charlie' },
    expectedResult: 'Bob',
    useCase: 'Joining employee names from ID numbers or customer rates from catalog SKUs.',
    commonPitfall: 'Omitting FALSE triggers approximate match, returning incorrect nearest values.',
    webofficeGuideUrl: 'https://weboffice.xicae.dev/sheets/'
  },
  INDEX: {
    name: 'INDEX',
    category: 'Lookup & Reference',
    syntax: 'INDEX(array, row_num, [column_num])',
    summary: 'Returns the value of a cell at a given intersection of row and column inside a range.',
    arguments: [
      { name: 'array', type: 'range', required: true, description: 'Range of cells or array constant.' },
      { name: 'row_num', type: 'number', required: true, description: '1-based row position.' },
      { name: 'column_num', type: 'number', required: false, description: '1-based column position.' }
    ],
    exampleFormula: '=INDEX(A1:B2, 2, 2)',
    exampleData: { 'A1': 10, 'B1': 20, 'A2': 30, 'B2': 40 },
    expectedResult: 40,
    useCase: 'Dynamic matrix lookups paired with MATCH for two-way coordinate retrieval.',
    commonPitfall: 'Passing row or column numbers exceeding array dimensions returns #REF! error.',
    webofficeGuideUrl: 'https://weboffice.xicae.dev/sheets/'
  },
  MATCH: {
    name: 'MATCH',
    category: 'Lookup & Reference',
    syntax: 'MATCH(lookup_value, lookup_array, [match_type])',
    summary: 'Searches for an item in a range and returns its relative 1-based index position.',
    arguments: [
      { name: 'lookup_value', type: 'any', required: true, description: 'Value to locate.' },
      { name: 'lookup_array', type: 'range', required: true, description: 'Single row or single column range.' },
      { name: 'match_type', type: 'number', required: false, description: '0 for exact, 1 for <=, -1 for >=.' }
    ],
    exampleFormula: '=MATCH("Bob", A1:A3, 0)',
    exampleData: { 'A1': 'Alice', 'A2': 'Bob', 'A3': 'Charlie' },
    expectedResult: 2,
    useCase: 'Providing dynamic row offsets for INDEX functions.',
    commonPitfall: 'Default match_type is 1 (requires sorted data); use 0 for unsorted exact matches.',
    webofficeGuideUrl: 'https://weboffice.xicae.dev/sheets/'
  },
  PMT: {
    name: 'PMT',
    category: 'Financial',
    syntax: 'PMT(rate, nper, pv, [fv], [type])',
    summary: 'Calculates the periodic payment for a loan based on constant payments and interest rate.',
    arguments: [
      { name: 'rate', type: 'number', required: true, description: 'Interest rate per payment period (e.g. 0.05/12).' },
      { name: 'nper', type: 'number', required: true, description: 'Total number of payment periods (e.g. 30*12).' },
      { name: 'pv', type: 'number', required: true, description: 'Present value or principal loan amount.' },
      { name: 'fv', type: 'number', required: false, description: 'Future value or cash balance after last payment.' },
      { name: 'type', type: 'number', required: false, description: '0 for end of period, 1 for beginning.' }
    ],
    exampleFormula: '=PMT(0.06/12, 360, -200000)',
    exampleData: {},
    expectedResult: 1199.10,
    useCase: 'Calculating fixed monthly mortgage or auto loan installments.',
    commonPitfall: 'Mixing annual interest rates with monthly payment periods without dividing by 12.',
    webofficeGuideUrl: 'https://weboffice.xicae.dev/sheets/'
  },
  IF: {
    name: 'IF',
    category: 'Logical',
    syntax: 'IF(logical_test, value_if_true, [value_if_false])',
    summary: 'Returns one value if a logical expression evaluates to TRUE, and another value if FALSE.',
    arguments: [
      { name: 'logical_test', type: 'boolean', required: true, description: 'Any expression that evaluates TRUE or FALSE.' },
      { name: 'value_if_true', type: 'any', required: true, description: 'Returned when condition is TRUE.' },
      { name: 'value_if_false', type: 'any', required: false, description: 'Returned when condition is FALSE.' }
    ],
    exampleFormula: '=IF(A1>=70, "Pass", "Fail")',
    exampleData: { 'A1': 85 },
    expectedResult: 'Pass',
    useCase: 'Categorizing performance tiers, pass/fail grading, and conditional commission splits.',
    commonPitfall: 'Deeply nesting >7 IF statements causes maintenance complexity; use IFS or SWITCH instead.',
    webofficeGuideUrl: 'https://weboffice.xicae.dev/sheets/'
  }
};

export function lookupFormulaSyntax(name: string): FormulaDefinition | null {
  const key = name.trim().toUpperCase().replace(/^=/, '');
  return FORMULA_REGISTRY[key] || null;
}

export function listAvailableFormulas(category?: string): string[] {
  const entries = Object.values(FORMULA_REGISTRY);
  if (!category) return entries.map(e => e.name);
  return entries.filter(e => e.category.toLowerCase() === category.toLowerCase()).map(e => e.name);
}
