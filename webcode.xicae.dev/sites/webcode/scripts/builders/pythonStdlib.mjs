/**
 * Python Standard Library & Built-ins Reference Builder.
 * Comprehensive documentation entries for Python built-ins, str, list, dict, math, and json.
 * Strictly < 280 lines rule.
 */

export function buildPythonStdlibEntries() {
  const methods = [
    {
      mod: 'builtins',
      name: 'len',
      sig: 'len(s: Sized) -> int',
      desc: 'Returns the number of items in a collection or container in O(1) constant time.',
      params: [{ name: 's', type: 'Sized (sequence or collection)', desc: 'An iterable container such as a list, string, tuple, dictionary, or set.' }],
      returns: { type: 'int', desc: 'Non-negative integer representing the total element count.' },
      complexity: { time: 'O(1)', space: 'O(1)' },
      keyTakeaways: [
        'Executes in O(1) time because Python stores the length internally in the PyVarObject header.',
        'Calls the object\'s __len__() magic method under the hood.',
        'Raises TypeError if passed an object that does not implement __len__.'
      ],
      gotchas: 'Iterators and generators do not have a length; passing a generator to len() raises TypeError.',
      code: 'fruits = ["apple", "banana", "cherry"]\nprint(f"List length: {len(fruits)}")\n\nmessage = "WebCode"\nprint(f"String length: {len(message)}")\n\nconfig = {"theme": "dark", "fontSize": 14}\nprint(f"Dict length: {len(config)}")',
      out: 'List length: 3\nString length: 7\nDict length: 2'
    },
    {
      mod: 'builtins',
      name: 'range',
      sig: 'range(stop: int) or range(start: int, stop: int[, step: int]) -> range',
      desc: 'Generates an immutable sequence of numbers commonly used for looping a specific number of iterations.',
      params: [
        { name: 'start', type: 'int', default: '0', desc: 'Starting value of the sequence.' },
        { name: 'stop', type: 'int', desc: 'Upper bound (exclusive) of the sequence.' },
        { name: 'step', type: 'int', default: '1', desc: 'Increment or decrement between values.' }
      ],
      returns: { type: 'range', desc: 'An immutable arithmetic sequence object.' },
      complexity: { time: 'O(1)', space: 'O(1)' },
      keyTakeaways: [
        'Lazy sequence: takes O(1) memory regardless of how large the range is.',
        'Supports indexing (r[0]), slicing, and membership testing (x in r).',
        'Stop value is always exclusive: range(1, 5) yields 1, 2, 3, 4.'
      ],
      gotchas: 'step cannot be zero; passing 0 raises ValueError: range() arg 3 must not be zero.',
      code: '# 1 to 5 ascending\nfor i in range(1, 6):\n    print(i, end=" ")\nprint()\n\n# Even numbers 0 to 8 with step=2\nprint(list(range(0, 10, 2)))',
      out: '1 2 3 4 5 \n[0, 2, 4, 6, 8]'
    },
    {
      mod: 'builtins',
      name: 'enumerate',
      sig: 'enumerate(iterable: Iterable[T], start: int = 0) -> Iterator[tuple[int, T]]',
      desc: 'Yields pairs containing a running counter and the values obtained from iterating over iterable.',
      params: [
        { name: 'iterable', type: 'Iterable[T]', desc: 'Any sequence, iterator, or object that supports iteration.' },
        { name: 'start', type: 'int', default: '0', desc: 'Starting index counter value.' }
      ],
      returns: { type: 'enumerate iterator', desc: 'Tuples of (index, item).' },
      complexity: { time: 'O(N)', space: 'O(1)' },
      keyTakeaways: [
        'Avoids manual index tracking variables like i += 1.',
        'Supports custom start values, e.g., enumerate(items, 1) for 1-based indexing.',
        'Memory efficient lazy iterator.'
      ],
      gotchas: 'Once consumed, an enumerate iterator is exhausted and cannot be re-iterated.',
      code: 'languages = ["Python", "TypeScript", "C++"]\nfor idx, lang in enumerate(languages, start=1):\n    print(f"{idx}. {lang}")',
      out: '1. Python\n2. TypeScript\n3. C++'
    },
    {
      mod: 'builtins',
      name: 'zip',
      sig: 'zip(*iterables: Iterable, strict: bool = False) -> Iterator[tuple]',
      desc: 'Aggregates elements from each of the iterables in parallel, producing tuples.',
      params: [
        { name: '*iterables', type: 'Iterable', desc: 'Two or more iterables to pair together.' },
        { name: 'strict', type: 'bool', default: 'False', desc: 'If True, raises ValueError if an iterable terminates before others.' }
      ],
      returns: { type: 'zip iterator', desc: 'Tuples grouping corresponding items from all inputs.' },
      complexity: { time: 'O(min(len))', space: 'O(1)' },
      keyTakeaways: [
        'Stops at the length of the shortest input iterable by default.',
        'Use strict=True in Python 3.10+ to enforce equal iterable lengths.',
        'To unpack a paired list back into components, use zip(*pairs).'
      ],
      gotchas: 'If iterables are of unequal length without strict=True, remaining elements are silently truncated.',
      code: 'users = ["Alice", "Bob", "Charlie"]\nscores = [95, 88, 72]\n\nfor user, score in zip(users, scores):\n    print(f"{user}: {score} pts")',
      out: 'Alice: 95 pts\nBob: 88 pts\nCharlie: 72 pts'
    },
    {
      mod: 'str',
      name: 'split',
      sig: 'str.split(sep: str | None = None, maxsplit: int = -1) -> list[str]',
      desc: 'Splits a string into a list of substrings using sep as the delimiter string.',
      params: [
        { name: 'sep', type: 'str | None', default: 'None', desc: 'Delimiter string. If None, splits on arbitrary whitespace.' },
        { name: 'maxsplit', type: 'int', default: '-1', desc: 'Maximum number of splits (-1 means all splits).' }
      ],
      returns: { type: 'list[str]', desc: 'List of split string components.' },
      complexity: { time: 'O(N)', space: 'O(N)' },
      keyTakeaways: [
        'sep=None treats consecutive whitespace as a single delimiter and strips leading/trailing spaces.',
        'Explicit sep (e.g. sep=" ") preserves empty strings between consecutive separators.',
        'Use maxsplit to limit splits from the left; use rsplit() to limit from the right.'
      ],
      gotchas: 'str.split("") with an empty string raises ValueError: empty separator.',
      code: '# Split on whitespace (strips leading/trailing and merges gaps)\nline = "  quick   brown  fox  "\nprint(line.split())\n\n# Split with explicit comma delimiter\ncsv = "apple,banana,orange,grape"\nprint(csv.split(",", maxsplit=2))',
      out: "['quick', 'brown', 'fox']\n['apple', 'banana', 'orange,grape']"
    },
    {
      mod: 'str',
      name: 'join',
      sig: 'str.join(iterable: Iterable[str]) -> str',
      desc: 'Concatenates an iterable of strings using the calling string as a separator between each element.',
      params: [{ name: 'iterable', type: 'Iterable[str]', desc: 'Collection containing only string elements.' }],
      returns: { type: 'str', desc: 'The concatenated resulting string.' },
      complexity: { time: 'O(N)', space: 'O(N)' },
      keyTakeaways: [
        'Far more efficient than concatenating with += inside a loop (O(N) vs O(N^2)).',
        'Separator string goes on the left: ", ".join(items).',
        'All elements inside the iterable must be strings.'
      ],
      gotchas: 'If the iterable contains non-string types like integers, join raises TypeError: sequence item 0: expected str instance.',
      code: 'tags = ["python", "wasm", "ide", "webcode"]\nprint(" #".join([""] + tags).strip())\n\npath_parts = ["workspace", "src", "main.py"]\nprint("/".join(path_parts))',
      out: '#python #wasm #ide #webcode\nworkspace/src/main.py'
    },
    {
      mod: 'list',
      name: 'append',
      sig: 'list.append(object: Any) -> None',
      desc: 'Appends an element to the end of the list in O(1) amortized time.',
      params: [{ name: 'object', type: 'Any', desc: 'The element to add to the end of the list.' }],
      returns: { type: 'None', desc: 'Always returns None; mutates the list in place.' },
      complexity: { time: 'O(1) amortized', space: 'O(1)' },
      keyTakeaways: [
        'Modifies the original list directly in memory.',
        'Do not assign: items = items.append(x) results in items becoming None.',
        'If appending an iterable, append() adds the iterable itself as a single nested element; use extend() to unpack.'
      ],
      gotchas: 'Assigning the result of append() sets the variable to None because append returns None.',
      code: 'queue = [10, 20]\nqueue.append(30)\nqueue.append(40)\nprint(f"Updated queue: {queue}")\nprint(f"Length: {len(queue)}")',
      out: 'Updated queue: [10, 20, 30, 40]\nLength: 4'
    },
    {
      mod: 'dict',
      name: 'get',
      sig: 'dict.get(key: Hashable, default: Any = None) -> Any',
      desc: 'Returns the value for key if key is in the dictionary, else default without throwing KeyError.',
      params: [
        { name: 'key', type: 'Hashable', desc: 'Key to search for.' },
        { name: 'default', type: 'Any', default: 'None', desc: 'Value returned if key is not found.' }
      ],
      returns: { type: 'Any', desc: 'The value corresponding to key, or default.' },
      complexity: { time: 'O(1) average', space: 'O(1)' },
      keyTakeaways: [
        'Defensive lookup that completely prevents unhandled KeyError exceptions.',
        'Unlike dict[key], dict.get(key) safely returns None if key is absent.',
        'You can specify any custom fallback object, e.g. user.get("roles", []).'
      ],
      gotchas: 'If the key exists with value None, get() returns None, not the default value.',
      code: 'user = {"username": "antigravity", "role": "admin"}\n\n# Found key\nprint("Role:", user.get("role"))\n\n# Missing key with fallback\nprint("Avatar:", user.get("avatar", "default-avatar.png"))',
      out: 'Role: admin\nAvatar: default-avatar.png'
    }
  ];

  return methods.map((m) => {
    const slug = `python/ref/${m.mod}-${m.name}`;
    return {
      slug,
      language: 'python',
      category: 'ref',
      title: `Python ${m.mod}.${m.name}() Reference & Runnable Examples | WebCode`,
      h1: `Python ${m.mod}.${m.name}()`,
      description: m.desc,
      signature: m.sig,
      parameters: m.params,
      returns: m.returns,
      complexity: m.complexity,
      keyTakeaways: m.keyTakeaways,
      gotchas: m.gotchas,
      code: m.code,
      expectedOutput: m.out,
      relatedSlugs: ['python/ref/builtins-len', 'python/ref/str-split', 'python/ref/list-append', 'python/ref/dict-get'],
      faqs: [
        { question: `What does Python ${m.mod}.${m.name}() do?`, answer: `${m.desc} ${m.keyTakeaways[0]}` },
        { question: `What is the time complexity of ${m.name}()?`, answer: `The time complexity is ${m.complexity.time} and space complexity is ${m.complexity.space}.` },
        { question: `What are common gotchas when using ${m.name}()?`, answer: m.gotchas }
      ]
    };
  });
}
