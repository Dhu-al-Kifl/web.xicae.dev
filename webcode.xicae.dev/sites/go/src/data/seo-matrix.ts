/**
 * Programmatic SEO Combinatorics Matrix
 * Cross-references languages with packages and algorithms.
 * Strictly < 280 lines.
 */

export interface PackageMeta {
  id: string;
  name: string;
  description: string;
}

export interface AlgorithmMeta {
  id: string;
  name: string;
  category: string;
  snippet?: Record<string, string>;
}

export const PACKAGES: Record<string, PackageMeta[]> = {
  python: [
    { id: 'numpy', name: 'NumPy', description: 'scientific computing, N-dimensional arrays and linear algebra' },
    { id: 'pandas', name: 'Pandas', description: 'data manipulation, dataframes, and analytical operations' },
    { id: 'requests', name: 'Requests', description: 'HTTP requests and client-side web integration' },
    { id: 'matplotlib', name: 'Matplotlib', description: 'data visualization, chart generation, and plotting' },
    { id: 'scipy', name: 'SciPy', description: 'scientific mathematics, signal processing, and optimization' },
    { id: 'scikit-learn', name: 'Scikit-Learn', description: 'machine learning algorithms and data modeling' },
    { id: 'beautifulsoup4', name: 'BeautifulSoup', description: 'HTML/XML parsing and web scraping' },
    { id: 'sympy', name: 'SymPy', description: 'symbolic mathematics and algebra in Python' }
  ],
  javascript: [
    { id: 'lodash', name: 'Lodash', description: 'functional utility helpers for arrays, numbers, and objects' },
    { id: 'moment', name: 'Moment.js', description: 'date parsing, validation, and timezone formatting' },
    { id: 'axios', name: 'Axios', description: 'promise-based HTTP networking client' },
    { id: 'uuid', name: 'UUID', description: 'cryptographic UUID v4 and v7 generator' },
    { id: 'chalk', name: 'Chalk', description: 'terminal string styling and color formatting' },
    { id: 'zod', name: 'Zod', description: 'TypeScript-first schema validation with static type inference' }
  ],
  typescript: [
    { id: 'zod', name: 'Zod', description: 'TypeScript-first schema validation with static type inference' },
    { id: 'lodash', name: 'Lodash', description: 'typed functional utilities for collections and objects' }
  ],
  cpp: [
    { id: 'boost', name: 'Boost', description: 'peer-reviewed portable C++ utility and data libraries' },
    { id: 'fmt', name: 'fmt', description: 'safe and fast formatting library for modern C++' },
    { id: 'eigen', name: 'Eigen', description: 'C++ template library for linear algebra, matrices, and vectors' }
  ],
  sqlite: [
    { id: 'northwind', name: 'Northwind Sample DB', description: 'classic relational business dataset with orders and customers' },
    { id: 'chinook', name: 'Chinook Sample DB', description: 'digital media store database with tracks, artists, and invoices' }
  ]
};

export const ALGORITHMS: AlgorithmMeta[] = [
  { id: 'binary-search', name: 'Binary Search', category: 'Searching' },
  { id: 'quick-sort', name: 'Quick Sort', category: 'Sorting' },
  { id: 'merge-sort', name: 'Merge Sort', category: 'Sorting' },
  { id: 'dijkstra', name: "Dijkstra's Algorithm", category: 'Graph Theory' },
  { id: 'fibonacci', name: 'Fibonacci Sequence', category: 'Dynamic Programming' },
  { id: 'dfs', name: 'Depth First Search (DFS)', category: 'Graph Theory' },
  { id: 'bfs', name: 'Breadth First Search (BFS)', category: 'Graph Theory' },
  { id: 'knapsack', name: '0/1 Knapsack Problem', category: 'Dynamic Programming' },
  { id: 'a-star', name: 'A* Pathfinding Algorithm', category: 'Search & AI' },
  { id: 'k-means', name: 'K-Means Clustering', category: 'Machine Learning' },
  { id: 'two-pointer', name: 'Two Pointer Technique', category: 'Array Traversal' },
  { id: 'lru-cache', name: 'LRU Cache', category: 'Data Structures' }
];

export function getAlgorithmById(id: string): AlgorithmMeta | undefined {
  return ALGORITHMS.find(a => a.id === id);
}

export function getPackageById(langId: string, pkgId: string): PackageMeta | undefined {
  const pkgs = PACKAGES[langId] || [];
  return pkgs.find(p => p.id === pkgId);
}

export function generateSeoMetadata(langSlug: string, subPath?: string) {
  let entityName = '';
  let entityType: 'package' | 'algorithm' | '' = '';
  let entityDescription = '';

  if (subPath) {
    if (subPath.startsWith('algorithms/')) {
      const algId = subPath.split('/')[1];
      const alg = getAlgorithmById(algId);
      if (alg) {
        entityName = alg.name;
        entityType = 'algorithm';
        entityDescription = `Run and test the ${alg.name} algorithm (${alg.category}) directly in your web browser.`;
      }
    } else {
      for (const pkgs of Object.values(PACKAGES)) {
        const pkg = pkgs.find(p => p.id === subPath);
        if (pkg) {
          entityName = pkg.name;
          entityType = 'package';
          entityDescription = pkg.description;
          break;
        }
      }
    }
  }

  return { entityName, entityType, entityDescription };
}
