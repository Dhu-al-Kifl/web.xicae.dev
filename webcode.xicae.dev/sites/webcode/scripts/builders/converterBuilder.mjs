/**
 * Cross-Language Rosetta Syntax & Code Converter Builder.
 * Generates verified side-by-side equivalents between programming languages.
 * Strictly < 280 lines rule.
 */

export function buildConverterEntries() {
  const entries = [];

  const comparisons = [
    {
      from: 'python',
      to: 'javascript',
      topic: 'list-comprehension',
      title: 'Python List Comprehension in JavaScript',
      desc: 'How to write Python list comprehensions in JavaScript using Array.prototype.map() and Array.prototype.filter().',
      keyTakeaways: [
        'Python [f(x) for x in items] translates to items.map(x => f(x)) in JavaScript.',
        'Python [x for x in items if cond(x)] translates to items.filter(x => cond(x)) in JavaScript.',
        'Combine filter() followed by map() for conditional comprehension with transformation.'
      ],
      gotchas: 'In JavaScript, filter followed by map iterates over the array twice, creating an intermediate array. For huge arrays, use reduce() or a for loop.',
      code: '// Equivalent to Python: [x * 2 for x in nums if x > 2]\nconst nums = [1, 2, 3, 4, 5];\nconst result = nums.filter(x => x > 2).map(x => x * 2);\nconsole.log("Filtered & Multiplied:", result);',
      out: 'Filtered & Multiplied: [6, 8, 10]'
    },
    {
      from: 'javascript',
      to: 'python',
      topic: 'array-map-filter',
      title: 'JavaScript map() and filter() in Python',
      desc: 'How to translate JavaScript array transformation chains into Python list comprehensions or built-in map/filter.',
      keyTakeaways: [
        'Python list comprehensions are preferred over map() and filter() for readability and speed.',
        'JS arr.map(fn) becomes [fn(x) for x in arr].',
        'JS arr.filter(predicate) becomes [x for x in arr if predicate(x)].'
      ],
      gotchas: 'In Python, built-in map() and filter() return lazy iterators rather than lists; you must call list() to evaluate them.',
      code: '# Equivalent to JS: nums.filter(x => x % 2 === 0).map(x => x ** 2)\nnums = [1, 2, 3, 4, 5, 6]\nevens_squared = [x ** 2 for x in nums if x % 2 == 0]\nprint("Evens Squared:", evens_squared)',
      out: 'Evens Squared: [4, 16, 36]'
    },
    {
      from: 'cpp',
      to: 'python',
      topic: 'vector-operations',
      title: 'C++ std::vector Operations in Python Lists',
      desc: 'Translating C++ push_back, pop_back, size, and sorting operations into Python dynamic list syntax.',
      keyTakeaways: [
        'C++ v.push_back(x) corresponds directly to Python list.append(x).',
        'C++ v.pop_back() corresponds directly to Python list.pop().',
        'C++ std::sort(v.begin(), v.end()) corresponds to Python list.sort() (in-place) or sorted(list).'
      ],
      gotchas: 'Python lists can hold heterogeneous types simultaneously, while C++ std::vector is strictly homogeneous.',
      code: '# Equivalent to C++ vector<int> with push_back, pop_back, and sort\nnums = [10, 20]\nnums.append(30)   # v.push_back(30)\nlast = nums.pop() # v.pop_back()\nnums.sort()       # std::sort(v.begin(), v.end())\nprint(f"Final List: {nums}, Popped Item: {last}")',
      out: 'Final List: [10, 20], Popped Item: 30'
    }
  ];

  for (const c of comparisons) {
    const slug = `convert/${c.from}-to-${c.to}/${c.topic}`;
    const fromCap = c.from.toUpperCase();
    const toCap = c.to.toUpperCase();
    entries.push({
      slug,
      language: c.to,
      category: 'convert',
      title: `${c.title} — Syntax Comparison & Sandbox | WebCode`,
      h1: c.title,
      description: `${c.desc} View runnable side-by-side examples and execute code instantly in WebCode.`,
      keyTakeaways: c.keyTakeaways,
      gotchas: c.gotchas,
      code: c.code,
      expectedOutput: c.out,
      relatedSlugs: ['convert/python-to-javascript/list-comprehension', 'convert/javascript-to-python/array-map-filter', 'convert/cpp-to-python/vector-operations'],
      faqs: [
        { question: `How to do ${c.topic.replace(/-/g, ' ')} in ${toCap}?`, answer: `${c.desc} ${c.keyTakeaways[0]}` },
        { question: `Which approach is more performant?`, answer: `Both patterns leverage native language optimizations. In ${toCap}, standard idiomatic constructs yield sub-millisecond execution times.` }
      ]
    });
  }

  return entries;
}
