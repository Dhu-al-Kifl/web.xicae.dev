/**
 * C++ Standard Template Library (STL) Reference Builder.
 * Comprehensive entries for std::vector, std::algorithm, and std::string.
 * Strictly < 280 lines rule.
 */

export function buildCppStdlibEntries() {
  const methods = [
    {
      mod: 'vector',
      name: 'push_back',
      sig: 'void push_back(const T& value); or void push_back(T&& value);',
      desc: 'Appends an element to the end of the vector container. The vector capacity is reallocated automatically if full.',
      params: [{ name: 'value', type: 'const T& or T&&', desc: 'The value to be copied or moved into the vector.' }],
      returns: { type: 'void', desc: 'Mutates vector container in place.' },
      complexity: { time: 'O(1) amortized', space: 'O(1) amortized' },
      keyTakeaways: [
        'Amortized constant time: occasional O(N) reallocation doubles vector capacity.',
        'Use emplace_back() if constructing elements directly in-place.',
        'May invalidate all iterators and references if reallocation occurs.'
      ],
      gotchas: 'Iterators, pointers, and references pointing into the vector can be invalidated if reallocation occurs.',
      code: '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums;\n    nums.push_back(10);\n    nums.push_back(20);\n    nums.push_back(30);\n    cout << "Size: " << nums.size() << " | Back element: " << nums.back() << endl;\n    return 0;\n}',
      out: 'Size: 3 | Back element: 30'
    },
    {
      mod: 'algorithm',
      name: 'sort',
      sig: 'template<class RandomIt> void sort(RandomIt first, RandomIt last);',
      desc: 'Sorts the elements in range [first, last) in non-descending order using IntroSort (quicksort + heapsort + insertion sort).',
      params: [
        { name: 'first', type: 'RandomIt', desc: 'Random-access iterator pointing to the beginning of the range.' },
        { name: 'last', type: 'RandomIt', desc: 'Random-access iterator pointing to the end (one past last element).' }
      ],
      returns: { type: 'void', desc: 'Mutates the range in place.' },
      complexity: { time: 'O(N log N) guaranteed', space: 'O(log N)' },
      keyTakeaways: [
        'Guaranteed O(N log N) worst-case time complexity.',
        'Requires random-access iterators (works with std::vector, std::array, raw pointers, but not std::list).',
        'Not a stable sort; use std::stable_sort if relative ordering of equal elements must be preserved.'
      ],
      gotchas: 'std::sort requires random-access iterators; passing std::list::begin() causes a compilation error (use list::sort instead).',
      code: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {45, 12, 85, 32, 89, 1};\n    sort(v.begin(), v.end());\n    cout << "Sorted elements: ";\n    for (int n : v) cout << n << " ";\n    cout << endl;\n    return 0;\n}',
      out: 'Sorted elements: 1 12 32 45 85 89 '
    },
    {
      mod: 'algorithm',
      name: 'accumulate',
      sig: 'template<class InputIt, class T> T accumulate(InputIt first, InputIt last, T init);',
      desc: 'Computes the sum of the given value init and the elements in the range [first, last).',
      params: [
        { name: 'first', type: 'InputIt', desc: 'Beginning of the range.' },
        { name: 'last', type: 'InputIt', desc: 'End of the range.' },
        { name: 'init', type: 'T', desc: 'Initial value of the sum. Also determines the return type.' }
      ],
      returns: { type: 'T', desc: 'Accumulated total sum.' },
      complexity: { time: 'O(N)', space: 'O(1)' },
      keyTakeaways: [
        'Included in header <numeric>.',
        'Type of init dictates arithmetic precision: passing 0 with floats truncates decimals to integers (pass 0.0 instead).',
        'Can accept a custom binary predicate for operations like product or string joining.'
      ],
      gotchas: 'If accumulating float or double elements with init = 0 (integer), the result will undergo integer truncation.',
      code: '#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\n\nint main() {\n    vector<int> numbers = {5, 10, 15, 20};\n    int total = accumulate(numbers.begin(), numbers.end(), 0);\n    cout << "Sum: " << total << endl;\n    return 0;\n}',
      out: 'Sum: 50'
    }
  ];

  return methods.map((m) => {
    const slug = `cpp/ref/${m.mod}-${m.name}`;
    return {
      slug,
      language: 'cpp',
      category: 'ref',
      title: `C++ std::${m.mod}::${m.name} Reference & Examples | WebCode`,
      h1: `C++ std::${m.mod}::${m.name}`,
      description: m.desc,
      signature: m.sig,
      parameters: m.params,
      returns: m.returns,
      complexity: m.complexity,
      keyTakeaways: m.keyTakeaways,
      gotchas: m.gotchas,
      code: m.code,
      expectedOutput: m.out,
      relatedSlugs: ['cpp/ref/vector-push_back', 'cpp/ref/algorithm-sort', 'cpp/ref/algorithm-accumulate'],
      faqs: [
        { question: `What is the time complexity of std::${m.mod}::${m.name}?`, answer: `${m.desc} Complexity: ${m.complexity.time}.` },
        { question: `What are common gotchas when using std::${m.mod}::${m.name}?`, answer: m.gotchas }
      ]
    };
  });
}
