/**
 * Programmatic i18n Translation & Schema Synthesizer
 * Plain, natural, technical phrasing across 10 global languages.
 */

export interface SupportedLanguage {
  code: string;
  name: string;
  isRtl?: boolean;
}

export const TARGET_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'pt', name: 'Português' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'ar', name: 'العربية', isRtl: true },
  { code: 'tr', name: 'Türkçe' },
  { code: 'ja', name: '日本語' }
];

interface LangTemplate {
  compressTitle: string;
  convertTitle: string;
  platformTitle: string;
  descCompress: string;
  descConvert: string;
  descPlatform: string;
  stepSelect: { name: string; text: string };
  stepProcess: { name: string; text: string };
  stepDownload: { name: string; text: string };
  faqQualityQ: string;
  faqQualityA: string;
  faqPrivacyQ: string;
  faqPrivacyA: string;
  faqFormatQ: string;
  faqFormatA: string;
}

const TEMPLATES: Record<string, LangTemplate> = {
  en: {
    compressTitle: 'Compress {format} to {size} Online • Fast Media Tool',
    convertTitle: 'Convert {from} to {to} Online • Fast Media Converter',
    platformTitle: '{platform} {task} • Online Compressor',
    descCompress: 'Compress {format} to {size} online with high visual fidelity and exact file size control. Fast, reliable media processing.',
    descConvert: 'Convert {from} files to {to} format online with precision and standard codec compatibility.',
    descPlatform: 'Optimize and compress media for {platform} {task}. Fits upload size limits while preserving maximum visual clarity.',
    stepSelect: { name: 'Select File', text: 'Drag and drop your file into the dropzone or browse your device.' },
    stepProcess: { name: 'Compression', text: 'Adjust the quality slider to match your target file size in real time.' },
    stepDownload: { name: 'Save File', text: 'Download your optimized file directly to your device.' },
    faqQualityQ: 'Does reducing to {size} degrade visible quality?',
    faqQualityA: 'Our engine uses rate-distortion optimization to remove invisible high-frequency noise and redundant metadata before reducing visual bitrate.',
    faqPrivacyQ: 'How are my files processed?',
    faqPrivacyA: 'Files are processed using standard media encoders for fast turnaround. For data handling details, see the Xicae Privacy Policy at xicae.com/privacy.',
    faqFormatQ: 'Is this {format} file compatible with all players?',
    faqFormatA: 'Yes. The output adheres to standard container specifications (H.264/AAC for MP4, sRGB for JPEG/WebP, and PDF 1.7 standards).'
  },
  es: {
    compressTitle: 'Comprimir {format} a {size} Online • Compresor Rápido',
    convertTitle: 'Convertir {from} a {to} Online • Conversor Rápido',
    platformTitle: '{task} para {platform} • Compresor Online',
    descCompress: 'Comprime archivos {format} a {size} online con alta fidelidad y control exacto de tamaño. Procesamiento rápido y confiable.',
    descConvert: 'Convierte archivos {from} a {to} online con precisión y compatibilidad de estándares universales.',
    descPlatform: 'Optimiza archivos multimedia para {platform} {task}. Cumple con los límites de tamaño con la máxima calidad visual.',
    stepSelect: { name: 'Seleccionar archivo', text: 'Arrastra y suelta tu archivo en el área de trabajo o elígelo de tu equipo.' },
    stepProcess: { name: 'Compresión', text: 'Ajusta el control de calidad para alcanzar el tamaño deseado en tiempo real.' },
    stepDownload: { name: 'Descargar archivo', text: 'Guarda el archivo optimizado directamente en tu equipo.' },
    faqQualityQ: '¿Se pierde calidad al reducir a {size}?',
    faqQualityA: 'El motor optimiza la tasa de bits y retira metadatos innecesarios antes de alterar la resolución o detalles perceptibles.',
    faqPrivacyQ: '¿Cómo se procesan los archivos?',
    faqPrivacyA: 'Los archivos se procesan mediante codificadores estándar para una rápida conversión. Para más información, consulta la Política de Privacidad de Xicae en xicae.com/privacy.',
    faqFormatQ: '¿Es compatible el archivo {format} resultante?',
    faqFormatA: 'Sí, la codificación genera archivos con especificaciones estándar compatibles con todos los reproductores y sistemas operativos.'
  },
  de: {
    compressTitle: '{format} auf {size} komprimieren • Schneller Online-Komprimierer',
    convertTitle: '{from} in {to} umwandeln • Schneller Online-Konverter',
    platformTitle: '{platform} {task} • Schneller Online-Komprimierer',
    descCompress: 'Komprimiere {format}-Dateien auf {size} online mit hoher Bildtreue und präziser Größensteuerung. Schnelle, zuverlässige Verarbeitung.',
    descConvert: 'Konvertiere {from} nach {to} online mit hoher Präzision und Standardkompatibilität.',
    descPlatform: 'Optimiere Medien für {platform} {task}. Hält Upload-Grenzen bei bester Bild- und Tonqualität ein.',
    stepSelect: { name: 'Datei auswählen', text: 'Ziehe deine Datei per Drag & Drop in den Bereich deines Browsers.' },
    stepProcess: { name: 'Kompression', text: 'Passe den Qualitätsregler an, um die gewünschte Dateigröße sofort zu erreichen.' },
    stepDownload: { name: 'Datei speichern', text: 'Lade die optimierte Datei direkt auf dein Gerät herunter.' },
    faqQualityQ: 'Verliert die Datei beim Verkleinern auf {size} an Qualität?',
    faqQualityA: 'Der Algorithmus entfernt redundante Metadaten und optimiert die Bitrate, sodass das menschliche Auge kaum einen Unterschied bemerkt.',
    faqPrivacyQ: 'Wie werden die Dateien verarbeitet?',
    faqPrivacyA: 'Dateien werden mit modernen Encodern verarbeitet. Einzelheiten zur Datenverarbeitung findest du in der Xicae-Datenschutzerklärung unter xicae.com/privacy.',
    faqFormatQ: 'Ist die erzeugte {format}-Datei universell kompatibel?',
    faqFormatA: 'Ja, die Ausgabe entspricht gängigen Industriestandards und lässt sich auf allen Geräten und Programmen problemlos öffnen.'
  },
  fr: {
    compressTitle: 'Compresser {format} à {size} en Ligne • Outil Rapide',
    convertTitle: 'Convertir {from} en {to} en Ligne • Convertisseur Rapide',
    platformTitle: '{platform} {task} • Compresseur Rapide',
    descCompress: 'Compressez vos fichiers {format} à {size} en ligne avec une haute fidélité visuelle et un contrôle précis de la taille.',
    descConvert: 'Convertissez {from} en {to} en ligne avec précision et respect des normes universelles.',
    descPlatform: 'Optimisez vos vidéos et images pour {platform} {task}. Respecte scrupuleusement les quotas de téléversement.',
    stepSelect: { name: 'Choisir le fichier', text: 'Déposez votre fichier dans la zone prévue dans votre navigateur.' },
    stepProcess: { name: 'Compression', text: 'Ajustez le niveau de qualité pour atteindre le poids de fichier souhaité.' },
    stepDownload: { name: 'Enregistrer', text: 'Téléchargez immédiatement votre fichier optimisé sur votre appareil.' },
    faqQualityQ: 'La qualité est-elle préservée à {size} ?',
    faqQualityA: 'L’algorithme optimise les débits binaires et élimine les données superflues tout en conservant la netteté visuelle.',
    faqPrivacyQ: 'Comment les fichiers sont-ils traités ?',
    faqPrivacyA: 'Les fichiers sont traités à l’aide d’encodeurs performants. Pour en savoir plus, consultez la politique de confidentialité de Xicae sur xicae.com/privacy.',
    faqFormatQ: 'Le fichier {format} est-il universel ?',
    faqFormatA: 'Oui. Le format produit respecte les normes officielles pour garantir une lecture fluide sur tous les appareils.'
  },
  pt: {
    compressTitle: 'Comprimir {format} para {size} Online • Ferramenta Rápida',
    convertTitle: 'Converter {from} para {to} Online • Conversor Rápido',
    platformTitle: '{platform} {task} • Compressor Rápido',
    descCompress: 'Comprima arquivos {format} para {size} online com alta fidelidade visual e controle preciso de tamanho.',
    descConvert: 'Converta arquivos {from} em {to} online com precisão e compatibilidade universal.',
    descPlatform: 'Otimize mídias para {platform} {task}. Atenda aos limites de tamanho com máxima fidelidade visual.',
    stepSelect: { name: 'Selecionar arquivo', text: 'Arraste e solte o arquivo na área do navegador ou selecione no aparelho.' },
    stepProcess: { name: 'Compressão', text: 'Ajuste o controle deslizante para atingir o tamanho desejado em tempo real.' },
    stepDownload: { name: 'Baixar arquivo', text: 'Salve o arquivo otimizado diretamente no seu aparelho.' },
    faqQualityQ: 'Há perda perceptível de qualidade em {size}?',
    faqQualityA: 'Nosso motor otimiza a taxa de bits e elimina metadados redundantes sem comprometer a nitidez visual.',
    faqPrivacyQ: 'Como os arquivos são processados?',
    faqPrivacyA: 'Os arquivos são processados usando codificadores modernos. Para mais detalhes, consulte a Política de Privacidade da Xicae em xicae.com/privacy.',
    faqFormatQ: 'O formato {format} gerado funciona em qualquer lugar?',
    faqFormatA: 'Sim, a saída segue rigorosamente os padrões de compatibilidade para todos os players e sistemas.'
  },
  hi: {
    compressTitle: '{format} को {size} में कंप्रेस करें • ऑनलाइन मीडिया टूल',
    convertTitle: '{from} को {to} में बदलें • ऑनलाइन मीडिया कनवर्टर',
    platformTitle: '{platform} {task} • ऑनलाइन फाइल कंप्रेसर',
    descCompress: '{format} फाइल को {size} में ऑनलाइन कंप्रेस करें। हाई क्वालिटी और सटीक साइज कंट्रोल के साथ तेज और आसान।',
    descConvert: '{from} को {to} में ऑनलाइन बदलें। हाई क्वालिटी और सटीक कन्वर्शन।',
    descPlatform: '{platform} {task} के लिए वीडियो और फोटो कंप्रेस करें। अपलोड लिमिट के अनुकूल और बेहतरीन क्वालिटी।',
    stepSelect: { name: 'फाइल चुनें', text: 'अपनी फाइल को ड्रॉपज़ोन में खींचें या अपने डिवाइस से चुनें।' },
    stepProcess: { name: 'कम्प्रेशन', text: 'अपने मनपसंद साइज के अनुसार क्वालिटी स्लाइडर को एडजस्ट करें।' },
    stepDownload: { name: 'डाउनलोड करें', text: 'कंप्रेस की गई फाइल को तुरंत अपने फोन या कंप्यूटर में सेव करें।' },
    faqQualityQ: 'क्या {size} तक घटाने से क्वालिटी खराब होगी?',
    faqQualityA: 'हमारा टूल गैर-ज़रूरी मेटाडेटा और नॉइज़ हटाता है जिससे बिना दिखाई देने वाले नुकसान के फाइल साइज कम हो जाता है।',
    faqPrivacyQ: 'फाइलों का प्रोसेस कैसे होता है?',
    faqPrivacyA: 'फाइलें आधुनिक एनकोडर की मदद से प्रोसेस होती हैं। डेटा हैंडलिंग की पूरी जानकारी के लिए xicae.com/privacy पर Privacy Policy देखें।',
    faqFormatQ: 'क्या बना हुआ {format} हर जगह चलेगा?',
    faqFormatA: 'हाँ, यह सभी स्टैंडर्ड मीडिया प्लेयर्स और पोर्टल्स पर सपोर्टेड है।'
  },
  id: {
    compressTitle: 'Kompres {format} ke {size} Online • Alat Cepat',
    convertTitle: 'Konversi {from} ke {to} Online • Konverter Cepat',
    platformTitle: '{platform} {task} • Kompresor Online Cepat',
    descCompress: 'Kompres file {format} hingga {size} secara online dengan kualitas tinggi dan kontrol ukuran presisi.',
    descConvert: 'Ubah format {from} ke {to} secara online dengan akurasi tinggi dan kompatibilitas standar.',
    descPlatform: 'Optimalkan media untuk {platform} {task}. Sesuai dengan batas ukuran upload tanpa mengurangi ketajaman.',
    stepSelect: { name: 'Pilih File', text: 'Tarik dan lepas file ke area dropzone atau pilih dari perangkat.' },
    stepProcess: { name: 'Kompresi', text: 'Geser pengatur kualitas untuk menyesuaikan ukuran target secara instan.' },
    stepDownload: { name: 'Simpan File', text: 'Unduh file yang sudah dioptimalkan langsung ke penyimpanan Anda.' },
    faqQualityQ: 'Apakah ukuran {size} mengurangi kualitas?',
    faqQualityA: 'Sistem kami mengoptimalkan bitrate cerdas dan menghapus metadata berlebih sehingga kualitas tetap tajam.',
    faqPrivacyQ: 'Bagaimana file diproses?',
    faqPrivacyA: 'File diproses menggunakan encoder standar modern. Untuk informasi privasi lengkap, lihat Kebijakan Privasi Xicae di xicae.com/privacy.',
    faqFormatQ: 'Apakah file {format} ini kompatibel di semua pemutar?',
    faqFormatA: 'Ya, hasil konversi mematuhi standar internasional dan dapat diputar di semua platform.'
  },
  tr: {
    compressTitle: '{format} Dosyasını {size} Boyutuna Küçült • Online Araç',
    convertTitle: '{from} Formatını {to} Formatına Dönüştür • Online Dönüştürücü',
    platformTitle: '{platform} {task} • Hızlı Online Dosya Sıkıştırma',
    descCompress: '{format} dosyasını {size} boyutuna online olarak yüksek netlik ve hassas boyut kontrolüyle küçültün.',
    descConvert: '{from} dosyasını online olarak {to} formatına yüksek uyumlulukla dönüştürün.',
    descPlatform: '{platform} {task} için dosyalarınızı optimize edin. Yükleme sınırlarına tam uyumlu ve net.',
    stepSelect: { name: 'Dosya Seçin', text: 'Dosyanızı ilgili alana sürükleyip bırakın veya cihazınızdan seçin.' },
    stepProcess: { name: 'Sıkıştırma', text: 'Hedef boyuta ulaşmak için kalite kaydırıcısını ayarlayın.' },
    stepDownload: { name: 'Kaydedin', text: 'İşlenmiş dosyanızı anında cihazınıza indirin.' },
    faqQualityQ: '{size} boyutuna küçültme kaliteyi bozar mı?',
    faqQualityA: 'Akıllı algoritmamız gereksiz meta verileri ve görünmeyen detayları temizleyerek netliği korur.',
    faqPrivacyQ: 'Dosyalar nasıl işleniyor?',
    faqPrivacyA: 'Dosyalar modern kodlayıcılarla hızlıca işlenir. Veri politikası hakkında detaylar için xicae.com/privacy adresindeki Gizlilik Politikası sayfasına göz atın.',
    faqFormatQ: 'Üretilen {format} dosyası her yerde çalışır mı?',
    faqFormatA: 'Evet, standart video ve resim formatlarına uygun olarak tüm cihazlarla uyumludur.'
  },
  ar: {
    compressTitle: 'ضغط {format} إلى {size} أونلاين • أداة وسائط سريعة',
    convertTitle: 'تحويل {from} إلى {to} أونلاين • محول وسائط',
    platformTitle: '{platform} {task} • ضاغط وسائط مباشر',
    descCompress: 'اضغط ملف {format} إلى {size} أونلاين بدقة بصرية عالية وتحكم كامل في الحجم. معالجة وسائط سريعة وموثوقة.',
    descConvert: 'حول ملفات {from} إلى صيغة {to} أونلاين بدقة قياسية وتوافق تام مع المشغلات.',
    descPlatform: 'قم بتحسين وتصغير ملفاتك لتناسب {platform} {task} مع الحفاظ على أعلى درجات الوضوح.',
    stepSelect: { name: 'اختر الملف', text: 'اسحب ملفك وأفلته في المربع المخصص داخل المتصفح.' },
    stepProcess: { name: 'الضغط', text: 'اضبط مؤشر الجودة للوصول إلى الحجم المطلوب في الوقت الفعلي.' },
    stepDownload: { name: 'حفظ الملف', text: 'احفظ ملفك المحسّن مباشرة على جهازك بسرعة وسهولة.' },
    faqQualityQ: 'هل يؤثر الضغط إلى {size} على وضوح الصورة أو الفيديو؟',
    faqQualityA: 'يقوم المحرك بإزالة البيانات الزائدة وتحسين معدل البت بذكاء دون المساس بالوضوح الحقيقي.',
    faqPrivacyQ: 'كيف تتم معالجة الملفات؟',
    faqPrivacyA: 'تتم معالجة الملفات باستخدام برمجيات ترميز قياسية وحديثة. لمزيد من التفاصيل، راجع سياسة الخصوصية على xicae.com/privacy.',
    faqFormatQ: 'هل يعمل ملف {format} الناتج على جميع الأجهزة؟',
    faqFormatA: 'نعم، يتوافق الملف تماماً مع المعايير القياسية العالمية لكافة المشغلات وأنظمة التشغيل.'
  },
  ja: {
    compressTitle: '{format}を{size}に圧縮 • 高速オンラインツール',
    convertTitle: '{from}を{to}に変換 • 高速メディアコンバーター',
    platformTitle: '{platform}用 {task} • 即座に軽量化',
    descCompress: '{format}ファイルを{size}にオンラインで圧縮。高い画質を維持しながら目標サイズへ正確に最適化します。',
    descConvert: '{from}を{to}へオンラインで高精度に変換。標準規格に準拠した互換性の高いファイルを出力します。',
    descPlatform: '{platform}の{task}に合わせて容量を最適化。厳格なアップロード制限を満たします。',
    stepSelect: { name: 'ファイルを選択', text: 'ファイルをドロップエリアにドラッグ＆ドロップします。' },
    stepProcess: { name: '圧縮処理', text: '品質スライダーを動かして目標の容量に調整します。' },
    stepDownload: { name: '保存', text: '最適化されたファイルを即座にお使いの端末に保存します。' },
    faqQualityQ: '{size}まで圧縮すると画質は劣化しますか？',
    faqQualityA: '独自のビットレート最適化とメタデータ削除により、人の目では劣化を感じさせない高品質な出力を維持します。',
    faqPrivacyQ: 'ファイルはどのように処理されますか？',
    faqPrivacyA: 'ファイルは標準的なメディアエンコーダーを使用して高速に処理されます。詳細な取り扱いについてはxicae.com/privacyのプライバシーポリシーをご覧ください。',
    faqFormatQ: '出力された{format}は他の機器で再生できますか？',
    faqFormatA: 'はい。世界標準のコンテナ規格に準拠しているため、あらゆるプレイヤーで正常に再生可能です。'
  }
};

export function getLocalizedTemplate(lang: string): LangTemplate {
  return TEMPLATES[lang] || TEMPLATES['en'];
}
