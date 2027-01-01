declare module 'js-beautify' {
  export interface JSBeautifyOptions {
    indent_size?: number;
    space_in_empty_paren?: boolean;
    preserve_newlines?: boolean;
    max_preserve_newlines?: number;
    wrap_line_length?: number;
    end_with_newline?: boolean;
    [key: string]: any;
  }

  export function js(code: string, options?: JSBeautifyOptions): string;
  export function html(code: string, options?: JSBeautifyOptions): string;
  export function css(code: string, options?: JSBeautifyOptions): string;

  const beautify: {
    js: typeof js;
    html: typeof html;
    css: typeof css;
    (code: string, options?: JSBeautifyOptions): string;
  };

  export default beautify;
}
