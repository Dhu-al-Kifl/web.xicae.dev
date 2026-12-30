import { Hono } from 'hono';
import { calculatePrayerTimes, calculateQibla, convertHijri } from '../engines/miqat/celestial';
import { resolveLocation } from '../engines/miqat/city-resolver';
import { calculateMonthlyPrayerTimes } from '../engines/miqat/monthly-schedule';
import {
  generateMediaOptimizationRecipe,
  inspectMediaContainer,
  generatePdfPlan,
  optimizeSvgString,
  calculateImageParameters,
  generateConversionPlan,
  COMPRESS_PRESETS_CATALOG,
  type CompressionRecipeRequest
} from '../engines/compress';
import {
  formatSourceCode,
  generateWorkspaceManifest,
  generateCodeRecipe,
  type FormatCodeRequest,
  type WorkspaceManifestRequest,
  type CodeRecipeRequest
} from '../engines/webcode/code-recipe';
import {
  evaluateFormula,
  parseTabularData,
  generateDocumentRecipe,
  getConversionPlan,
  calculateVatTax,
  generatePdfAssemblyPlan,
  generateSlideDeck,
  lookupFormulaSyntax,
  type FormulaEvaluationRequest,
  type TabularParseRequest,
  type DocumentRecipeRequest
} from '../engines/weboffice';
import {
  analyzeColor,
  parseLatex,
  generateSvgDiagram
} from '../engines/stylus/stylus-recipe';
import {
  markdownToStylusBlocks,
  stylusBlocksToMarkdown
} from '../engines/stylus/markdown-blocks';
import { getIdeEnvironment } from '../engines/webcode/ide-catalog';
import { createWebDropRoomPlan } from '../engines/webdrop/webdrop-recipe';
import {
  decodeJwtToken,
  inspectCronExpression,
  inspectTimestamp
} from '../engines/utility/dev-tools';
import {
  evaluateMathExpression,
  convertUnits,
  convertTableFormat,
  generateUnifiedDiff,
  testRegex,
  processCrypto
} from '../engines/utility/compute-recipe';

export const restRoutes = new Hono();

// ==========================================
// 1. MIQAT REST ENDPOINTS
// ==========================================

const handlePrayerTimes = async (c: any) => {
  const cityQuery = c.req.query('city') || c.req.query('location') || c.req.query('q') || c.req.query('slug');
  const latQuery = c.req.query('lat') || c.req.query('latitude');
  const lonQuery = c.req.query('lon') || c.req.query('longitude');
  const date = c.req.query('date') || new Date().toISOString().split('T')[0];

  let lat: number;
  let lon: number;
  let tzOffset: number | undefined;
  let method = c.req.query('method') || c.req.query('calculation_method');
  let asr = (c.req.query('asr') || c.req.query('asr_school')) as 'Shafi' | 'Hanafi' | undefined;
  let locationInfo: any = null;

  if (cityQuery) {
    const resolved = await resolveLocation(cityQuery);
    lat = resolved.latitude;
    lon = resolved.longitude;
    tzOffset = resolved.timezoneOffsetHours;
    if (!method) method = resolved.recommendedCalculationMethod;
    if (!asr) asr = resolved.recommendedAsrSchool;
    locationInfo = {
      city: resolved.name,
      country: resolved.country,
      countryCode: resolved.countryCode,
      timezoneName: resolved.timezoneName,
      source: resolved.source,
      fallbackOccurred: resolved.fallbackOccurred
    };
  } else if (latQuery && lonQuery) {
    lat = Number(latQuery);
    lon = Number(lonQuery);
    const tzParam = c.req.query('tz') || c.req.query('timezone') || c.req.query('timezone_offset');
    tzOffset = tzParam !== undefined ? Number(tzParam) : undefined;
    if (!method) method = 'UmmAlQura';
    if (!asr) asr = 'Shafi';
  } else {
    lat = 21.4225;
    lon = 39.8262;
    tzOffset = 3;
    if (!method) method = 'UmmAlQura';
    if (!asr) asr = 'Shafi';
    locationInfo = { city: 'Makkah', country: 'Saudi Arabia', countryCode: 'SA' };
  }

  const explicitTz = c.req.query('tz') || c.req.query('timezone') || c.req.query('timezone_offset');
  if (explicitTz !== undefined) {
    tzOffset = Number(explicitTz);
  }

  const result = calculatePrayerTimes(date, lat, lon, method, asr, tzOffset);
  const qibla = calculateQibla(lat, lon);

  return c.json({
    ...result,
    ...(locationInfo ? { location: locationInfo } : {}),
    fasting: {
      suhoorEnds: result.schedule.fajr,
      iftarStarts: result.schedule.maghrib
    },
    qibla: {
      bearingDeg: qibla.bearingDeg,
      compassDirection: qibla.compassDirection,
      distanceKm: qibla.distanceKm
    }
  });
};

restRoutes.get('/v1/prayer-times', handlePrayerTimes);
restRoutes.get('/v1/miqat/prayer-times', handlePrayerTimes);

const handleMonthlySchedule = async (c: any) => {
  const cityQuery = c.req.query('city') || c.req.query('location') || c.req.query('q') || c.req.query('slug');
  const latQuery = c.req.query('lat') || c.req.query('latitude');
  const lonQuery = c.req.query('lon') || c.req.query('longitude');
  const yearQuery = c.req.query('year');
  const monthQuery = c.req.query('month');

  let body: any = {};
  if (c.req.method === 'POST') {
    body = await c.req.json().catch(() => ({}));
  }

  const activeCity = cityQuery || body.city || body.city_or_pin_code;
  const activeLat = latQuery !== undefined ? Number(latQuery) : (body.latitude !== undefined ? Number(body.latitude) : undefined);
  const activeLon = lonQuery !== undefined ? Number(lonQuery) : (body.longitude !== undefined ? Number(body.longitude) : undefined);

  let lat = activeLat;
  let lon = activeLon;
  let tzOffset = c.req.query('tz') ? Number(c.req.query('tz')) : (body.timezone_offset !== undefined ? Number(body.timezone_offset) : undefined);
  let method = c.req.query('method') || body.calculation_method;
  let asr = (c.req.query('asr') || body.asr_school) as 'Shafi' | 'Hanafi' | undefined;
  let locationInfo: any = null;

  if (activeCity || (lat === undefined || lon === undefined)) {
    const resolved = await resolveLocation(activeCity || '');
    if (lat === undefined || lon === undefined) {
      lat = resolved.latitude;
      lon = resolved.longitude;
    }
    if (tzOffset === undefined) tzOffset = resolved.timezoneOffsetHours;
    if (!method) method = resolved.recommendedCalculationMethod;
    if (!asr) asr = resolved.recommendedAsrSchool;
    locationInfo = {
      city: resolved.name,
      country: resolved.country,
      countryCode: resolved.countryCode
    };
  }

  const now = new Date();
  const year = Number(yearQuery || body.year) || now.getFullYear();
  const month = Number(monthQuery || body.month) || (now.getMonth() + 1);

  const schedule = calculateMonthlyPrayerTimes({
    year,
    month,
    latitude: lat!,
    longitude: lon!,
    methodName: method || 'MuslimWorldLeague',
    asrMethod: asr || 'Shafi',
    timezoneOffsetHours: tzOffset
  });

  return c.json({
    ...(locationInfo ? { location: locationInfo } : {}),
    ...schedule
  });
};

restRoutes.get('/v1/miqat/monthly-schedule', handleMonthlySchedule);
restRoutes.post('/v1/miqat/monthly-schedule', handleMonthlySchedule);

const handleQibla = async (c: any) => {
  const cityQuery = c.req.query('city') || c.req.query('location') || c.req.query('q') || c.req.query('slug');
  const latQuery = c.req.query('lat') || c.req.query('latitude');
  const lonQuery = c.req.query('lon') || c.req.query('longitude');

  let lat: number;
  let lon: number;
  let locationInfo: any = null;

  if (cityQuery) {
    const resolved = await resolveLocation(cityQuery);
    lat = resolved.latitude;
    lon = resolved.longitude;
    locationInfo = {
      city: resolved.name,
      country: resolved.country,
      countryCode: resolved.countryCode,
      source: resolved.source
    };
  } else if (latQuery && lonQuery) {
    lat = Number(latQuery);
    lon = Number(lonQuery);
  } else {
    lat = 21.4225;
    lon = 39.8262;
    locationInfo = { city: 'Makkah', country: 'Saudi Arabia', countryCode: 'SA' };
  }

  const result = calculateQibla(lat, lon);
  return c.json({
    ...result,
    ...(locationInfo ? { location: locationInfo } : {})
  });
};

restRoutes.get('/v1/qibla', handleQibla);
restRoutes.get('/v1/qibla-vector', handleQibla);
restRoutes.get('/v1/miqat/qibla', handleQibla);

const handleMonthlyTimetable = async (c: any) => {
  const cityQuery = c.req.query('city') || c.req.query('location') || c.req.query('q') || c.req.query('slug');
  const latQuery = c.req.query('lat') || c.req.query('latitude');
  const lonQuery = c.req.query('lon') || c.req.query('longitude');

  const now = new Date();
  const year = parseInt(c.req.query('year') || String(now.getFullYear()), 10);
  const month = parseInt(c.req.query('month') || String(now.getMonth() + 1), 10);

  let lat: number;
  let lon: number;
  let tzOffset: number | undefined;
  let method = c.req.query('method') || c.req.query('calculation_method');
  let asr = (c.req.query('asr') || c.req.query('asr_school')) as 'Shafi' | 'Hanafi' | undefined;
  let locationInfo: any = null;

  if (cityQuery) {
    const resolved = await resolveLocation(cityQuery);
    lat = resolved.latitude;
    lon = resolved.longitude;
    tzOffset = resolved.timezoneOffsetHours;
    if (!method) method = resolved.recommendedCalculationMethod;
    if (!asr) asr = resolved.recommendedAsrSchool;
    locationInfo = {
      city: resolved.name,
      country: resolved.country,
      countryCode: resolved.countryCode,
      timezoneName: resolved.timezoneName
    };
  } else if (latQuery && lonQuery) {
    lat = Number(latQuery);
    lon = Number(lonQuery);
    const tzParam = c.req.query('tz') || c.req.query('timezone') || c.req.query('timezone_offset');
    tzOffset = tzParam !== undefined ? Number(tzParam) : undefined;
    if (!method) method = 'UmmAlQura';
    if (!asr) asr = 'Shafi';
  } else {
    lat = 21.4225;
    lon = 39.8262;
    tzOffset = 3;
    if (!method) method = 'UmmAlQura';
    if (!asr) asr = 'Shafi';
    locationInfo = { city: 'Makkah', country: 'Saudi Arabia', countryCode: 'SA' };
  }

  const explicitTz = c.req.query('tz') || c.req.query('timezone') || c.req.query('timezone_offset');
  if (explicitTz !== undefined) {
    tzOffset = Number(explicitTz);
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  const timetable = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayResult = calculatePrayerTimes(dateStr, lat, lon, method, asr, tzOffset);
    timetable.push({
      date: dateStr,
      day,
      schedule: dayResult.schedule,
      fasting: {
        suhoorEnds: dayResult.schedule.fajr,
        iftarStarts: dayResult.schedule.maghrib
      }
    });
  }

  return c.json({
    year,
    month,
    daysInMonth,
    method,
    asrMethod: asr,
    coordinates: { latitude: lat, longitude: lon },
    timezoneOffsetHours: tzOffset,
    ...(locationInfo ? { location: locationInfo } : {}),
    timetable
  });
};

restRoutes.get('/v1/prayer-times/monthly', handleMonthlyTimetable);
restRoutes.get('/v1/miqat/prayer-times/monthly', handleMonthlyTimetable);

const handleToday = async (c: any) => {
  const cityQuery = c.req.query('city') || c.req.query('location') || c.req.query('q');
  const offset = Number(c.req.query('offset') || '0');
  const todayDate = new Date().toISOString().split('T')[0];

  const hijri = convertHijri(todayDate, offset);

  const dayOfWeek = new Date().getDay(); // 0=Sun, 1=Mon, 4=Thu
  const isMondayOrThursday = dayOfWeek === 1 || dayOfWeek === 4;
  const hDay = hijri.hijriDate.day;
  const isAyyamAlBeed = (hDay === 13 || hDay === 14 || hDay === 15) && hijri.hijriDate.month !== 12;
  const isRamadan = hijri.hijriDate.month === 9;

  let fastingRecommendation = 'None';
  if (isRamadan) {
    fastingRecommendation = 'Fard (Obligatory Ramadan Fast)';
  } else if (isAyyamAlBeed && isMondayOrThursday) {
    fastingRecommendation = 'Sunnah (Ayyam al-Beed + Weekly Fast)';
  } else if (isAyyamAlBeed) {
    fastingRecommendation = 'Sunnah (Ayyam al-Beed - White Days)';
  } else if (isMondayOrThursday) {
    fastingRecommendation = 'Sunnah (Weekly Sunnah Fast)';
  }

  let prayerSchedule = null;
  if (cityQuery) {
    const loc = await resolveLocation(cityQuery);
    const times = calculatePrayerTimes(
      todayDate,
      loc.latitude,
      loc.longitude,
      loc.recommendedCalculationMethod,
      loc.recommendedAsrSchool,
      loc.timezoneOffsetHours
    );
    prayerSchedule = {
      city: loc.name,
      country: loc.country,
      schedule: times.schedule,
      fasting: {
        suhoorEnds: times.schedule.fajr,
        iftarStarts: times.schedule.maghrib
      }
    };
  }

  return c.json({
    gregorianDate: todayDate,
    hijriDate: hijri.hijriDate,
    moonPhase: hijri.moonPhase,
    event: hijri.event,
    sunnahFasting: {
      isRecommendedFast: isMondayOrThursday || isAyyamAlBeed || isRamadan,
      recommendation: fastingRecommendation,
      isAyyamAlBeed,
      isMondayOrThursday,
      isRamadan
    },
    ...(prayerSchedule ? { prayerTimes: prayerSchedule } : {})
  });
};

restRoutes.get('/v1/today', handleToday);
restRoutes.get('/v1/miqat/today', handleToday);

const handleHijri = (c: any) => {
  const date = c.req.query('date') || new Date().toISOString().split('T')[0];
  const offset = Number(c.req.query('offset') || c.req.query('adjustment_days') || '0');

  const result = convertHijri(date, offset);
  return c.json(result);
};

restRoutes.get('/v1/hijri-date', handleHijri);
restRoutes.get('/v1/miqat/hijri-date', handleHijri);

const handleMoonPhase = (c: any) => {
  const date = c.req.query('date') || new Date().toISOString().split('T')[0];
  const offset = Number(c.req.query('offset') || '0');

  const result = convertHijri(date, offset);
  return c.json({
    gregorianDate: result.gregorianDate,
    moonPhase: result.moonPhase,
    hijriDate: {
      day: result.hijriDate.day,
      monthNameEn: result.hijriDate.monthNameEn,
      year: result.hijriDate.year,
      formattedEn: result.hijriDate.formattedEn
    }
  });
};

restRoutes.get('/v1/moon-phase', handleMoonPhase);
restRoutes.get('/v1/miqat/moon-phase', handleMoonPhase);

// ==========================================
// 2. COMPRESS REST ENDPOINTS
// ==========================================

const handleTranscodePlan = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  
  const normalized: CompressionRecipeRequest = {
    mediaType: body.mediaType || body.media_type || 'video',
    inputFormat: body.inputFormat || body.input_format || body.format || 'mp4',
    outputFormat: body.outputFormat || body.output_format || 'mp4',
    durationSeconds: body.durationSeconds || body.duration_seconds || body.duration,
    originalSizeBytes: body.originalSizeBytes || body.original_size_bytes,
    targetSizeBytes: body.targetSizeBytes || body.target_size_bytes,
    targetSizeMB: body.targetSizeMB || body.target_size_mb || body.current_size_mb,
    resolutionPreset: body.resolutionPreset || body.resolution_preset,
    targetWidth: body.targetWidth || body.target_width,
    targetHeight: body.targetHeight || body.target_height,
    fpsPreset: body.fpsPreset || body.fps_preset,
    crfPreset: body.crfPreset || body.crf_preset,
    muteAudio: body.muteAudio ?? body.mute_audio,
    normalizeAudio: body.normalizeAudio ?? body.normalize_audio,
    useCasePreset: body.useCasePreset || body.use_case_preset
  };

  const recipe = generateMediaOptimizationRecipe(normalized);
  return c.json(recipe);
};

restRoutes.post('/v1/transcode-plan', handleTranscodePlan);
restRoutes.post('/v1/compress/recipe', handleTranscodePlan);

const handleInspectMedia = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const result = inspectMediaContainer({
    fileName: body.fileName || body.file_name || 'asset.mp4',
    mimeType: body.mimeType || body.mime_type || 'video/mp4',
    fileSizeBytes: Number(body.fileSizeBytes || body.file_size_bytes || 1048576)
  });
  return c.json(result);
};

restRoutes.post('/v1/inspect', handleInspectMedia);
restRoutes.post('/v1/compress/inspect', handleInspectMedia);

const handlePdfPlan = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const result = generatePdfPlan({
    currentSizeBytes: Number(body.currentSizeBytes || body.current_size_bytes || 5242880),
    targetMaxSizeBytes: body.targetMaxSizeBytes ? Number(body.targetMaxSizeBytes) : undefined,
    profile: body.profile || 'ebook_150dpi',
    convertToGrayscale: Boolean(body.convertToGrayscale ?? body.convert_to_grayscale)
  });
  return c.json(result);
};

restRoutes.post('/v1/pdf-plan', handlePdfPlan);
restRoutes.post('/v1/compress/pdf-plan', handlePdfPlan);

const handleOptimizeSvg = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const svg = body.svgContent || body.svg_content || body.svg || '';
  try {
    const result = optimizeSvgString(svg);
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 400);
  }
};

restRoutes.post('/v1/optimize-svg', handleOptimizeSvg);
restRoutes.post('/v1/compress/optimize-svg', handleOptimizeSvg);

const handleImagePlan = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const result = calculateImageParameters({
    inputFormat: body.inputFormat || body.input_format || body.format || 'jpg',
    outputFormat: body.outputFormat || body.output_format || 'webp',
    originalSizeBytes: body.originalSizeBytes || body.original_size_bytes,
    targetMaxSizeBytes: body.targetMaxSizeBytes || body.target_max_size_bytes || (body.target_max_size_kb ? body.target_max_size_kb * 1024 : undefined),
    sourceWidth: body.sourceWidth || body.source_width || body.width,
    sourceHeight: body.sourceHeight || body.source_height || body.height,
    targetWidth: body.targetWidth || body.target_width,
    targetHeight: body.targetHeight || body.target_height,
    quality: body.quality,
    lossless: body.lossless,
    stripExif: body.stripExif ?? body.strip_exif
  });
  return c.json(result);
};

restRoutes.post('/v1/image-plan', handleImagePlan);
restRoutes.post('/v1/compress/image-plan', handleImagePlan);

const handleConversionPlan = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const from = body.fromFormat || body.from_format || body.from || c.req.query('from') || 'mov';
  const to = body.toFormat || body.to_format || body.to || c.req.query('to') || 'mp4';
  const result = generateConversionPlan({ fromFormat: from, toFormat: to });
  return c.json(result);
};

restRoutes.post('/v1/compress/conversion-plan', handleConversionPlan);
restRoutes.get('/v1/compress/conversion-plan', handleConversionPlan);

const handleCompressPresets = (c: any) => {
  return c.json({
    totalPresets: Object.keys(COMPRESS_PRESETS_CATALOG).length,
    presets: COMPRESS_PRESETS_CATALOG
  });
};

restRoutes.get('/v1/compress/presets', handleCompressPresets);

// ==========================================
// 3. WEBCODE REST ENDPOINTS
// ==========================================

const handleFormatCode = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const normalized: FormatCodeRequest = {
    code: body.code || body.codeSnippet || body.code_snippet || '',
    language: body.language || body.lang || 'javascript',
    tabSize: body.tabSize || body.tab_size
  };

  const result = formatSourceCode(normalized);
  return c.json(result);
};

restRoutes.post('/v1/format', handleFormatCode);
restRoutes.post('/v1/webcode/format', handleFormatCode);

const handleWorkspaceBundle = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const normalized: WorkspaceManifestRequest = {
    projectName: body.projectName || body.project_name || 'project',
    template: body.template || 'vanilla-js',
    filePaths: body.filePaths || body.file_paths
  };

  const result = generateWorkspaceManifest(normalized);
  return c.json(result);
};

restRoutes.post('/v1/workspace-bundle', handleWorkspaceBundle);
restRoutes.post('/v1/webcode/workspace-bundle', handleWorkspaceBundle);

const handleLintCode = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const normalized: CodeRecipeRequest = {
    codeSnippet: body.codeSnippet || body.code_snippet || body.code || '',
    language: body.language || body.lang || 'javascript',
    operation: body.operation || body.op || 'validate_syntax'
  };

  const result = generateCodeRecipe(normalized);
  return c.json(result);
};

restRoutes.post('/v1/lint', handleLintCode);
restRoutes.post('/v1/webcode/lint', handleLintCode);
restRoutes.post('/v1/webcode/recipe', handleLintCode);

// ==========================================
// 4. WEBOFFICE REST ENDPOINTS
// ==========================================

const handleEvaluateFormula = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  let ctx: Record<string, any> = {};
  if (typeof body.gridContext === 'string') {
    try { ctx = JSON.parse(body.gridContext); } catch {}
  } else if (body.gridContext || body.grid_context) {
    ctx = body.gridContext || body.grid_context;
  }

  const normalized: FormulaEvaluationRequest = {
    formula: body.formula || body.expr || '=SUM(0)',
    gridContext: ctx
  };

  const result = evaluateFormula(normalized);
  return c.json(result);
};

restRoutes.post('/v1/evaluate-formula', handleEvaluateFormula);
restRoutes.post('/v1/weboffice/evaluate', handleEvaluateFormula);

const handleParseTable = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const normalized: TabularParseRequest = {
    rawTableString: body.rawTableString || body.raw_table_string || body.content || body.table || body.csv || '',
    delimiter: body.delimiter || body.delim,
    hasHeaderRow: body.hasHeaderRow ?? body.has_header_row ?? true
  };

  const result = parseTabularData(normalized);
  return c.json(result);
};

restRoutes.post('/v1/parse-table', handleParseTable);
restRoutes.post('/v1/weboffice/parse-table', handleParseTable);

const handleConvertSchema = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const normalized: DocumentRecipeRequest = {
    documentType: body.documentType || body.document_type || 'word_docx',
    title: body.title || 'Untitled Document',
    contentSections: body.contentSections || body.content_sections
  };

  const result = generateDocumentRecipe(normalized);
  return c.json(result);
};

restRoutes.post('/v1/convert-schema', handleConvertSchema);
restRoutes.post('/v1/weboffice/document-recipe', handleConvertSchema);

const handleOfficeConversionPlan = async (c: any) => {
  let body: any = {};
  if (c.req.method === 'POST') {
    body = await c.req.json().catch(() => ({}));
  }
  const from = c.req.query('from') || c.req.query('source') || body.source_format || body.from || 'docx';
  const to = c.req.query('to') || c.req.query('target') || body.target_format || body.to || 'pdf';
  const plan = getConversionPlan(from, to);
  return c.json(plan);
};

restRoutes.get('/v1/weboffice/conversion-plan', handleOfficeConversionPlan);
restRoutes.post('/v1/weboffice/conversion-plan', handleOfficeConversionPlan);

const handleVatTax = async (c: any) => {
  let body: any = {};
  if (c.req.method === 'POST') {
    body = await c.req.json().catch(() => ({}));
  }
  const country = c.req.query('country') || c.req.query('country_code') || body.country_code || body.country || 'gb';
  const amount = Number(c.req.query('amount') || body.amount || 100);
  const isInclusive = c.req.query('inclusive') === 'true' || Boolean(body.is_inclusive ?? body.inclusive);
  const useReduced = c.req.query('reduced') === 'true' || Boolean(body.use_reduced_rate ?? body.reduced);

  const result = calculateVatTax({
    countryCode: country,
    amount,
    isInclusive,
    useReducedRate: useReduced
  });
  return c.json(result);
};

restRoutes.get('/v1/weboffice/vat-tax', handleVatTax);
restRoutes.post('/v1/weboffice/vat-tax', handleVatTax);

const handlePdfAssembly = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const plan = generatePdfAssemblyPlan({
    action: body.action || 'merge',
    pageRanges: body.page_ranges || body.pageRanges,
    rotationDegrees: body.rotation_degrees || body.rotationDegrees,
    watermarkText: body.watermark_text || body.watermarkText,
    watermarkOpacity: body.watermark_opacity || body.watermarkOpacity,
    pageSize: body.page_size || body.pageSize,
    orientation: body.orientation
  });
  return c.json(plan);
};

restRoutes.post('/v1/weboffice/pdf-assembly', handlePdfAssembly);

const handleSlideDeck = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const topic = body.topic || body.topic_or_outline || body.outline || 'Product Strategy';
  const count = body.slide_count || body.count;
  const theme = body.theme;

  const result = generateSlideDeck({
    topicOrOutline: topic,
    slideCount: count,
    theme
  });
  return c.json(result);
};

restRoutes.post('/v1/weboffice/slide-deck', handleSlideDeck);

const handleFormulaSyntax = async (c: any) => {
  let body: any = {};
  if (c.req.method === 'POST') {
    body = await c.req.json().catch(() => ({}));
  }
  const formula = c.req.query('formula') || c.req.query('name') || body.formula_name || body.name || 'SUM';
  const def = lookupFormulaSyntax(formula);
  if (!def) {
    return c.json({ found: false, query: formula, message: `Formula "${formula}" not found in encyclopedia.` }, 404);
  }
  return c.json({ found: true, ...def });
};

restRoutes.get('/v1/weboffice/formula-syntax', handleFormulaSyntax);
restRoutes.post('/v1/weboffice/formula-syntax', handleFormulaSyntax);

// ==========================================
// 5. STYLUS REST ENDPOINTS
// ==========================================

const handleColorContrast = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const color = body.color || c.req.query('color') || '#8B5CF6';
  const bg = body.backgroundColor || body.background_color || c.req.query('bg');
  const result = analyzeColor({ color, backgroundColor: bg });
  return c.json(result);
};

restRoutes.post('/v1/color-contrast', handleColorContrast);
restRoutes.get('/v1/color-contrast', handleColorContrast);
restRoutes.post('/v1/stylus/color', handleColorContrast);

const handleLatexParse = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const latex = body.latex || c.req.query('latex') || '';
  const format = body.format || c.req.query('format') || 'unicode';
  const result = parseLatex({ latex, format });
  return c.json(result);
};

restRoutes.post('/v1/latex-parse', handleLatexParse);
restRoutes.get('/v1/latex-parse', handleLatexParse);
restRoutes.post('/v1/stylus/latex', handleLatexParse);

const handleDiagramSvg = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const result = generateSvgDiagram({
    title: body.title,
    direction: body.direction,
    theme: body.theme,
    nodes: body.nodes || [],
    edges: body.edges || []
  });
  if (c.req.query('raw') === 'true') {
    return c.text(result.svg, 200, { 'Content-Type': 'image/svg+xml' });
  }
  return c.json(result);
};

restRoutes.post('/v1/diagram-svg', handleDiagramSvg);
restRoutes.post('/v1/stylus/diagram', handleDiagramSvg);

// ==========================================
// 6. UTILITY / COMPUTE REST ENDPOINTS
// ==========================================

const handleCalculate = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const expr = body.expression || body.expr || c.req.query('expr') || '0';
  const vars = body.variables || {};
  const precision = body.precision !== undefined ? Number(body.precision) : undefined;
  const result = evaluateMathExpression({ expression: expr, variables: vars, precision });
  return c.json(result);
};

restRoutes.post('/v1/calculate', handleCalculate);
restRoutes.get('/v1/calculate', handleCalculate);
restRoutes.post('/v1/utility/calculate', handleCalculate);

const handleConvertUnits = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const val = Number(body.value !== undefined ? body.value : c.req.query('value') || 1);
  const from = body.fromUnit || body.from_unit || c.req.query('from') || 'mb';
  const to = body.toUnit || body.to_unit || c.req.query('to') || 'gb';
  const basePx = body.rootBasePx || (c.req.query('base') ? Number(c.req.query('base')) : 16);
  try {
    const result = convertUnits({ value: val, fromUnit: from, toUnit: to, rootBasePx: basePx });
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 400);
  }
};

restRoutes.post('/v1/convert-units', handleConvertUnits);
restRoutes.get('/v1/convert-units', handleConvertUnits);
restRoutes.post('/v1/utility/units', handleConvertUnits);

const handleConvertTable = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const data = body.data || body.table || '';
  const src = body.sourceFormat || body.source_format || 'auto';
  const tgt = body.targetFormat || body.target_format || 'json';
  const result = convertTableFormat({ data, sourceFormat: src, targetFormat: tgt });
  return c.json(result);
};

restRoutes.post('/v1/convert-table', handleConvertTable);
restRoutes.post('/v1/utility/table', handleConvertTable);

const handleDiff = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const orig = body.originalText || body.original_text || '';
  const mod = body.modifiedText || body.modified_text || '';
  const file = body.fileName || body.file_name || 'patch.diff';
  const result = generateUnifiedDiff({ originalText: orig, modifiedText: mod, fileName: file });
  return c.json(result);
};

restRoutes.post('/v1/diff', handleDiff);
restRoutes.post('/v1/utility/diff', handleDiff);

const handleRegex = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const pattern = body.pattern || c.req.query('pattern') || '';
  const flags = body.flags || c.req.query('flags') || 'g';
  const text = body.text || '';
  const result = testRegex({ pattern, flags, text });
  return c.json(result);
};

restRoutes.post('/v1/regex', handleRegex);
restRoutes.post('/v1/utility/regex', handleRegex);

const handleCrypto = async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const action = body.action || c.req.query('action') || 'uuid';
  const text = body.text || '';
  const result = await processCrypto({ action, text });
  return c.json(result);
};

restRoutes.post('/v1/crypto', handleCrypto);
restRoutes.get('/v1/crypto', handleCrypto);
restRoutes.post('/v1/utility/crypto', handleCrypto);

// ==========================================
// 7. STYLUS MARKDOWN AST, WEBCODE 14 IDES & WEBDROP ROOMS
// ==========================================

restRoutes.post('/v1/stylus/markdown-to-blocks', async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  return c.json(markdownToStylusBlocks(body.markdown || '', body.fallbackTitle || 'Untitled'));
});

restRoutes.post('/v1/stylus/blocks-to-markdown', async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  const title = body.title || 'Untitled';
  const markdown = stylusBlocksToMarkdown(title, Array.isArray(body.blocks) ? body.blocks : []);
  return c.json({ title, markdown });
});

restRoutes.get('/v1/webcode/ides', (c: any) => {
  const lang = c.req.query('language') || c.req.query('lang');
  return c.json(getIdeEnvironment(lang));
});

const handleWebDropRoom = async (c: any) => {
  const body = c.req.method === 'POST' ? await c.req.json().catch(() => ({})) : {};
  const room = body.room || body.room_code || c.req.query('room');
  return c.json(createWebDropRoomPlan(room));
};

restRoutes.get('/v1/webdrop/room', handleWebDropRoom);
restRoutes.post('/v1/webdrop/room', handleWebDropRoom);

restRoutes.post('/v1/utility/jwt', async (c: any) => {
  const body = await c.req.json().catch(() => ({}));
  return c.json(decodeJwtToken(body.token || ''));
});

const handleCron = async (c: any) => {
  const body = c.req.method === 'POST' ? await c.req.json().catch(() => ({})) : {};
  const expr = body.expression || c.req.query('expression') || '*/15 * * * *';
  const count = Number(body.count || c.req.query('count') || 5);
  return c.json(inspectCronExpression(expr, count));
};
restRoutes.get('/v1/utility/cron', handleCron);
restRoutes.post('/v1/utility/cron', handleCron);

const handleTime = async (c: any) => {
  const body = c.req.method === 'POST' ? await c.req.json().catch(() => ({})) : {};
  const input = body.input ?? c.req.query('input');
  return c.json(inspectTimestamp(input));
};
restRoutes.get('/v1/utility/time', handleTime);
restRoutes.post('/v1/utility/time', handleTime);

