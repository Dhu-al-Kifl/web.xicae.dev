export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Xicae API & MCP Server',
    version: '2027.1.0',
    description: 'Deterministic developer utilities, mathematical calculation, astronomy ephemeris, code formatting, table transformations, and Model Context Protocol (MCP) server for developers and AI agents. Includes 5 free daily requests per IP and optional x402 micropayments on Base (EIP-155:8453) USDC.',
    contact: {
      name: 'Xicae Atelier',
      url: 'https://xicae.org',
      email: 'care@xicae.com'
    },
    license: {
      name: 'MIT / Client-Edge Execution',
      url: 'https://xicae.com/terms'
    }
  },
  servers: [
    {
      url: 'https://api.xicae.dev',
      description: 'Primary Edge Production Gateway'
    }
  ],
  paths: {
    // ==========================================
    // 1. MIQAT
    // ==========================================
    '/v1/prayer-times': {
      get: {
        summary: 'Calculate Astronomical Islamic Prayer Times',
        operationId: 'getPrayerTimes',
        tags: ['Miqat - Astronomy'],
        description: 'Calculates Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha for any global coordinates using solar ephemeris with intelligent regional timezone detection.',
        parameters: [
          { name: 'city', in: 'query', schema: { type: 'string', example: 'london' }, required: false, description: 'Global city name or postal code (e.g. london, new-york, dubai, tokyo). Auto-resolves coordinates, timezone, and juristic method.' },
          { name: 'lat', in: 'query', schema: { type: 'number', minimum: -90, maximum: 90, default: 21.4225 }, required: false, description: 'Latitude in decimal degrees (optional if city is provided)' },
          { name: 'lon', in: 'query', schema: { type: 'number', minimum: -180, maximum: 180, default: 39.8262 }, required: false, description: 'Longitude in decimal degrees (optional if city is provided)' },
          { name: 'date', in: 'query', schema: { type: 'string', format: 'date' }, required: false, description: 'Date in YYYY-MM-DD format (defaults to current date)' },
          { name: 'method', in: 'query', schema: { type: 'string', enum: ['UmmAlQura', 'MuslimWorldLeague', 'ISNA', 'Egyptian', 'Karachi', 'Tehran'], default: 'UmmAlQura' }, required: false },
          { name: 'asr', in: 'query', schema: { type: 'string', enum: ['Shafi', 'Hanafi'], default: 'Shafi' }, required: false },
          { name: 'tz', in: 'query', schema: { type: 'number' }, required: false, description: 'Timezone offset in hours from UTC (e.g. 0 for UTC, -5 for EST, 4 for GST). If omitted, automatically estimated.' }
        ],
        responses: {
          '200': {
            description: 'Astronomical prayer times, location metadata, fasting times, and Qibla vector',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/prayer-times/monthly': {
      get: {
        summary: 'Monthly Islamic Prayer & Fasting Timetable',
        operationId: 'getMonthlyPrayerTimetable',
        tags: ['Miqat - Astronomy'],
        description: 'Generates the full 30-day prayer timetable and Sehri/Iftar schedule for any city or coordinates.',
        parameters: [
          { name: 'city', in: 'query', schema: { type: 'string', example: 'london' }, required: false, description: 'City name or PIN code' },
          { name: 'lat', in: 'query', schema: { type: 'number' }, required: false },
          { name: 'lon', in: 'query', schema: { type: 'number' }, required: false },
          { name: 'month', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 12 }, required: false, description: 'Month number 1-12 (defaults to current month)' },
          { name: 'year', in: 'query', schema: { type: 'integer' }, required: false, description: 'Gregorian year (defaults to current year)' },
          { name: 'method', in: 'query', schema: { type: 'string', enum: ['UmmAlQura', 'MuslimWorldLeague', 'ISNA', 'Egyptian', 'Karachi', 'Tehran'] }, required: false },
          { name: 'asr', in: 'query', schema: { type: 'string', enum: ['Shafi', 'Hanafi'] }, required: false }
        ],
        responses: {
          '200': {
            description: 'Array of 28-31 daily prayer schedules with Suhoor/Iftar timings',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/today': {
      get: {
        summary: 'Today Islamic Date & Sunnah Fasting Status',
        operationId: 'getTodayIslamicStatus',
        tags: ['Miqat - Astronomy'],
        description: 'Returns today verified Hijri date, lunar illumination, Islamic events, and Sunnah fasting recommendations (Ayyam al-Beed, Monday/Thursday, Ramadan).',
        parameters: [
          { name: 'city', in: 'query', schema: { type: 'string', example: 'london' }, required: false, description: 'City name to optionally attach today prayer schedule' },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: -2, maximum: 2, default: 0 }, required: false, description: 'Regional moon sighting adjustment (-2 to +2 days)' }
        ],
        responses: {
          '200': {
            description: 'Today Hijri calendar date, moon phase, and Sunnah fasting status',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/qibla': {
      get: {
        summary: 'Calculate Kaaba Azimuth Vector & Distance',
        operationId: 'getQibla',
        tags: ['Miqat - Astronomy'],
        parameters: [
          { name: 'city', in: 'query', schema: { type: 'string', example: 'london' }, required: false, description: 'City name or PIN code' },
          { name: 'lat', in: 'query', schema: { type: 'number', default: 21.4225 }, required: false },
          { name: 'lon', in: 'query', schema: { type: 'number', default: 39.8262 }, required: false }
        ],
        responses: {
          '200': {
            description: 'Bearing degrees, compass direction, and spherical distance in km',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/hijri-date': {
      get: {
        summary: 'Umm al-Qura Hijri Calendar Conversion',
        operationId: 'getHijriDate',
        tags: ['Miqat - Astronomy'],
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string' }, required: false, description: 'YYYY-MM-DD date' },
          { name: 'offset', in: 'query', schema: { type: 'number', minimum: -2, maximum: 2, default: 0 }, required: false }
        ],
        responses: {
          '200': {
            description: 'Hijri date details, moon phase symbol, and percentage illumination',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/moon-phase': {
      get: {
        summary: 'Get Current Moon Phase & Illumination',
        operationId: 'getMoonPhase',
        tags: ['Miqat - Astronomy'],
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string' }, required: false }
        ],
        responses: {
          '200': {
            description: 'Moon phase index, name, emoji, and illumination percentage',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },

    // ==========================================
    // 2. COMPRESS
    // ==========================================
    '/v1/transcode-plan': {
      post: {
        summary: 'Calculate Video Transcode Plan & Rate-Distortion Profile',
        operationId: 'calculateTranscodePlan',
        tags: ['Compress - Media Optimization'],
        description: 'Calculates mathematical target bitrate, CRF, scale filters, and FFmpeg CLI execution string without executing heavy encoding on the server.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  inputFormat: { type: 'string', example: 'mov' },
                  outputFormat: { type: 'string', example: 'mp4' },
                  durationSeconds: { type: 'number', example: 60 },
                  targetSizeMB: { type: 'number', example: 15 },
                  useCasePreset: { type: 'string', enum: ['whatsapp_video', 'gmail_attachment', 'web_hero_image', 'discord_nitro_free'] },
                  resolutionPreset: { type: 'string', enum: ['1080p', '720p', '480p', '50pct', 'original'] },
                  crfPreset: { type: 'number', minimum: 16, maximum: 36, default: 24 }
                },
                required: ['inputFormat', 'outputFormat']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Calculated metrics, FFmpeg CLI command, and client WASM module URL',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/inspect': {
      post: {
        summary: 'Inspect Media Container & Codec Capabilities',
        operationId: 'inspectMedia',
        tags: ['Compress - Media Optimization'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  fileName: { type: 'string', example: 'clip.mp4' },
                  mimeType: { type: 'string', example: 'video/mp4' },
                  fileSizeBytes: { type: 'number', example: 15728640 }
                },
                required: ['fileName', 'mimeType', 'fileSizeBytes']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Container analysis, browser support flags, and optimal transcode target',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/pdf-plan': {
      post: {
        summary: 'Generate PDF Downsampling & Compression Recipe',
        operationId: 'generatePdfPlan',
        tags: ['Compress - Media Optimization'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  currentSizeBytes: { type: 'number', example: 10485760 },
                  profile: { type: 'string', enum: ['screen_72dpi', 'ebook_150dpi', 'printer_300dpi'], default: 'ebook_150dpi' },
                  convertToGrayscale: { type: 'boolean', default: false }
                },
                required: ['currentSizeBytes']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Ghostscript CLI parameters and in-browser WASM canvas downsampling recipe',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/optimize-svg': {
      post: {
        summary: 'In-Worker Lossless SVG Minifier & Sanitizer',
        operationId: 'optimizeSvg',
        tags: ['Compress - Media Optimization'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  svgContent: { type: 'string', description: 'Raw SVG text' }
                },
                required: ['svgContent']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Minified SVG string, bytes saved, and sanitization confirmation',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/image-plan': {
      post: {
        summary: 'Generate Image Optimization & Resizing Parameters',
        operationId: 'generateImagePlan',
        tags: ['Compress - Media Optimization'],
        description: 'Calculates optimal compression quality, dimensions, and browser codec target (WebP, AVIF, JPEG, PNG, HEIC) to meet byte or dimension constraints.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  inputFormat: { type: 'string', example: 'jpg' },
                  outputFormat: { type: 'string', example: 'webp' },
                  originalSizeBytes: { type: 'number', example: 3145728 },
                  targetMaxSizeBytes: { type: 'number', example: 204800 },
                  sourceWidth: { type: 'number', example: 3840 },
                  sourceHeight: { type: 'number', example: 2160 },
                  targetWidth: { type: 'number', example: 1920 },
                  targetHeight: { type: 'number', example: 1080 },
                  quality: { type: 'number', minimum: 1, maximum: 100, default: 80 },
                  lossless: { type: 'boolean', default: false },
                  stripExif: { type: 'boolean', default: true }
                },
                required: ['inputFormat', 'outputFormat']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Target quality, dimension scaling, and canvas/WASM execution recipe',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/compress/conversion-plan': {
      post: {
        summary: 'Analyze Media Container Conversion Compatibility',
        operationId: 'generateConversionPlan',
        tags: ['Compress - Media Optimization'],
        description: 'Determines whether two formats can be stream-copied (lossless fast remux) or require full re-encoding, providing precise CLI parameters.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  fromFormat: { type: 'string', example: 'mov' },
                  toFormat: { type: 'string', example: 'mp4' }
                },
                required: ['fromFormat', 'toFormat']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Remuxability flag, required video/audio codecs, and CLI recipe',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/compress/presets': {
      get: {
        summary: 'List Social, Messaging, and Platform Compression Limits',
        operationId: 'listCompressPresets',
        tags: ['Compress - Media Optimization'],
        description: 'Returns the catalog of 33 verified platform boundaries (Discord, WhatsApp, Gmail, YouTube, TikTok, Reels, Twitter, Canvas LMS, ID photo presets, and exact byte targets).',
        responses: {
          '200': {
            description: 'Catalog dictionary of platform targets and byte constraints',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },

    // ==========================================
    // 3. WEBCODE
    // ==========================================
    '/v1/format': {
      post: {
        summary: 'Format Source Code Across Multi-Language Syntaxes',
        operationId: 'formatSourceCode',
        tags: ['WebCode - Developer Tools'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  code: { type: 'string', example: '{"key":"value","nested":[1,2,3]}' },
                  language: { type: 'string', enum: ['json', 'javascript', 'typescript', 'python', 'html', 'css'], default: 'json' },
                  tabSize: { type: 'number', default: 2 }
                },
                required: ['code', 'language']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Beautified code string and syntax validity report',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/workspace-bundle': {
      post: {
        summary: 'Generate Virtual Workspace Project Manifest',
        operationId: 'generateWorkspaceManifest',
        tags: ['WebCode - Developer Tools'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  projectName: { type: 'string', example: 'my-micro-app' },
                  template: { type: 'string', enum: ['vanilla-js', 'python-cli', 'static-html'], default: 'vanilla-js' },
                  filePaths: { type: 'array', items: { type: 'string' } }
                },
                required: ['projectName']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Virtual filesystem files manifest, tree, and runner commands',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/lint': {
      post: {
        summary: 'Static Code Structure & Import Extraction',
        operationId: 'analyzeCodeStructure',
        tags: ['WebCode - Developer Tools'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  codeSnippet: { type: 'string', example: 'import React from "react";' },
                  language: { type: 'string', enum: ['javascript', 'typescript', 'html', 'css', 'json'], default: 'javascript' },
                  operation: { type: 'string', enum: ['validate_syntax', 'recommend_minifier', 'extract_imports'], default: 'validate_syntax' }
                },
                required: ['codeSnippet']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Extracted dependencies and syntax balance check',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },

    // ==========================================
    // 4. WEBOFFICE
    // ==========================================
    '/v1/evaluate-formula': {
      post: {
        summary: 'Evaluate Spreadsheet Formula (60+ Functions Supported)',
        operationId: 'evaluateFormula',
        tags: ['WebOffice - Office Productivity'],
        description: 'Full spreadsheet evaluation engine supporting SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, PRODUCT, MEDIAN, IF, AND, OR, NOT, VLOOKUP, COUNTIF, SUMIF, PMT, and cell range references (e.g. A1:B5).',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  formula: { type: 'string', example: '=SUM(A1:A5)' },
                  gridContext: { type: 'object', example: { 'A1': 10, 'A2': 20, 'A3': 30, 'A4': 40, 'A5': 50 } }
                },
                required: ['formula']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Calculated formula result and mathematical explanation',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/parse-table': {
      post: {
        summary: 'Parse Raw CSV/TSV Table to Typed Schema & Stats',
        operationId: 'parseTable',
        tags: ['WebOffice - Office Productivity'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  rawTableString: { type: 'string', example: 'Name,Role,Score\nAlice,Engineer,94\nBob,Designer,88' },
                  delimiter: { type: 'string', enum: [',', '\t', '|', ';'] },
                  hasHeaderRow: { type: 'boolean', default: true }
                },
                required: ['rawTableString']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Parsed row matrix, detected column types, and column statistics',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/convert-schema': {
      post: {
        summary: 'Generate Document Recipe for Word, Excel, or Slides',
        operationId: 'generateDocumentRecipe',
        tags: ['WebOffice - Office Productivity'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  documentType: { type: 'string', enum: ['word_docx', 'spreadsheet_xlsx', 'slides_pptx', 'pdf'], default: 'word_docx' },
                  title: { type: 'string', example: 'Q3 Financial Summary' }
                },
                required: ['documentType', 'title']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Structured OpenXML manifest for in-browser zero-server compilation',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    },
    '/v1/weboffice/conversion-plan': {
      get: {
        summary: 'Document & Spreadsheet Conversion Pipeline Plan',
        operationId: 'getConversionPlan',
        tags: ['WebOffice - Office Productivity'],
        parameters: [
          { name: 'from', in: 'query', schema: { type: 'string', example: 'docx' }, required: true, description: 'Source format extension' },
          { name: 'to', in: 'query', schema: { type: 'string', example: 'pdf' }, required: true, description: 'Target format extension' }
        ],
        responses: {
          '200': {
            description: 'Deterministic conversion plan with MIME types, ISO standards, and client execution steps'
          }
        }
      }
    },
    '/v1/weboffice/vat-tax': {
      get: {
        summary: 'Statutory VAT & Sales Tax Calculator',
        operationId: 'calculateVatTax',
        tags: ['WebOffice - Office Productivity'],
        parameters: [
          { name: 'country', in: 'query', schema: { type: 'string', example: 'gb' }, required: true, description: '2-letter ISO country code' },
          { name: 'amount', in: 'query', schema: { type: 'number', example: 100 }, required: true, description: 'Amount to calculate tax on' },
          { name: 'inclusive', in: 'query', schema: { type: 'boolean', default: false }, required: false, description: 'Whether amount is tax-inclusive' },
          { name: 'reduced', in: 'query', schema: { type: 'boolean', default: false }, required: false, description: 'Apply statutory reduced rate if available' }
        ],
        responses: {
          '200': {
            description: 'Calculated net, tax, and gross amounts with jurisdiction rates and formulas'
          }
        }
      }
    },
    '/v1/weboffice/pdf-assembly': {
      post: {
        summary: 'PDF Page Assembly and Manipulation Plan',
        operationId: 'getPdfAssemblyPlan',
        tags: ['WebOffice - Office Productivity'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  action: { type: 'string', enum: ['merge', 'split', 'rotate', 'watermark', 'images_to_pdf'], default: 'merge' },
                  page_ranges: { type: 'string', example: '1-5, 8, 12-15' },
                  rotation_degrees: { type: 'integer', enum: [90, 180, 270] },
                  watermark_text: { type: 'string', example: 'CONFIDENTIAL' }
                },
                required: ['action']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Deterministic PDF-lib geometry and assembly steps'
          }
        }
      }
    },
    '/v1/weboffice/slide-deck': {
      post: {
        summary: 'Generate Structured Presentation Slides & 16:9 HTML Bundle',
        operationId: 'generateSlideDeck',
        tags: ['WebOffice - Office Productivity'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  topic: { type: 'string', example: 'Q4 Product Roadmap' },
                  slide_count: { type: 'integer', minimum: 3, maximum: 10, default: 4 },
                  theme: { type: 'string', enum: ['modern_dark', 'corporate_light', 'emerald_minimal'], default: 'modern_dark' }
                },
                required: ['topic']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Structured slides array and complete self-contained 16:9 HTML presentation'
          }
        }
      }
    },
    '/v1/weboffice/formula-syntax': {
      get: {
        summary: 'Lookup OpenFormula & Excel Syntax Definition',
        operationId: 'lookupFormulaSyntax',
        tags: ['WebOffice - Office Productivity'],
        parameters: [
          { name: 'formula', in: 'query', schema: { type: 'string', example: 'VLOOKUP' }, required: true, description: 'Formula name to inspect' }
        ],
        responses: {
          '200': {
            description: 'OpenFormula syntax, argument specifications, test cases, and common pitfalls'
          }
        }
      }
    },

    // ==========================================
    // 5. STYLUS - VISUAL & COLOR MATH
    // ==========================================
    '/v1/color-contrast': {
      post: {
        summary: 'Evaluate Color Luminance & WCAG Contrast Ratio',
        operationId: 'evaluateColorContrast',
        tags: ['Stylus - Design & Color'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  color: { type: 'string', example: '#8B5CF6' },
                  backgroundColor: { type: 'string', example: '#0F0F17' }
                },
                required: ['color']
              }
            }
          }
        },
        responses: { '200': { description: 'WCAG compliance ratings and harmonic palette colors' } }
      }
    },
    '/v1/latex-parse': {
      post: {
        summary: 'Validate and Parse LaTeX Math Formulas',
        operationId: 'parseLatexFormula',
        tags: ['Stylus - Design & Color'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  latex: { type: 'string', example: '\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
                  format: { type: 'string', enum: ['unicode', 'mathml', 'ascii'], default: 'unicode' }
                },
                required: ['latex']
              }
            }
          }
        },
        responses: { '200': { description: 'Unicode formatted math and MathML markup' } }
      }
    },
    '/v1/diagram-svg': {
      post: {
        summary: 'Generate Vector SVG Diagrams (Flowcharts & Boxes)',
        operationId: 'generateDiagramSvg',
        tags: ['Stylus - Design & Color'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string', example: 'System Architecture' },
                  direction: { type: 'string', enum: ['TB', 'LR'], default: 'TB' },
                  theme: { type: 'string', enum: ['dark', 'light', 'blueprint'], default: 'dark' },
                  nodes: { type: 'array', items: { type: 'object' } },
                  edges: { type: 'array', items: { type: 'object' } }
                },
                required: ['nodes', 'edges']
              }
            }
          }
        },
        responses: { '200': { description: 'Generated SVG string and dimensions' } }
      }
    },

    // ==========================================
    // 6. UTILITY - MATH, UNITS & DATA TRANSFORMS
    // ==========================================
    '/v1/calculate': {
      post: {
        summary: 'Safe Mathematical Expression & Statistics Evaluator',
        operationId: 'calculateExpression',
        tags: ['Utility - Math & Data'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  expression: { type: 'string', example: 'sin(45 deg) * 12 + sqrt(144)' },
                  precision: { type: 'number', default: 6 }
                },
                required: ['expression']
              }
            }
          }
        },
        responses: { '200': { description: 'Calculated numeric result' } }
      }
    },
    '/v1/convert-units': {
      post: {
        summary: 'High-Precision Multi-Category Unit Converter',
        operationId: 'convertUnits',
        tags: ['Utility - Math & Data'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  value: { type: 'number', example: 10 },
                  fromUnit: { type: 'string', example: 'GiB' },
                  toUnit: { type: 'string', example: 'MB' }
                },
                required: ['value', 'fromUnit', 'toUnit']
              }
            }
          }
        },
        responses: { '200': { description: 'Converted value and formatted string' } }
      }
    },
    '/v1/convert-table': {
      post: {
        summary: 'Tabular Data Converter (Markdown, JSON, CSV, HTML)',
        operationId: 'convertTableFormat',
        tags: ['Utility - Math & Data'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: { type: 'string' },
                  sourceFormat: { type: 'string', enum: ['auto', 'markdown', 'json', 'csv', 'tsv'] },
                  targetFormat: { type: 'string', enum: ['markdown', 'json', 'csv', 'tsv', 'html'] }
                },
                required: ['data', 'targetFormat']
              }
            }
          }
        },
        responses: { '200': { description: 'Transformed tabular output' } }
      }
    },
    '/v1/diff': {
      post: {
        summary: 'Unified Diff Generator',
        operationId: 'generateUnifiedDiff',
        tags: ['Utility - Math & Data'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  originalText: { type: 'string' },
                  modifiedText: { type: 'string' },
                  fileName: { type: 'string', default: 'file.txt' }
                },
                required: ['originalText', 'modifiedText']
              }
            }
          }
        },
        responses: { '200': { description: 'Standard unified diff patch output' } }
      }
    },
    '/v1/regex': {
      post: {
        summary: 'Regex Pattern Tester & Match Extractor',
        operationId: 'testRegexPattern',
        tags: ['Utility - Math & Data'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  pattern: { type: 'string', example: '([a-z]+)@([a-z]+\\.[a-z]{2,})' },
                  flags: { type: 'string', default: 'g' },
                  text: { type: 'string' }
                },
                required: ['pattern', 'text']
              }
            }
          }
        },
        responses: { '200': { description: 'Matched substrings, indices, and capture groups' } }
      }
    },
    '/v1/crypto': {
      post: {
        summary: 'Cryptographic Hashes & UUID Generator',
        operationId: 'cryptoUtilities',
        tags: ['Utility - Math & Data'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  action: { type: 'string', enum: ['sha256', 'sha512', 'sha1', 'uuid', 'base64_encode', 'base64_decode'] },
                  text: { type: 'string' }
                },
                required: ['action']
              }
            }
          }
        },
        responses: { '200': { description: 'Hashed or encoded string' } }
      }
    },

    // ==========================================
    // 7. MCP STREAMABLE ENDPOINT
    // ==========================================
    '/v1/batch': {
      post: {
        summary: 'Batch Pipeline Execution (up to 10 steps)',
        operationId: 'executeBatchPipeline',
        tags: ['Utility - Pipelines'],
        description: 'Execute up to 10 /v1/* operations in a single HTTP request and receive per-step timings and responses.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  steps: {
                    type: 'array',
                    items: { type: 'object', properties: { route: { type: 'string' }, method: { type: 'string' }, body: { type: 'object' } } }
                  }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Array of per-step execution results' } }
      }
    },
    '/v1/webcode/ides': {
      get: {
        summary: 'List All 14 Xicae Language IDEs',
        operationId: 'listWebcodeIdes',
        tags: ['WebCode - IDEs'],
        description: 'Returns metadata, runtime details, and starter snippets for all 14 live browser IDEs.',
        parameters: [{ name: 'language', in: 'query', schema: { type: 'string', example: 'python' }, required: false }],
        responses: { '200': { description: 'IDE catalog or single language entry' } }
      }
    },
    '/v1/stylus/markdown-to-blocks': {
      post: {
        summary: 'Convert Markdown to Stylus Blocks',
        operationId: 'stylusMarkdownToBlocks',
        tags: ['Stylus - Notes'],
        description: 'Parses CommonMark/GFM markdown into structured Stylus block AST JSON.',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' } } } },
        responses: { '200': { description: 'Structured title and blocks array' } }
      }
    },
    '/v1/webdrop/room': {
      get: {
        summary: 'Create WebDrop Transfer Room',
        operationId: 'createWebDropRoom',
        tags: ['WebDrop - Transfer'],
        description: 'Generates a WebDrop room code, browser URL, WebSocket signaling relay URL, and compact SVG visual code.',
        parameters: [{ name: 'room', in: 'query', schema: { type: 'string', example: 'STUDIO1' }, required: false }],
        responses: { '200': { description: 'Room URLs and signaling details' } }
      }
    },
    '/v1/utility/jwt': {
      post: {
        summary: 'Decode JWT Header & Claims',
        operationId: 'decodeJwt',
        tags: ['Utility - Developer'],
        description: 'Decodes JWT header and payload claims cleanly and reports expiration status.',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' } } } },
        responses: { '200': { description: 'Decoded JWT header, payload, and timestamps' } }
      }
    },
    '/v1/utility/cron': {
      get: {
        summary: 'Parse Cron & Compute Upcoming Runs',
        operationId: 'parseCron',
        tags: ['Utility - Developer'],
        description: 'Validates a 5-field cron schedule and computes next UTC execution times.',
        parameters: [{ name: 'expression', in: 'query', schema: { type: 'string', example: '*/15 * * * *' }, required: false }],
        responses: { '200': { description: 'Parsed cron fields and nextRunsUtc' } }
      }
    },
    '/v1/utility/time': {
      get: {
        summary: 'Inspect Unix / ISO Timestamp',
        operationId: 'inspectTimestamp',
        tags: ['Utility - Developer'],
        description: 'Converts Unix seconds/ms or ISO date strings into canonical time formats.',
        parameters: [{ name: 'input', in: 'query', schema: { type: 'string', example: '2027-01-01T00:00:00Z' }, required: false }],
        responses: { '200': { description: 'Unix seconds, ms, ISO-8601, and UTC strings' } }
      }
    },
    '/mcp': {
      post: {
        summary: 'Model Context Protocol (MCP) Streamable Endpoint',
        operationId: 'callMcp',
        tags: ['Model Context Protocol (MCP)'],
        description: 'Direct streamable JSON-RPC endpoint hosting all 58 computational tools for Claude, Cursor, Windsurf, and custom AI agents. Subject to 5 free requests/day, followed by 0.002 USDC x402 settlement.',
        parameters: [
          {
            name: 'PAYMENT-SIGNATURE',
            in: 'header',
            required: false,
            schema: { type: 'string' },
            description: 'EVM cryptographic proof fulfilling the x402 payment challenge issued upon 402 responses'
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  jsonrpc: { type: 'string', example: '2.0' },
                  method: { type: 'string', example: 'tools/list' },
                  id: { type: 'number', example: 1 },
                  params: { type: 'object' }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'JSON-RPC result stream in text/event-stream or application/json',
            content: { 'text/event-stream': { schema: { type: 'string' } } }
          },
          '402': {
            description: 'Payment Required - Issued once the 5 free daily requests are exhausted.',
            content: { 'application/json': { schema: { type: 'object' } } }
          }
        }
      }
    }
  }
};
