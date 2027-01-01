/**
 * JavaScript & TypeScript Standard Library Reference Builder.
 * Comprehensive entries for ECMAScript built-ins: Array, String, Object, and Promise.
 * Strictly < 280 lines rule.
 */

export function buildJsTsStdlibEntries() {
  const methods = [
    {
      mod: 'Array',
      name: 'map',
      sig: 'Array.prototype.map<U>(callbackFn: (value: T, index: number, array: T[]) => U, thisArg?: any): U[]',
      desc: 'Creates a new array populated with the results of calling a provided function on every element in the calling array.',
      params: [
        { name: 'callbackFn', type: '(value: T, index: number, array: T[]) => U', desc: 'Function invoked on every array element.' },
        { name: 'thisArg', type: 'any', default: 'undefined', desc: 'Value to use as this when executing callbackFn.' }
      ],
      returns: { type: 'Array<U>', desc: 'A new array containing the transformed elements.' },
      complexity: { time: 'O(N)', space: 'O(N)' },
      keyTakeaways: [
        'Pure transformation: never mutates the original array.',
        'Always returns an array of the exact same length as the caller.',
        'Skips empty slots in sparse arrays.'
      ],
      gotchas: 'If you do not use the returned array, do not use map(); use forEach() or for...of instead.',
      code: 'const prices = [10, 25, 40];\nconst withTax = prices.map(p => +(p * 1.08).toFixed(2));\nconsole.log("Original:", prices);\nconsole.log("With Tax:", withTax);',
      out: 'Original: [10, 25, 40]\nWith Tax: [10.8, 27, 43.2]'
    },
    {
      mod: 'Array',
      name: 'filter',
      sig: 'Array.prototype.filter(callbackFn: (value: T, index: number, array: T[]) => boolean, thisArg?: any): T[]',
      desc: 'Returns a shallow copy of a portion of an array containing only elements that satisfy the predicate test.',
      params: [
        { name: 'callbackFn', type: '(value: T, index: number, array: T[]) => boolean', desc: 'Predicate returning true to keep element, false otherwise.' }
      ],
      returns: { type: 'Array<T>', desc: 'New array with elements that passed the test; empty array if none pass.' },
      complexity: { time: 'O(N)', space: 'O(N)' },
      keyTakeaways: [
        'Creates a shallow copy: original array remains untouched.',
        'Useful for removing falsy values: array.filter(Boolean).',
        'Can be chained with .map() and .reduce().'
      ],
      gotchas: 'Shallow copy: if elements are nested objects, modifying properties inside the filtered array mutates the original objects.',
      code: 'const users = [\n  { name: "Sam", active: true },\n  { name: "Alex", active: false },\n  { name: "Taylor", active: true }\n];\nconst activeUsers = users.filter(u => u.active);\nconsole.log(activeUsers.map(u => u.name));',
      out: '["Sam", "Taylor"]'
    },
    {
      mod: 'Array',
      name: 'reduce',
      sig: 'Array.prototype.reduce<U>(callbackFn: (acc: U, cur: T, idx: number, arr: T[]) => U, initialValue?: U): U',
      desc: 'Executes a reducer callback function on each element, resulting in a single cumulative value.',
      params: [
        { name: 'callbackFn', type: 'Function', desc: 'Reducer accumulating the return values.' },
        { name: 'initialValue', type: 'U', desc: 'Initial value for the accumulator. Strongly recommended.' }
      ],
      returns: { type: 'U', desc: 'The accumulated final output value.' },
      complexity: { time: 'O(N)', space: 'O(1) to O(N)' },
      keyTakeaways: [
        'Always provide an initialValue to avoid TypeError on empty arrays.',
        'Versatile: can sum numbers, group objects, or flatten arrays.',
        'Runs in O(N) sequential iterations from left to right.'
      ],
      gotchas: 'Calling reduce() on an empty array without an initialValue throws TypeError: Reduce of empty array with no initial value.',
      code: 'const cart = [\n  { item: "Editor License", price: 0 },\n  { item: "Cloud Storage", price: 15 },\n  { item: "Custom Domain", price: 12 }\n];\nconst total = cart.reduce((sum, item) => sum + item.price, 0);\nconsole.log("Total Price: $" + total);',
      out: 'Total Price: $27'
    },
    {
      mod: 'Promise',
      name: 'all',
      sig: 'Promise.all<T>(iterable: Iterable<Promise<T> | T>): Promise<T[]>',
      desc: 'Fulfills when all input promises fulfill, or rejects immediately when any promise rejects.',
      params: [{ name: 'iterable', type: 'Iterable<Promise<T> | T>', desc: 'An iterable of promises or values.' }],
      returns: { type: 'Promise<T[]>', desc: 'Array of fulfillment values in the original order.' },
      complexity: { time: 'O(N) parallel', space: 'O(N)' },
      keyTakeaways: [
        'Fast-fail behavior: if one promise rejects, Promise.all rejects immediately.',
        'Preserves original input ordering in the resolved array, regardless of resolution order.',
        'For fault-tolerant parallel fetches where you want all results regardless of rejection, use Promise.allSettled().'
      ],
      gotchas: 'A single rejection discards all other successful results in the catch handler.',
      code: 'const fetchA = Promise.resolve("Data A");\nconst fetchB = new Promise(res => setTimeout(() => res("Data B"), 10));\nconst fetchC = 42;\n\nPromise.all([fetchA, fetchB, fetchC]).then(results => {\n  console.log("Aggregated:", results);\n});',
      out: 'Aggregated: ["Data A", "Data B", 42]'
    }
  ];

  const entries = [];
  for (const m of methods) {
    for (const lang of ['javascript', 'typescript']) {
      const isTs = lang === 'typescript';
      const langTitle = isTs ? 'TypeScript' : 'JavaScript';
      const slug = `${lang}/ref/${m.mod.toLowerCase()}-${m.name.toLowerCase()}`;
      entries.push({
        slug,
        language: lang,
        category: 'ref',
        title: `${langTitle} ${m.mod}.${m.name}() Reference & Examples | WebCode`,
        h1: `${m.mod}.${m.name}() in ${langTitle}`,
        description: m.desc,
        signature: m.sig,
        parameters: m.params,
        returns: m.returns,
        complexity: m.complexity,
        keyTakeaways: m.keyTakeaways,
        gotchas: m.gotchas,
        code: m.code,
        expectedOutput: m.out,
        relatedSlugs: [`${lang}/ref/array-map`, `${lang}/ref/array-filter`, `${lang}/ref/array-reduce`, `${lang}/ref/promise-all`],
        faqs: [
          { question: `How does ${m.mod}.${m.name}() work in ${langTitle}?`, answer: `${m.desc} ${m.keyTakeaways[0]}` },
          { question: `What is the time complexity of ${m.mod}.${m.name}()?`, answer: `The time complexity is ${m.complexity.time} and space complexity is ${m.complexity.space}.` },
          { question: `What are common gotchas when using ${m.mod}.${m.name}()?`, answer: m.gotchas }
        ]
      });
    }
  }

  return entries;
}
