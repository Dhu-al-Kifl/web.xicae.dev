/**
 * Language Inference Engine
 * Fast mapping of file extensions to WebCode supported runtimes.
 * Strictly < 70 lines.
 */
export function inferLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'py':
    case 'python':
      return 'python';
    case 'c':
      return 'c';
    case 'cpp':
    case 'cc':
    case 'cxx':
    case 'h':
    case 'hpp':
      return 'cpp';
    case 'go':
      return 'go';
    case 'rs':
    case 'rust':
      return 'rust';
    case 'php':
      return 'php';
    case 'js':
    case 'mjs':
    case 'cjs':
    case 'jsx':
      return 'javascript';
    case 'ts':
    case 'tsx':
      return 'typescript';
    case 'html':
    case 'htm':
      return 'html';
    case 'css':
      return 'css';
    case 'sql':
    case 'sqlite':
    case 'db':
      return 'sqlite';
    case 'lua':
      return 'lua';
    case 'rb':
    case 'ruby':
      return 'ruby';
    case 'sh':
    case 'bash':
      return 'shell';
    case 'md':
    case 'markdown':
      return 'markdown';
    case 'json':
      return 'json';
    default:
      return 'plaintext';
  }
}
