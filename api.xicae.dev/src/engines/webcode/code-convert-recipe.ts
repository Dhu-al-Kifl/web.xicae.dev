/**
 * code-convert-recipe.ts — Cross-Language Idiom Translation Recipe Engine
 * Ported from webcode.xicae.dev cross-language converters.
 * Translates between Python list comprehensions, JS map/filter, and C++ vectors.
 * Strictly < 200 lines.
 */

export interface CodeConvertRequest {
  sourceLanguage: 'python' | 'javascript' | 'typescript' | 'cpp';
  targetLanguage: 'python' | 'javascript' | 'typescript' | 'cpp';
  pattern?: 'list_comprehension_to_map_filter' | 'map_filter_to_list_comprehension' | 'vector_to_list' | 'list_to_vector';
  codeSnippet?: string;
}

export interface CodeConvertResponse {
  sourceLanguage: string;
  targetLanguage: string;
  pattern: string;
  sourceExample: string;
  targetExample: string;
  explanation: string;
  keyIdioms: string[];
  performanceNotes: string;
}

export function generateCodeConversionRecipe(req: CodeConvertRequest): CodeConvertResponse {
  const src = req.sourceLanguage;
  const tgt = req.targetLanguage;
  const pattern = req.pattern || (
    (src === 'python' && (tgt === 'javascript' || tgt === 'typescript')) ? 'list_comprehension_to_map_filter' :
    ((src === 'javascript' || src === 'typescript') && tgt === 'python') ? 'map_filter_to_list_comprehension' :
    (src === 'cpp' && tgt === 'python') ? 'vector_to_list' :
    (src === 'python' && tgt === 'cpp') ? 'list_to_vector' : 'list_comprehension_to_map_filter'
  );

  if (pattern === 'list_comprehension_to_map_filter') {
    return {
      sourceLanguage: 'python',
      targetLanguage: tgt,
      pattern,
      sourceExample: '# Python List Comprehension with Filter\nnumbers = [1, 2, 3, 4, 5, 6]\neven_squares = [x ** 2 for x in numbers if x % 2 == 0]\nprint(even_squares)  # [4, 16, 36]',
      targetExample: `// ${tgt === 'typescript' ? 'TypeScript' : 'JavaScript'} Equivalent (filter then map)\nconst numbers = [1, 2, 3, 4, 5, 6];\nconst evenSquares = numbers\n  .filter(x => x % 2 === 0)\n  .map(x => x ** 2);\nconsole.log(evenSquares); // [4, 16, 36]`,
      explanation: 'Python list comprehensions combine filtering and mapping in a single syntactic expression `[transform(x) for x in iterable if condition(x)]`. In JavaScript/TypeScript, chain `.filter()` before `.map()` on the array prototype.',
      keyIdioms: [
        'Python `[f(x) for x in arr]` ➔ JS `arr.map(x => f(x))`',
        'Python `[x for x in arr if cond(x)]` ➔ JS `arr.filter(x => cond(x))`',
        'Python `[f(x) for x in arr if cond(x)]` ➔ JS `arr.filter(cond).map(f)`'
      ],
      performanceNotes: 'Python comprehensions run in optimized C-level bytecode loops. In JavaScript, method chaining creates an intermediate array; for large arrays (100k+ elements), a single for-loop or reduce avoids intermediate allocations.'
    };
  }

  if (pattern === 'map_filter_to_list_comprehension') {
    return {
      sourceLanguage: src,
      targetLanguage: 'python',
      pattern,
      sourceExample: `// ${src} Array Transformation\nconst data = [10, 15, 20, 25, 30];\nconst res = data.filter(n => n > 18).map(n => n * 2);`,
      targetExample: '# Python List Comprehension\ndata = [10, 15, 20, 25, 30]\nres = [n * 2 for n in data if n > 18]',
      explanation: 'JavaScript chained array methods `.filter(...).map(...)` translate cleanly into a single Python list comprehension. Python evaluates the `if` guard before computing the projected expression.',
      keyIdioms: [
        'JS `.filter(p).map(f)` ➔ Python `[f(x) for x in items if p(x)]`',
        'JS `.reduce((acc, x) => acc + x, 0)` ➔ Python `sum(items)` or `functools.reduce`',
        'JS `.some(p)` ➔ Python `any(p(x) for x in items)`',
        'JS `.every(p)` ➔ Python `all(p(x) for x in items)`'
      ],
      performanceNotes: 'Python list comprehensions are faster than Python `map()` and `filter()` lambda calls because they avoid Python function call frame overhead.'
    };
  }

  if (pattern === 'vector_to_list') {
    return {
      sourceLanguage: 'cpp',
      targetLanguage: 'python',
      pattern,
      sourceExample: '#include <vector>\n#include <algorithm>\n\nstd::vector<int> v = {10, 20, 30};\nv.push_back(40);\nv.pop_back();\nint sz = v.size();',
      targetExample: '# Python Dynamic List Equivalent\nv = [10, 20, 30]\nv.append(40)   # push_back\nv.pop()        # pop_back\nsz = len(v)    # size()',
      explanation: 'C++ `std::vector<T>` is a contiguous dynamically allocated array. Python `list` is also an array of pointers with dynamic over-allocation, providing identical amortized O(1) append operations.',
      keyIdioms: [
        'C++ `v.push_back(x)` ➔ Python `v.append(x)`',
        'C++ `v.pop_back()` ➔ Python `v.pop()`',
        'C++ `v.size()` ➔ Python `len(v)`',
        'C++ `std::sort(v.begin(), v.end())` ➔ Python `v.sort()`'
      ],
      performanceNotes: 'C++ vectors store primitive types contiguously in cache lines (zero pointer indirection). Python lists store references to PyObject headers, increasing memory footprint by ~4x to 8x.'
    };
  }

  return {
    sourceLanguage: src,
    targetLanguage: tgt,
    pattern: 'list_to_vector',
    sourceExample: '# Python dynamic operations\nitems = [1, 2, 3]\nitems.append(4)\nlength = len(items)',
    targetExample: '// C++ std::vector operations\n#include <vector>\nstd::vector<int> items = {1, 2, 3};\nitems.push_back(4);\nsize_t length = items.size();',
    explanation: 'Python lists correspond to `std::vector<T>` in C++. When translating to C++, define the explicit homogenous type `T` for vector elements.',
    keyIdioms: [
      'Python `arr.append(val)` ➔ C++ `arr.push_back(val)`',
      'Python `len(arr)` ➔ C++ `arr.size()`',
      'Python `arr.insert(0, val)` ➔ C++ `arr.insert(arr.begin(), val)`'
    ],
    performanceNotes: 'Use `std::vector::reserve(n)` in C++ when the final size is known to eliminate multiple reallocations.'
  };
}
