export type SupportedLang = 'es' | 'pt' | 'de' | 'fr' | 'hi';

export interface LangStrings {
  langName: string;
  compressVideo: string;
  convertH1: (from: string, to: string) => string;
  convertTitle: (from: string, to: string) => string;
  convertDesc: (from: string, to: string) => string;
  compressH1: (name: string) => string;
  compressTitle: (name: string) => string;
  compressDesc: (name: string, engine: string) => string;
  platformH1: (platform: string, limitMb: number) => string;
  platformTitle: (platform: string, limitMb: number) => string;
  platformDesc: (platform: string, limitMb: number) => string;
  zeroCloudUploads: string;
  whyConvert: (from: string, to: string) => string;
  benefits: (from: string, to: string) => string[];
  howToTitle: (from: string, to: string) => string;
  howToSteps: (from: string, to: string) => { name: string; text: string }[];
  faqsTitle: string;
  faqs: (from: string, to: string) => { q: string; a: string }[];
  platformBenefits: (platform: string, limitMb: number) => string[];
  platformFaqs: (platform: string, limitMb: number) => { q: string; a: string }[];
  tipsTitle: string;
  formatTips: (format: string) => string[];
  formatFaqs: (format: string) => { q: string; a: string }[];
  ui: {
    home: string;
    convert: string;
    compress: string;
    presets: string;
    related: string;
    badgePrivate: string;
    wasmAcellerated: string;
  };
}

export const I18N_DICTIONARY: Record<SupportedLang, LangStrings> = {
  es: {
    langName: 'Español',
    compressVideo: 'Comprimir video',
    convertH1: (f, t) => `Convertir ${f} a ${t} Online`,
    convertTitle: (f, t) => `Convertidor ${f} a ${t} Online (${f} ➔ ${t})`,
    convertDesc: (f, t) => `Convierte archivos ${f} a ${t} rápidamente. Procesamiento optimizado y eficiente.`,
    compressH1: (name) => `Comprimir ${name} Online`,
    compressTitle: (name) => `Compresor de ${name} — Reducir Tamaño de Archivo Online`,
    compressDesc: (name, engine) => `Reduce el tamaño de archivos ${name} hasta un 90% con ${engine}. Máxima velocidad y calidad.`,
    platformH1: (p, mb) => `Compresor de Video para ${p} (Límite ${mb}MB)`,
    platformTitle: (p, mb) => `Compresor para ${p} — Reducir Videos a menos de ${mb}MB`,
    platformDesc: (p, mb) => `Comprime videos para ${p} por debajo de ${mb}MB con alta fidelidad visual.`,
    zeroCloudUploads: 'Procesamiento de Alta Eficiencia // MOTOR ESTÁNDAR',
    whyConvert: (f, t) => `¿Por qué convertir ${f} a ${t}?`,
    benefits: (f, t) => [
      `Procesamiento directo: Convierte archivos ${f} con máxima rapidez.`,
      `Optimización avanzada: Procesamiento eficiente mediante tecnología optimizada.`,
      `Aceleración por hardware: Utiliza WebCodecs para codificar ${t} a máxima velocidad.`,
      `Sin marcas de agua: Conversiones limpias con estándares de calidad.`
    ],
    howToTitle: (f, t) => `Guía en 3 pasos para convertir ${f} a ${t}`,
    howToSteps: (f, t) => [
      { name: `Seleccionar archivo ${f}`, text: `Arrastra tu archivo ${f} al área de trabajo o búscalo en tu dispositivo.` },
      { name: `Ajustar parámetros`, text: `Modifica el nivel de calidad (CRF) o el tamaño deseado en MB.` },
      { name: `Descargar ${t}`, text: `Pulsa Iniciar Compresión y guarda tu archivo ${t} al instante.` }
    ],
    faqsTitle: 'Preguntas Frecuentes',
    faqs: (f, t) => [
      { q: `¿Cómo se procesan los archivos ${f} a ${t}?`, a: `El procesamiento se realiza directamente en tu navegador utilizando tecnología moderna de alta eficiencia. Para detalles sobre privacidad y datos, consulta la Política de Privacidad de Xicae.` },
      { q: `¿Necesito instalar algún programa?`, a: `No. Funciona de manera nativa en Chrome, Safari, Firefox y Edge gracias a tecnologías web modernas.` },
      { q: `¿Pierde calidad el archivo ${t}?`, a: `Nuestro motor utiliza algoritmos avanzados con control CRF para preservar la máxima nitidez visual con el menor peso.` }
    ],
    platformBenefits: (p, mb) => [
      `Garantiza un peso inferior a ${mb}MB para subir sin errores a ${p}`,
      `Calcula la tasa de bits exacta en 2 pasadas automáticamente`,
      `Contenedor H.264 MP4 universalmente compatible con móviles y ordenadores`,
      `Optimización rápida y fluida para tus videos`
    ],
    platformFaqs: (p, mb) => [
      { q: `¿Cuál es el límite de subida en ${p}?`, a: `En ${p}, el límite máximo recomendado para cuentas estándar es de ${mb}MB por archivo.` },
      { q: `¿Cómo ajusta el tamaño a ${mb}MB exactos?`, a: `El motor calcula la tasa de bits requerida: bitrate = (${mb}MB * 8) / duración - audioBitrate.` }
    ],
    tipsTitle: 'Consejos de Optimización',
    formatTips: () => ['Usa CRF 23 para un equilibrio perfecto entre peso y nitidez.', 'Reducir resolución de 4K a 1080p ahorra hasta 70% de espacio.', 'Activa optimización rápida para inicios de reproducción instantáneos.'],
    formatFaqs: (fmt) => [{ q: `¿Por qué elegir el formato ${fmt.toUpperCase()}?`, a: `El formato ${fmt.toUpperCase()} ofrece una compresión moderna y alta compatibilidad en todos los reproductores.` }],
    ui: { home: 'INICIO', convert: 'CONVERTIR', compress: 'COMPRIMIR', presets: 'AJUSTES', related: 'Conversiones Relacionadas', badgePrivate: 'ALTA EFICIENCIA', wasmAcellerated: 'HARDWARE ACELERADO' }
  },
  pt: {
    langName: 'Português',
    compressVideo: 'Comprimir vídeo',
    convertH1: (f, t) => `Converter ${f} para ${t} Online`,
    convertTitle: (f, t) => `Conversor de ${f} para ${t} Online (${f} ➔ ${t})`,
    convertDesc: (f, t) => `Converta arquivos ${f} para ${t} rapidamente. Processamento rápido e eficiente.`,
    compressH1: (name) => `Comprimir ${name} Online`,
    compressTitle: (name) => `Compressor de ${name} — Reduzir Tamanho de Arquivo`,
    compressDesc: (name, engine) => `Diminua o tamanho de arquivos ${name} em até 90% usando ${engine}. Processamento ultra-rápido.`,
    platformH1: (p, mb) => `Compressor de Vídeo para ${p} (Limite ${mb}MB)`,
    platformTitle: (p, mb) => `Comprimir Vídeo para ${p} até ${mb}MB Online`,
    platformDesc: (p, mb) => `Comprima vídeos para o limite de ${mb}MB do ${p} com alta fidelidade visual.`,
    zeroCloudUploads: 'Processamento de Alta Eficiência // MOTOR ESTÁNDAR',
    whyConvert: (f, t) => `Vantagens de converter ${f} para ${t}`,
    benefits: (f, t) => [
      `Processamento direto: Seus arquivos ${f} são convertidos com rapidez e precisão.`,
      `Otimização avançada: Processamento direto com algoritmos de alta eficiência.`,
      `Codificação ultra-rápida com WebCodecs acelerado por GPU.`,
      `Sem marcas de água: Conversões limpas com especificações padrão.`
    ],
    howToTitle: (f, t) => `Como converter ${f} para ${t} em 3 passos`,
    howToSteps: (f, t) => [
      { name: `Adicionar arquivo ${f}`, text: `Arraste o arquivo ${f} para a área de transferência do estúdio.` },
      { name: `Configurar qualidade`, text: `Defina o nível de compressão CRF ou escolha o tamanho em MB.` },
      { name: `Salvar ${t}`, text: `Clique em Iniciar Compressão e baixe o arquivo ${t} convertido.` }
    ],
    faqsTitle: 'Perguntas Frecuentes',
    faqs: (f, t) => [
      { q: `Como os arquivos ${f} para ${t} são processados?`, a: `O processamento é realizado utilizando tecnologia moderna de alta eficiência. Para detalhes sobre privacidade, consulte a Política de Privacidade da Xicae.` },
      { q: `Preciso baixar algum software?`, a: `Não. Funciona perfeitamente direto no Chrome, Edge, Safari e Firefox.` },
      { q: `O arquivo ${t} perde nitidez?`, a: `Nossos codecs preservam a fidelidade visual enquanto removem dados redundantes.` }
    ],
    platformBenefits: (p, mb) => [
      `Garante arquivo abaixo de ${mb}MB para envio sem falhas no ${p}`,
      `Ajuste de bitrate automático com precisão de 2 passadas`,
      `Compatibilidade universal com Android, iOS e computadores`,
      `Otimização rápida e fluida de mídia`
    ],
    platformFaqs: (p, mb) => [
      { q: `Qual o tamanho máximo aceito no ${p}?`, a: `O limite padrão do ${p} é de ${mb}MB para envio rápido de mídia.` },
      { q: `Como o vídeo atinge ${mb}MB exatos?`, a: `Calculamos o bitrate ótimo conforme a duração do vídeo.` }
    ],
    tipsTitle: 'Dicas de Compressão',
    formatTips: () => ['Escolha CRF 23 para ótima qualidade com peso reduzido.', 'Reduzir resolução corta até metade do tamanho original.', 'Utilize compressão sem perdas quando precisar de máxima fidelidade.'],
    formatFaqs: (fmt) => [{ q: `Quais as vantagens do formato ${fmt.toUpperCase()}?`, a: `O formato ${fmt.toUpperCase()} oferece equilíbrio perfeito entre eficiência e compatibilidade.` }],
    ui: { home: 'INÍCIO', convert: 'CONVERTER', compress: 'COMPRIMIR', presets: 'PRESETS', related: 'Conversões Relacionadas', badgePrivate: 'ALTA EFICIÊNCIA', wasmAcellerated: 'HARDWARE ACELERADO' }
  },
  de: {
    langName: 'Deutsch',
    compressVideo: 'Video komprimieren',
    convertH1: (f, t) => `${f} in ${t} umwandeln Online`,
    convertTitle: (f, t) => `${f} in ${t} Konverter Online (${f} ➔ ${t})`,
    convertDesc: (f, t) => `Konvertiere ${f} Dateien schnell nach ${t}. Schnelle und effiziente Verarbeitung.`,
    compressH1: (name) => `${name} komprimieren & verkleinern`,
    compressTitle: (name) => `${name} Kompressor — Dateigröße online reduzieren`,
    compressDesc: (name, engine) => `Reduziere die Dateigröße von ${name} um bis zu 90% mit ${engine}. Schnelle Verarbeitung mit hoher Bildtreue.`,
    platformH1: (p, mb) => `Video-Kompressor für ${p} (${mb}MB Limit)`,
    platformTitle: (p, mb) => `${p} Video Kompressor — Videos unter ${mb}MB verkleinern`,
    platformDesc: (p, mb) => `Passe Videos für ${p} präzise an das ${mb}MB Limit an mit bester Bildqualität.`,
    zeroCloudUploads: 'Hochleistung // HOHE EFFIZIENZ',
    whyConvert: (f, t) => `Warum ${f} zu ${t} konvertieren?`,
    benefits: (f, t) => [
      `Direkte Verarbeitung: Deine ${f} Dateien werden schnell und präzise verarbeitet.`,
      `Optimierte Engine: Leistungsstarke Pufferung durch moderne Technologien.`,
      `GPU-Hardwarebeschleunigung für rasante ${t} Encodierung via WebCodecs.`,
      `Ohne Wasserzeichen: Saubere Konvertierung nach Industriestandards.`
    ],
    howToTitle: (f, t) => `3-Schritte-Anleitung: ${f} zu ${t}`,
    howToSteps: (f, t) => [
      { name: `${f} Datei auswählen`, text: `Ziehe deine ${f} Datei per Drag & Drop in den Arbeitsbereich.` },
      { name: `Einstellungen wählen`, text: `Passe CRF-Qualität oder Zielgröße in MB nach Wunsch an.` },
      { name: `${t} speichern`, text: `Klicke auf Komprimierung starten und lade dein ${t} herunter.` }
    ],
    faqsTitle: 'Häufig gestellte Fragen',
    faqs: (f, t) => [
      { q: `Wie werden die Dateien von ${f} nach ${t} verarbeitet?`, a: `Die Berechnungen laufen mit moderner Technologie und hoher Effizienz ab. Einzelheiten zur Datenverarbeitung findest du in der Xicae-Datenschutzerklärung.` },
      { q: `Muss Software installiert werden?`, a: `Nein. Die Anwendung läuft direkt in modernen Browsern wie Chrome, Edge, Safari und Firefox.` },
      { q: `Bleibt die Bildqualität von ${t} erhalten?`, a: `Dank fortschrittlicher Codecs und variabler Bitraten bleibt die Schärfe bei optimaler Dateigröße erhalten.` }
    ],
    platformBenefits: (p, mb) => [
      `Garantiert unter ${mb}MB für fehlerfreien Upload auf ${p}`,
      `Präzise 2-Pass Bitratenberechnung`,
      `Universell abspielbares H.264 MP4 Format`,
      `Schnelle und unkomplizierte Optimierung`
    ],
    platformFaqs: (p, mb) => [
      { q: `Wie hoch ist das Upload-Limit bei ${p}?`, a: `Bei ${p} liegt die Grenze für Standard-Uploads bei ${mb}MB.` },
      { q: `Wie wird die Zielgröße exakt eingehalten?`, a: `Die Bitrate wird mathematisch exakt auf Basis der Videolänge ermittelt.` }
    ],
    tipsTitle: 'Optimierungstipps',
    formatTips: () => ['CRF 23 bietet die beste Balance zwischen Dateigröße und Schärfe.', 'Das Herunterskalieren von 4K auf 1080p spart bis zu 70% Speicher.', 'Entferne Metadaten für zusätzliche Platzeinsparung.'],
    formatFaqs: (fmt) => [{ q: `Welche Vorteile bietet das ${fmt.toUpperCase()} Format?`, a: `Das ${fmt.toUpperCase()} Format zeichnet sich durch hohe Kompressionsraten und breite Kompatibilität aus.` }],
    ui: { home: 'STARTSEITE', convert: 'KONVERTIEREN', compress: 'KOMPRIMIEREN', presets: 'VORLAGEN', related: 'Verwandte Konvertierungen', badgePrivate: 'HOHE EFFIZIENZ', wasmAcellerated: 'HARDWARE BESCHLEUNIGT' }
  },
  fr: {
    langName: 'Français',
    compressVideo: 'Compresser vidéo',
    convertH1: (f, t) => `Convertir ${f} en ${t} en Ligne`,
    convertTitle: (f, t) => `Convertisseur ${f} en ${t} en Ligne (${f} ➔ ${t})`,
    convertDesc: (f, t) => `Convertissez vos fichiers ${f} en ${t} rapidement. Traitement rapide et performant.`,
    compressH1: (name) => `Compresser ${name} en Ligne`,
    compressTitle: (name) => `Compresseur ${name} — Réduire la Taille de Fichier`,
    compressDesc: (name, engine) => `Réduisez la taille de vos fichiers ${name} jusqu'à 90% avec ${engine}. Traitement haute performance.`,
    platformH1: (p, mb) => `Compresseur Vidéo pour ${p} (Limite ${mb} Mo)`,
    platformTitle: (p, mb) => `Compresser Vidéo pour ${p} sous ${mb} Mo`,
    platformDesc: (p, mb) => `Optimisez vos vidéos pour ${p} afin de respecter la limite de ${mb} Mo sans perte de clarté.`,
    zeroCloudUploads: 'Haute Performance // MOTEUR STANDARD',
    whyConvert: (f, t) => `Pourquoi convertir ${f} en ${t} ?`,
    benefits: (f, t) => [
      `Traitement direct : Vos fichiers ${f} sont traités avec rapidité et précision.`,
      `Moteur optimisé : Traitement de pointe pour tous vos fichiers médias.`,
      `Accélération matérielle GPU pour encoder ${t} à grande vitesse.`,
      `Sans filigrane : Traitement propre conforme aux standards.`
    ],
    howToTitle: (f, t) => `Guide en 3 étapes pour convertir ${f} en ${t}`,
    howToSteps: (f, t) => [
      { name: `Sélectionner le fichier ${f}`, text: `Glissez-déposez votre fichier ${f} dans la zone dédiée.` },
      { name: `Définir les réglages`, text: `Choisissez la qualité CRF ou la taille cible en Mo.` },
      { name: `Télécharger ${t}`, text: `Lancez la compression et récupérez votre fichier ${t} instantanément.` }
    ],
    faqsTitle: 'Questions Fréquentes',
    faqs: (f, t) => [
      { q: `Comment les fichiers ${f} vers ${t} sont-ils traités ?`, a: `Tout s'exécute avec un moteur moderne haute performance. Pour en savoir plus, consultez la politique de confidentialité de Xicae.` },
      { q: `Faut-il installer un logiciel ?`, a: `Aucune installation requise. L'outil fonctionne nativement dans Chrome, Safari, Firefox et Edge.` },
      { q: `La qualité visuelle est-elle préservée ?`, a: `Nos encodeurs utilisent des profils précis pour éliminer les redondances sans dégrader l'image.` }
    ],
    platformBenefits: (p, mb) => [
      `Garantit une taille sous ${mb} Mo pour un partage fluide sur ${p}`,
      `Calcul automatisé du débit binaire en 2 passes`,
      `Format MP4 universel compatible mobile et ordinateur`,
      `Traitement fluide de vos fichiers média`
    ],
    platformFaqs: (p, mb) => [
      { q: `Quelle est la limite de taille sur ${p} ?`, a: `Sur ${p}, la limite standard d'envoi est fixée à ${mb} Mo.` },
      { q: `Comment la taille cible est-elle respectée ?`, a: `Le débit vidéo est calculé mathématiquement à partir de la durée exacte du fichier.` }
    ],
    tipsTitle: 'Conseils d\'Optimisation',
    formatTips: () => ['La valeur CRF 23 assure un compromis idéal entre qualité et volume.', 'Passer de 4K à 1080p réduit la taille de plus de 60%.', 'Supprimez les métadonnées pour gagner des kilo-octets supplémentaires.'],
    formatFaqs: (fmt) => [{ q: `Pourquoi adopter le format ${fmt.toUpperCase()} ?`, a: `Le format ${fmt.toUpperCase()} assure un excellent taux de compression et une lecture universelle.` }],
    ui: { home: 'ACCUEIL', convert: 'CONVERTIR', compress: 'COMPRESSER', presets: 'PRÉRÉGLAGES', related: 'Conversions Associées', badgePrivate: 'HAUTE PERFORMANCE', wasmAcellerated: 'ACCÉLÉRATION MATÉRIELLE' }
  },
  hi: {
    langName: 'हिन्दी',
    compressVideo: 'Video compress karein',
    convertH1: (f, t) => `${f} ko ${t} mein convert karein — Fast Online`,
    convertTitle: (f, t) => `${f} se ${t} Converter Online (${f} ➔ ${t})`,
    convertDesc: (f, t) => `${f} file ko ${t} mein badlein. Tez aur efficient processing.`,
    compressH1: (name) => `${name} file size compress karein`,
    compressTitle: (name) => `${name} Compressor — File size kam karein online`,
    compressDesc: (name, engine) => `${name} file ka size 90% tak kam karein ${engine} ke sath. Fast media processing.`,
    platformH1: (p, mb) => `${p} ke liye Video Compressor (${mb}MB Limit)`,
    platformTitle: (p, mb) => `${p} Video Compressor — ${mb}MB se kam size karein`,
    platformDesc: (p, mb) => `${p} par bhejne ke liye video ko ${mb}MB limit ke andar compress karein bina quality khoye.`,
    zeroCloudUploads: 'Direct Media Processing // HIGH EFFICIENCY',
    whyConvert: (f, t) => `${f} ko ${t} mein kyun badlein?`,
    benefits: (f, t) => [
      `Direct Media Processing: Aapki ${f} file tezi se process hoti hai.`,
      `High Efficiency: Modern engine ke sath accurate aur fast conversion.`,
      `GPU Hardware acceleration: WebCodecs se tezi se ${t} encoding hoti hai.`,
      `Bina watermark ke: Clean processing standard format ke sath.`
    ],
    howToTitle: (f, t) => `${f} se ${t} convert karne ke 3 aasan steps`,
    howToSteps: (f, t) => [
      { name: `${f} file chunein`, text: `Apni ${f} file ko dropzone mein drag karein ya device se select karein.` },
      { name: `Quality set karein`, text: `CRF quality slider ya MB target size adjust karein.` },
      { name: `${t} download karein`, text: `Start button dabayein aur converted ${t} file turant download karein.` }
    ],
    faqsTitle: 'Aksar Puche Jaane Waale Sawaal (FAQs)',
    faqs: (f, t) => [
      { q: `Kya ${f} ko ${t} mein badalna aasan aur tez hai?`, a: `Haan, bilkul. Sabhi processing modern engine ke sath tezi se hoti hai. Privacy aur data handling ke liye Xicae ki Privacy Policy dekhein.` },
      { q: `Kya koi app install karni hogi?`, a: `Nahi. Yeh seedhe Chrome, Safari, Firefox aur Edge browser mein smoothly chalta hai.` },
      { q: `Kya ${t} file ki quality kharab hogi?`, a: `Hamara engine smart CRF compression use karta hai jisse clarity bani rehti hai aur size kam hota hai.` }
    ],
    platformBenefits: (p, mb) => [
      `${p} par aasani se upload hone ke liye ${mb}MB se kam size ensure karta hai`,
      `Automatic 2-pass bitrate calculation`,
      `Sabhi mobile aur PC par chalne wala standard MP4 container`,
      `Aapke personal videos ke liye smooth optimization`
    ],
    platformFaqs: (p, mb) => [
      { q: `${p} par video upload ki limit kya hai?`, a: `${p} par standard media sharing limit ${mb}MB hoti hai.` },
      { q: `Video exactly ${mb}MB ka kaise banta hai?`, a: `Engine video ke duration ke hisab se exact bitrate calculate karta hai.` }
    ],
    tipsTitle: 'Compression Tips',
    formatTips: () => ['CRF 23 se best quality aur kam size milta hai.', '4K video ko 1080p mein karne se 70% space bachta hai.', 'Unwanted metadata strip karke extra size kam karein.'],
    formatFaqs: (fmt) => [{ q: `${fmt.toUpperCase()} format ke kya fayde hain?`, a: `${fmt.toUpperCase()} format sabhi devices par chalne wala aur high compression dene wala format hai.` }],
    ui: { home: 'HOME', convert: 'CONVERT', compress: 'COMPRESS', presets: 'PRESETS', related: 'Related Conversions', badgePrivate: 'HIGH EFFICIENCY', wasmAcellerated: 'HARDWARE ACCELERATED' }
  }
};
