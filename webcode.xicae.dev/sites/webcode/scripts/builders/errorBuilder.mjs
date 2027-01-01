/**
 * Developer Error Troubleshooting & "Run & Fix" Sandbox Builder.
 * Generates verified error diagnosis, root causes, broken vs fixed code comparisons.
 * Strictly < 280 lines rule.
 */

export function buildErrorEntries() {
  const entries = [];

  const errorSpecs = [
    {
      lang: 'python',
      id: 'indexerror-list-index-out-of-range',
      errorName: 'IndexError: list index out of range',
      cause: 'Occurs when attempting to access an index that does not exist in the list (e.g., index >= len(list) or negative index < -len(list)).',
      keyTakeaways: [
        'Python lists are 0-indexed; the maximum valid index is always len(list) - 1.',
        'Use defensive boundary checking with if index < len(items) before direct indexing.',
        'To get the last element safely without calculating length, use negative indexing: items[-1].'
      ],
      gotchas: 'Iterating with for i in range(len(items) + 1) causes an off-by-one IndexError on the final loop iteration.',
      broken: 'items = [10, 20, 30]\n# Error: index 3 does not exist (valid indices are 0, 1, 2)\nprint(items[3])',
      fixed: 'items = [10, 20, 30]\n# Fixed: check boundary or use len()\nidx = 3\nif idx < len(items):\n    print(items[idx])\nelse:\n    print(f"Index {idx} is out of bounds (max {len(items)-1})")',
      out: 'Index 3 is out of bounds (max 2)'
    },
    {
      lang: 'python',
      id: 'keyerror-dictionary',
      errorName: 'KeyError: key not found in dictionary',
      cause: 'Occurs when accessing a dictionary using square bracket syntax dict[key] when the key is missing.',
      keyTakeaways: [
        'Use dict.get(key, default) to return a safe fallback value instead of raising an unhandled exception.',
        'Use if key in dict: to verify existence before accessing.',
        'Use collections.defaultdict if all missing keys should automatically initialize with a default type.'
      ],
      gotchas: 'dict[key] triggers an unhandled exception that halts script execution if the key is absent.',
      broken: 'user = {"name": "Sara"}\n# Error: "age" key is missing\nprint(user["age"])',
      fixed: 'user = {"name": "Sara"}\n# Fixed: use dict.get() with a default value\nprint(user.get("age", 25))\n# Or check existence first\nif "age" in user:\n    print(user["age"])',
      out: '25'
    },
    {
      lang: 'javascript',
      id: 'typeerror-cannot-read-properties-of-undefined',
      errorName: 'TypeError: Cannot read properties of undefined (reading ...)',
      cause: 'Occurs when accessing a property or method on a variable that evaluates to undefined or null.',
      keyTakeaways: [
        'Use optional chaining (?.) to short-circuit if the preceding object is null or undefined.',
        'Use nullish coalescing (??) to provide a fallback value for null or undefined.',
        'Verify API response shapes before directly destructuring nested fields.'
      ],
      gotchas: 'Using logical OR (||) treats 0 or "" as falsy and replaces them, whereas ?? only catches null and undefined.',
      broken: 'const response = {};\n// Error: user is undefined, cannot read name\nconsole.log(response.user.name);',
      fixed: 'const response = {};\n// Fixed: use optional chaining (?.) and nullish coalescing (??)\nconsole.log(response.user?.name ?? "Anonymous");',
      out: 'Anonymous'
    },
    {
      lang: 'javascript',
      id: 'referenceerror-is-not-defined',
      errorName: 'ReferenceError: variable is not defined',
      cause: 'Occurs when referencing a variable that has not been declared with let, const, or var in the current scope.',
      keyTakeaways: [
        'Always declare variables with const (or let if reassignable) before referencing them.',
        'Beware of block scope: variables declared inside if or for blocks are not accessible outside.',
        'Ensure script imports or global variables are loaded before calling functions.'
      ],
      gotchas: 'Hoisting moves var declarations to top of function scope, but let and const enter the Temporal Dead Zone (TDZ).',
      broken: 'function calculate() {\n  // Error: total was never declared\n  total = price * 1.2;\n}\ncalculate();',
      fixed: 'function calculate(price) {\n  const total = price * 1.2;\n  return total;\n}\nconsole.log("Calculated total:", calculate(100));',
      out: 'Calculated total: 120'
    },
    {
      lang: 'cpp',
      id: 'vector-subscript-out-of-range',
      errorName: 'Vector subscript out of range / Segmentation fault',
      cause: 'Accessing a vector element using operator[] with an index greater than or equal to size().',
      keyTakeaways: [
        'vector::operator[] does not perform bounds checking in release builds for performance.',
        'Use vector::at(index) if you want an out_of_range exception thrown on out-of-bounds access.',
        'Always check if index < vector.size() before accessing.'
      ],
      gotchas: 'operator[] causes undefined behavior (often segfault or reading garbage memory) when out of bounds.',
      broken: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    vector<int> v = {1, 2};\n    // Dangerous: index 5 is out of bounds\n    cout << v[5] << endl;\n    return 0;\n}',
      fixed: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    vector<int> v = {1, 2};\n    int idx = 5;\n    if (idx < v.size()) {\n        cout << v[idx] << endl;\n    } else {\n        cout << "Index out of bounds! Valid range: 0 to " << v.size() - 1 << endl;\n    }\n    return 0;\n}',
      out: 'Index out of bounds! Valid range: 0 to 1'
    },
    {
      lang: 'sqlite',
      id: 'sqlite-no-such-table',
      errorName: 'no such table: ...',
      cause: 'Occurs when executing a query referencing a table name that does not exist in the active SQLite database.',
      keyTakeaways: [
        'Always use CREATE TABLE IF NOT EXISTS to guarantee table presence before querying.',
        'Check for typographical errors in table name spelling.',
        'In SQLite, table names in quotes are treated as identifiers, but double quotes can hide errors.'
      ],
      gotchas: 'Querying before schema initialization finishes causes immediate query rejection.',
      broken: 'SELECT * FROM non_existent_table;',
      fixed: 'CREATE TABLE IF NOT EXISTS sample_table (id INTEGER PRIMARY KEY, title TEXT);\nINSERT INTO sample_table (title) VALUES ("Verified Record");\nSELECT * FROM sample_table;',
      out: 'id | title\n1 | Verified Record'
    }
  ];

  for (const err of errorSpecs) {
    const slug = `${err.lang}/error/${err.id}`;
    const langTitle = err.lang.charAt(0).toUpperCase() + err.lang.slice(1);
    entries.push({
      slug,
      language: err.lang,
      category: 'error',
      title: `How to Fix ${err.errorName} in ${langTitle} | WebCode`,
      h1: `Fixing ${err.errorName}`,
      description: `Understand why ${err.errorName} occurs in ${langTitle}, view the broken and fixed code examples, and test the solution live in WebCode.`,
      keyTakeaways: err.keyTakeaways,
      gotchas: err.gotchas,
      code: err.fixed,
      expectedOutput: err.out,
      relatedSlugs: [`${err.lang}/error/indexerror-list-index-out-of-range`, `${err.lang}/error/keyerror-dictionary`],
      faqs: [
        { question: `Why does ${err.errorName} happen?`, answer: `${err.cause} ${err.keyTakeaways[0]}` },
        { question: `How to prevent this error in production?`, answer: `${err.keyTakeaways[1]} ${err.gotchas}` }
      ]
    });
  }

  return entries;
}
