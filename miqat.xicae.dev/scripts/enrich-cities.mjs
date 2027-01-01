import fs from 'fs';
import { getQiblaDirection } from '../src/utils/islamic-engine.js';

// Existing 44 cities translations for ru, de, ms
const existingTranslations = {
  "abu-dhabi": {
    names: { ru: "Абу-Даби", de: "Abu Dhabi", ms: "Abu Dhabi" },
    countries: { ru: "Объединенные Арабские Эмираты", de: "Vereinigte Arabische Emirate", ms: "Emiriah Arab Bersatu" }
  },
  "amman": {
    names: { ru: "Амман", de: "Amman", ms: "Amman" },
    countries: { ru: "Иордания", de: "Jordanien", ms: "Jordan" }
  },
  "baghdad": {
    names: { ru: "Багдад", de: "Bagdad", ms: "Baghdad" },
    countries: { ru: "Ирак", de: "Irak", ms: "Iraq" }
  },
  "berlin": {
    names: { ru: "Берлин", de: "Berlin", ms: "Berlin" },
    countries: { ru: "Германия", de: "Deutschland", ms: "Jerman" }
  },
  "birmingham": {
    names: { ru: "Бирмингем", de: "Birmingham", ms: "Birmingham" },
    countries: { ru: "Великобритания", de: "Vereinigtes Königreich", ms: "United Kingdom" }
  },
  "bradford": {
    names: { ru: "Брэдфорд", de: "Bradford", ms: "Bradford" },
    countries: { ru: "Великобритания", de: "Vereinigtes Königreich", ms: "United Kingdom" }
  },
  "cairo": {
    names: { ru: "Каир", de: "Kairo", ms: "Kaherah" },
    countries: { ru: "Египет", de: "Ägypten", ms: "Mesir" }
  },
  "casablanca": {
    names: { ru: "Касабланка", de: "Casablanca", ms: "Casablanca" },
    countries: { ru: "Марокко", de: "Marokko", ms: "Maghribi" }
  },
  "chicago": {
    names: { ru: "Чикаго", de: "Chicago", ms: "Chicago" },
    countries: { ru: "США", de: "Vereinigte Staaten", ms: "Amerika Syarikat" }
  },
  "chittagong": {
    names: { ru: "Читтагонг", de: "Chittagong", ms: "Chittagong" },
    countries: { ru: "Бангладеш", de: "Bangladesch", ms: "Bangladesh" }
  },
  "dakar": {
    names: { ru: "Дакар", de: "Dakar", ms: "Dakar" },
    countries: { ru: "Сенегал", de: "Senegal", ms: "Senegal" }
  },
  "delhi": {
    names: { ru: "Дели", de: "Delhi", ms: "Delhi" },
    countries: { ru: "Индия", de: "Indien", ms: "India" }
  },
  "dhaka": {
    names: { ru: "Дакка", de: "Dhaka", ms: "Dhaka" },
    countries: { ru: "Бангладеш", de: "Bangladesch", ms: "Bangladesh" }
  },
  "doha": {
    names: { ru: "Доха", de: "Doha", ms: "Doha" },
    countries: { ru: "Катар", de: "Katar", ms: "Qatar" }
  },
  "dubai": {
    names: { ru: "Дубай", de: "Dubai", ms: "Dubai" },
    countries: { ru: "Объединенные Арабские Эмираты", de: "Vereinigte Arabische Emirate", ms: "Emiriah Arab Bersatu" }
  },
  "hyderabad": {
    names: { ru: "Хайдарабад", de: "Hyderabad", ms: "Hyderabad" },
    countries: { ru: "Индия", de: "Indien", ms: "India" }
  },
  "islamabad": {
    names: { ru: "Исламабад", de: "Islamabad", ms: "Islamabad" },
    countries: { ru: "Пакистан", de: "Pakistan", ms: "Pakistan" }
  },
  "istanbul": {
    names: { ru: "Стамбул", de: "Istanbul", ms: "Istanbul" },
    countries: { ru: "Турция", de: "Türkei", ms: "Turki" }
  },
  "jakarta": {
    names: { ru: "Джакарта", de: "Jakarta", ms: "Jakarta" },
    countries: { ru: "Индонезия", de: "Indonesien", ms: "Indonesia" }
  },
  "jeddah": {
    names: { ru: "Джидда", de: "Dschidda", ms: "Jeddah" },
    countries: { ru: "Саудовская Аравия", de: "Saudi-Arabien", ms: "Arab Saudi" }
  },
  "kabul": {
    names: { ru: "Кабул", de: "Kabul", ms: "Kabul" },
    countries: { ru: "Афганистан", de: "Afghanistan", ms: "Afghanistan" }
  },
  "kanpur": {
    names: { ru: "Канпур", de: "Kanpur", ms: "Kanpur" },
    countries: { ru: "Индия", de: "Indien", ms: "India" }
  },
  "karachi": {
    names: { ru: "Карачи", de: "Karatschi", ms: "Karachi" },
    countries: { ru: "Пакистан", de: "Pakistan", ms: "Pakistan" }
  },
  "kolkata": {
    names: { ru: "Колката", de: "Kalkutta", ms: "Kolkata" },
    countries: { ru: "Индия", de: "Indien", ms: "India" }
  },
  "kuala-lumpur": {
    names: { ru: "Куала-Лумпур", de: "Kuala Lumpur", ms: "Kuala Lumpur" },
    countries: { ru: "Малайзия", de: "Malaysia", ms: "Malaysia" }
  },
  "kuwait-city": {
    names: { ru: "Эль-Кувейт", de: "Kuwait-Stadt", ms: "Bandar Kuwait" },
    countries: { ru: "Кувейт", de: "Kuwait", ms: "Kuwait" }
  },
  "lagos": {
    names: { ru: "Лагос", de: "Lagos", ms: "Lagos" },
    countries: { ru: "Нигерия", de: "Nigeria", ms: "Nigeria" }
  },
  "lahore": {
    names: { ru: "Лахор", de: "Lahore", ms: "Lahore" },
    countries: { ru: "Пакистан", de: "Pakistan", ms: "Pakistan" }
  },
  "london": {
    names: { ru: "Лондон", de: "London", ms: "London" },
    countries: { ru: "Великобритания", de: "Vereinigtes Königreich", ms: "United Kingdom" }
  },
  "lucknow": {
    names: { ru: "Лакхнау", de: "Lucknow", ms: "Lucknow" },
    countries: { ru: "Индия", de: "Indien", ms: "India" }
  },
  "manchester": {
    names: { ru: "Манчестер", de: "Manchester", ms: "Manchester" },
    countries: { ru: "Великобритания", de: "Vereinigtes Königreich", ms: "United Kingdom" }
  },
  "mecca": {
    names: { ru: "Мекка", de: "Mekka", ms: "Makkah" },
    countries: { ru: "Саудовская Аравия", de: "Saudi-Arabien", ms: "Arab Saudi" }
  },
  "medina": {
    names: { ru: "Медина", de: "Medina", ms: "Madinah" },
    countries: { ru: "Саудовская Аравия", de: "Saudi-Arabien", ms: "Arab Saudi" }
  },
  "mumbai": {
    names: { ru: "Мумбаи", de: "Mumbai", ms: "Mumbai" },
    countries: { ru: "Индия", de: "Indien", ms: "India" }
  },
  "muscat": {
    names: { ru: "Маскат", de: "Maskat", ms: "Muscat" },
    countries: { ru: "Оман", de: "Oman", ms: "Oman" }
  },
  "nairobi": {
    names: { ru: "Найроби", de: "Nairobi", ms: "Nairobi" },
    countries: { ru: "Кения", de: "Kenia", ms: "Kenya" }
  },
  "new-york": {
    names: { ru: "Нью-Йорк", de: "New York", ms: "New York" },
    countries: { ru: "США", de: "Vereinigte Staaten", ms: "Amerika Syarikat" }
  },
  "paris": {
    names: { ru: "Париж", de: "Paris", ms: "Paris" },
    countries: { ru: "Франция", de: "Frankreich", ms: "Perancis" }
  },
  "riyadh": {
    names: { ru: "Эр-Рияд", de: "Riad", ms: "Riyadh" },
    countries: { ru: "Саудовская Аравия", de: "Saudi-Arabien", ms: "Arab Saudi" }
  },
  "singapore": {
    names: { ru: "Сингапур", de: "Singapur", ms: "Singapura" },
    countries: { ru: "Сингапур", de: "Singapur", ms: "Singapura" }
  },
  "srinagar": {
    names: { ru: "Сринагар", de: "Srinagar", ms: "Srinagar" },
    countries: { ru: "Индия", de: "Indien", ms: "India" }
  },
  "sydney": {
    names: { ru: "Сидней", de: "Sydney", ms: "Sydney" },
    countries: { ru: "Австралия", de: "Australien", ms: "Australia" }
  },
  "tehran": {
    names: { ru: "Тегеран", de: "Teheran", ms: "Tehran" },
    countries: { ru: "Иран", de: "Iran", ms: "Iran" }
  },
  "toronto": {
    names: { ru: "Торонто", de: "Toronto", ms: "Toronto" },
    countries: { ru: "Канада", de: "Kanada", ms: "Kanada" }
  }
};

// 26 New Strategic Cities across Russia, Germany, SE Asia, and Europe/MENA
const newCities = [
  // --- Russia & CIS ---
  {
    slug: "moscow",
    name: "Moscow",
    country: "Russia",
    lat: 55.7558,
    lon: 37.6173,
    tzOffset: 3,
    tzName: "Europe/Moscow",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Moscow is home to over 2.5 million Muslims and the historic Moscow Cathedral Mosque. Prayer times in Moscow follow the Muslim World League calculation standard.",
    names: {
      en: "Moscow", id: "Moskow", ar: "موسكو", ur: "ماسکو", tr: "Moskova", bn: "মস্কো", fr: "Moscou", ru: "Москва", de: "Moskau", ms: "Moscow"
    },
    countries: {
      en: "Russia", id: "Rusia", ar: "روسيا", ur: "روس", tr: "Rusya", bn: "রাশিয়া", fr: "Russie", ru: "Россия", de: "Russland", ms: "Rusia"
    }
  },
  {
    slug: "kazan",
    name: "Kazan",
    country: "Russia",
    lat: 55.7887,
    lon: 49.1221,
    tzOffset: 3,
    tzName: "Europe/Moscow",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Kazan is the historic capital of Tatarstan and the heart of Islam in Russia, home to the magnificent Kul Sharif Mosque. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Kazan", id: "Kazan", ar: "قازان", ur: "قازان", tr: "Kazan", bn: "কাজান", fr: "Kazan", ru: "Казань", de: "Kasan", ms: "Kazan"
    },
    countries: {
      en: "Russia", id: "Rusia", ar: "روسيا", ur: "روس", tr: "Rusya", bn: "রাশিয়া", fr: "Russie", ru: "Россия", de: "Russland", ms: "Rusia"
    }
  },
  {
    slug: "saint-petersburg",
    name: "Saint Petersburg",
    country: "Russia",
    lat: 59.9343,
    lon: 30.3351,
    tzOffset: 3,
    tzName: "Europe/Moscow",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Saint Petersburg is home to a vibrant Muslim community and the famous Saint Petersburg Blue Mosque. Prayer times follow high-latitude Muslim World League calculations.",
    names: {
      en: "Saint Petersburg", id: "Saint Petersburg", ar: "سان بطرسبرج", ur: "سینٹ پیٹرز برگ", tr: "Sankt Petersburg", bn: "সেন্ট পিটার্সবার্গ", fr: "Saint-Pétersbourg", ru: "Санкт-Петербург", de: "Sankt Petersburg", ms: "Saint Petersburg"
    },
    countries: {
      en: "Russia", id: "Rusia", ar: "روسيا", ur: "روس", tr: "Rusya", bn: "রাশিয়া", fr: "Russie", ru: "Россия", de: "Russland", ms: "Rusia"
    }
  },
  {
    slug: "tashkent",
    name: "Tashkent",
    country: "Uzbekistan",
    lat: 41.2995,
    lon: 69.2401,
    tzOffset: 5,
    tzName: "Asia/Tashkent",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Tashkent is the capital of Uzbekistan, renowned for Islamic scholarship and housing the ancient Uthman Quran at Hast-Imam. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Tashkent", id: "Tashkent", ar: "طشقند", ur: "تاشقند", tr: "Taşkent", bn: "তাসখন্দ", fr: "Tachkent", ru: "Ташкент", de: "Taschkent", ms: "Tashkent"
    },
    countries: {
      en: "Uzbekistan", id: "Uzbekistan", ar: "أوزبكستان", ur: "ازبکستان", tr: "Özbekistan", bn: "উজবেকিস্তান", fr: "Ouzbékistan", ru: "Узбекистан", de: "Usbekistan", ms: "Uzbekistan"
    }
  },
  {
    slug: "samarkand",
    name: "Samarkand",
    country: "Uzbekistan",
    lat: 39.6542,
    lon: 66.9597,
    tzOffset: 5,
    tzName: "Asia/Samarkand",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Samarkand is an iconic Silk Road city and UNESCO world heritage jewel, home to the Registan and the resting place of Imam Bukhari. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Samarkand", id: "Samarkand", ar: "سمرقند", ur: "سمرقند", tr: "Semerkand", bn: "সমরকন্দ", fr: "Samarcande", ru: "Самарканд", de: "Samarkand", ms: "Samarkand"
    },
    countries: {
      en: "Uzbekistan", id: "Uzbekistan", ar: "أوزبكستان", ur: "ازبکستان", tr: "Özbekistan", bn: "উজবেকিস্তান", fr: "Ouzbékistan", ru: "Узбекистан", de: "Usbekistan", ms: "Uzbekistan"
    }
  },
  {
    slug: "almaty",
    name: "Almaty",
    country: "Kazakhstan",
    lat: 43.2220,
    lon: 76.8512,
    tzOffset: 5,
    tzName: "Asia/Almaty",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Almaty is Kazakhstan's largest metropolis, nestled beneath the Tian Shan mountains and home to the Central Mosque of Almaty. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Almaty", id: "Almaty", ar: "ألماتي", ur: "الماتی", tr: "Almatı", bn: "আলমাতি", fr: "Almaty", ru: "Алматы", de: "Almaty", ms: "Almaty"
    },
    countries: {
      en: "Kazakhstan", id: "Kazakhstan", ar: "كازاخستان", ur: "قازقستان", tr: "Kazakistan", bn: "কাজাখস্তান", fr: "Kazakhstan", ru: "Казахстан", de: "Kasachstan", ms: "Kazakhstan"
    }
  },
  {
    slug: "baku",
    name: "Baku",
    country: "Azerbaijan",
    lat: 40.4093,
    lon: 49.8671,
    tzOffset: 4,
    tzName: "Asia/Baku",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Baku is the historic capital of Azerbaijan on the Caspian Sea, home to the Bibi-Heybat Mosque and Heydar Mosque. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Baku", id: "Baku", ar: "باكو", ur: "باکو", tr: "Bakü", bn: "বাকু", fr: "Bakou", ru: "Баку", de: "Baku", ms: "Baku"
    },
    countries: {
      en: "Azerbaijan", id: "Azerbaijan", ar: "أذربيجان", ur: "آذربائیجان", tr: "Azerbaycan", bn: "আজারবাইজান", fr: "Azerbaïdjan", ru: "Азербайджан", de: "Aserbaidschan", ms: "Azerbaijan"
    }
  },
  {
    slug: "grozny",
    name: "Grozny",
    country: "Russia",
    lat: 43.3169,
    lon: 45.6985,
    tzOffset: 3,
    tzName: "Europe/Moscow",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Grozny is home to the Akhmad Kadyrov Mosque ('Heart of Chechnya'), one of the largest mosques in Europe. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Grozny", id: "Grozny", ar: "غروزني", ur: "گروزنی", tr: "Grozni", bn: "গ্রোজনি", fr: "Grozny", ru: "Грозный", de: "Grosny", ms: "Grozny"
    },
    countries: {
      en: "Russia", id: "Rusia", ar: "روسيا", ur: "روس", tr: "Rusya", bn: "রাশিয়া", fr: "Russie", ru: "Россия", de: "Russland", ms: "Rusia"
    }
  },

  // --- Germany & DACH (High AdSense RPM) ---
  {
    slug: "cologne",
    name: "Cologne",
    country: "Germany",
    lat: 50.9375,
    lon: 6.9603,
    tzOffset: 1,
    tzName: "Europe/Berlin",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Cologne (Köln) is home to the landmark Cologne Central Mosque and a large Muslim community. Prayer times in Cologne follow the Muslim World League standard.",
    names: {
      en: "Cologne", id: "Köln", ar: "كولونيا", ur: "کولون", tr: "Köln", bn: "কোলন", fr: "Cologne", ru: "Кёльн", de: "Köln", ms: "Cologne"
    },
    countries: {
      en: "Germany", id: "Jerman", ar: "ألمانيا", ur: "جرمنی", tr: "Almanya", bn: "জার্মানি", fr: "Allemagne", ru: "Германия", de: "Deutschland", ms: "Jerman"
    }
  },
  {
    slug: "frankfurt",
    name: "Frankfurt",
    country: "Germany",
    lat: 50.1109,
    lon: 8.6821,
    tzOffset: 1,
    tzName: "Europe/Berlin",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Frankfurt am Main is Germany's financial capital and a major multicultural hub with numerous mosques. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Frankfurt", id: "Frankfurt", ar: "فرانكفورت", ur: "فرینکفرٹ", tr: "Frankfurt", bn: "ফ্রাঙ্কফুর্ট", fr: "Francfort", ru: "Франкфурт", de: "Frankfurt am Main", ms: "Frankfurt"
    },
    countries: {
      en: "Germany", id: "Jerman", ar: "ألمانيا", ur: "جرمنی", tr: "Almanya", bn: "জার্মানি", fr: "Allemagne", ru: "Германия", de: "Deutschland", ms: "Jerman"
    }
  },
  {
    slug: "munich",
    name: "Munich",
    country: "Germany",
    lat: 48.1351,
    lon: 11.5820,
    tzOffset: 1,
    tzName: "Europe/Berlin",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Munich (München) is Bavaria's capital with a prominent Muslim community and institutions. Prayer times in Munich follow the Muslim World League standard.",
    names: {
      en: "Munich", id: "Munich", ar: "ميونيخ", ur: "میونخ", tr: "Münih", bn: "মিউনিখ", fr: "Munich", ru: "Мюнхен", de: "München", ms: "Munich"
    },
    countries: {
      en: "Germany", id: "Jerman", ar: "ألمانيا", ur: "جرمنی", tr: "Almanya", bn: "জার্মানি", fr: "Allemagne", ru: "Германия", de: "Deutschland", ms: "Jerman"
    }
  },
  {
    slug: "hamburg",
    name: "Hamburg",
    country: "Germany",
    lat: 53.5511,
    lon: 9.9937,
    tzOffset: 1,
    tzName: "Europe/Berlin",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Hamburg is Germany's second-largest city and major port with historic Islamic cultural centers. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Hamburg", id: "Hamburg", ar: "هامبورغ", ur: "ہیمبرگ", tr: "Hamburg", bn: "হামবুর্গ", fr: "Hambourg", ru: "Гамбург", de: "Hamburg", ms: "Hamburg"
    },
    countries: {
      en: "Germany", id: "Jerman", ar: "ألمانيا", ur: "جرمنی", tr: "Almanya", bn: "জার্মানি", fr: "Allemagne", ru: "Германия", de: "Deutschland", ms: "Jerman"
    }
  },
  {
    slug: "vienna",
    name: "Vienna",
    country: "Austria",
    lat: 48.2082,
    lon: 16.3738,
    tzOffset: 1,
    tzName: "Europe/Vienna",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Vienna (Wien) is the capital of Austria, home to the Vienna Islamic Centre with its grand minaret by the Danube. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Vienna", id: "Wina", ar: "فيينا", ur: "ویانا", tr: "Viyana", bn: "ভিয়েনা", fr: "Vienne", ru: "Вена", de: "Wien", ms: "Vienna"
    },
    countries: {
      en: "Austria", id: "Austria", ar: "النمسا", ur: "آسٹریا", tr: "Avusturya", bn: "অস্ট্রিয়া", fr: "Autriche", ru: "Австрия", de: "Österreich", ms: "Austria"
    }
  },
  {
    slug: "zurich",
    name: "Zurich",
    country: "Switzerland",
    lat: 47.3769,
    lon: 8.5417,
    tzOffset: 1,
    tzName: "Europe/Zurich",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Zurich is Switzerland's largest city and cultural center with an established Muslim population. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Zurich", id: "Zurich", ar: "زيورخ", ur: "زیورخ", tr: "Zürih", bn: "জুরিখ", fr: "Zurich", ru: "Цюрих", de: "Zürich", ms: "Zurich"
    },
    countries: {
      en: "Switzerland", id: "Swiss", ar: "سويسرا", ur: "سوئٹزرلینڈ", tr: "İsviçre", bn: "সুইজারল্যান্ড", fr: "Suisse", ru: "Швейцария", de: "Schweiz", ms: "Switzerland"
    }
  },

  // --- Malaysia & Indonesia ---
  {
    slug: "penang",
    name: "Penang",
    country: "Malaysia",
    lat: 5.4141,
    lon: 100.3288,
    tzOffset: 8,
    tzName: "Asia/Kuala_Lumpur",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Penang (George Town) features historic mosques including Kapitan Keling Mosque and Penang State Mosque. Prayer times follow JAKIM and Muslim World League standards.",
    names: {
      en: "Penang", id: "Penang", ar: "بينانق", ur: "پینانگ", tr: "Penang", bn: "পেনাং", fr: "Penang", ru: "Пенанг", de: "Penang", ms: "Pulau Pinang"
    },
    countries: {
      en: "Malaysia", id: "Malaysia", ar: "ماليزيا", ur: "ملائشیا", tr: "Malezya", bn: "মালয়েশিয়া", fr: "Malaisie", ru: "Малайзия", de: "Malaysia", ms: "Malaysia"
    }
  },
  {
    slug: "johor-bahru",
    name: "Johor Bahru",
    country: "Malaysia",
    lat: 1.4927,
    lon: 103.7414,
    tzOffset: 8,
    tzName: "Asia/Kuala_Lumpur",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Johor Bahru is Malaysia's southern gateway, home to the iconic Sultan Abu Bakar State Mosque. Prayer times follow official Malaysian standards.",
    names: {
      en: "Johor Bahru", id: "Johor Bahru", ar: "جوهر بهرو", ur: "جوہر بھرو", tr: "Johor Bahru", bn: "জোহর বাহরু", fr: "Johor Bahru", ru: "Джохор-Бару", de: "Johor Bahru", ms: "Johor Bahru"
    },
    countries: {
      en: "Malaysia", id: "Malaysia", ar: "ماليزيا", ur: "ملائشیا", tr: "Malezya", bn: "মালয়েশিয়া", fr: "Malaisie", ru: "Малайзия", de: "Malaysia", ms: "Malaysia"
    }
  },
  {
    slug: "shah-alam",
    name: "Shah Alam",
    country: "Malaysia",
    lat: 3.0738,
    lon: 101.5183,
    tzOffset: 8,
    tzName: "Asia/Kuala_Lumpur",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Shah Alam is the state capital of Selangor and home to the renowned Sultan Salahuddin Abdul Aziz Mosque (The Blue Mosque). Prayer times follow JAKIM standards.",
    names: {
      en: "Shah Alam", id: "Shah Alam", ar: "شاه عالم", ur: "شاہ عالم", tr: "Shah Alam", bn: "শাহ আলম", fr: "Shah Alam", ru: "Шах-Алам", de: "Shah Alam", ms: "Shah Alam"
    },
    countries: {
      en: "Malaysia", id: "Malaysia", ar: "ماليزيا", ur: "ملائشیا", tr: "Malezya", bn: "মালয়েশিয়া", fr: "Malaisie", ru: "Малайзия", de: "Malaysia", ms: "Malaysia"
    }
  },
  {
    slug: "surabaya",
    name: "Surabaya",
    country: "Indonesia",
    lat: -7.2575,
    lon: 112.7521,
    tzOffset: 7,
    tzName: "Asia/Jakarta",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Surabaya is Indonesia's second-largest city and home to the massive Al-Akbar Mosque and the Sunan Ampel pilgrimage site. Prayer times follow Ministry of Religious Affairs calculations.",
    names: {
      en: "Surabaya", id: "Surabaya", ar: "سورابايا", ur: "سورابایا", tr: "Surabaya", bn: "সুরাবায়া", fr: "Surabaya", ru: "Сурабая", de: "Surabaya", ms: "Surabaya"
    },
    countries: {
      en: "Indonesia", id: "Indonesia", ar: "إندونيسيا", ur: "انڈونیشیا", tr: "Endonezya", bn: "ইন্দোনেশিয়া", fr: "Indonésie", ru: "Индонезия", de: "Indonesien", ms: "Indonesia"
    }
  },
  {
    slug: "bandung",
    name: "Bandung",
    country: "Indonesia",
    lat: -6.9175,
    lon: 107.6191,
    tzOffset: 7,
    tzName: "Asia/Jakarta",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Bandung is the bustling capital of West Java, home to the Grand Mosque of Bandung (Masjid Raya Bandung). Prayer times follow standard Indonesian calculations.",
    names: {
      en: "Bandung", id: "Bandung", ar: "باندونغ", ur: "بانڈونگ", tr: "Bandung", bn: "বান্দুং", fr: "Bandung", ru: "Бандунг", de: "Bandung", ms: "Bandung"
    },
    countries: {
      en: "Indonesia", id: "Indonesia", ar: "إندونيسيا", ur: "انڈونیشیا", tr: "Endonezya", bn: "ইন্দোনেশিয়া", fr: "Indonésie", ru: "Индонезия", de: "Indonesien", ms: "Indonesia"
    }
  },
  {
    slug: "medan",
    name: "Medan",
    country: "Indonesia",
    lat: 3.5952,
    lon: 98.6722,
    tzOffset: 7,
    tzName: "Asia/Jakarta",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Medan is Sumatra's largest city and home to the historic Grand Mosque of Medan (Masjid Raya Al-Mashun). Prayer times follow Indonesian astronomical guidelines.",
    names: {
      en: "Medan", id: "Medan", ar: "ميدان", ur: "مدان", tr: "Medan", bn: "মেদান", fr: "Medan", ru: "Медан", de: "Medan", ms: "Medan"
    },
    countries: {
      en: "Indonesia", id: "Indonesia", ar: "إندونيسيا", ur: "انڈونیشیا", tr: "Endonezya", bn: "ইন্দোনেশিয়া", fr: "Indonésie", ru: "Индонезия", de: "Indonesien", ms: "Indonesia"
    }
  },

  // --- Western Europe & Global Hubs ---
  {
    slug: "amsterdam",
    name: "Amsterdam",
    country: "Netherlands",
    lat: 52.3676,
    lon: 4.9041,
    tzOffset: 1,
    tzName: "Europe/Amsterdam",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Amsterdam has a diverse and active Muslim community with historic mosques including the Westermoskee. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Amsterdam", id: "Amsterdam", ar: "أمستردام", ur: "ایمسٹرڈیم", tr: "Amsterdam", bn: "আমস্টারডাম", fr: "Amsterdam", ru: "Амстердам", de: "Amsterdam", ms: "Amsterdam"
    },
    countries: {
      en: "Netherlands", id: "Belanda", ar: "هولندا", ur: "نیدرلینڈز", tr: "Hollanda", bn: "নেদারল্যান্ডস", fr: "Pays-Bas", ru: "Нидерланды", de: "Niederlande", ms: "Belanda"
    }
  },
  {
    slug: "brussels",
    name: "Brussels",
    country: "Belgium",
    lat: 50.8503,
    lon: 4.3517,
    tzOffset: 1,
    tzName: "Europe/Brussels",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Brussels is home to the Great Mosque of Brussels and an established Muslim population. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Brussels", id: "Brusel", ar: "بروكسل", ur: "برسلز", tr: "Brüksel", bn: "ব্রাসেলস", fr: "Bruxelles", ru: "Брюссель", de: "Brüssel", ms: "Brussels"
    },
    countries: {
      en: "Belgium", id: "Belgia", ar: "بلجيكا", ur: "بیلجیم", tr: "Belçika", bn: "বেলজিয়াম", fr: "Belgique", ru: "Бельгия", de: "Belgien", ms: "Belgium"
    }
  },
  {
    slug: "lyon",
    name: "Lyon",
    country: "France",
    lat: 45.7640,
    lon: 4.8357,
    tzOffset: 1,
    tzName: "Europe/Paris",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Lyon is home to the Great Mosque of Lyon (Grande Mosquée de Lyon) and France's second largest Muslim community. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Lyon", id: "Lyon", ar: "ليون", ur: "لیون", tr: "Lyon", bn: "লিঁও", fr: "Lyon", ru: "Лион", de: "Lyon", ms: "Lyon"
    },
    countries: {
      en: "France", id: "Perancis", ar: "فرنسا", ur: "فرانس", tr: "Fransa", bn: "ফ্রান্স", fr: "France", ru: "Франция", de: "Frankreich", ms: "Perancis"
    }
  },
  {
    slug: "marseille",
    name: "Marseille",
    country: "France",
    lat: 43.2965,
    lon: 5.3698,
    tzOffset: 1,
    tzName: "Europe/Paris",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Marseille on the Mediterranean coast has one of Western Europe's most prominent and vibrant Muslim communities. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Marseille", id: "Marseille", ar: "مارسيليا", ur: "مارسیلی", tr: "Marsilya", bn: "মার্সেই", fr: "Marseille", ru: "Марсель", de: "Marseille", ms: "Marseille"
    },
    countries: {
      en: "France", id: "Perancis", ar: "فرنسا", ur: "فرانس", tr: "Fransa", bn: "ফ্রান্স", fr: "France", ru: "Франция", de: "Frankreich", ms: "Perancis"
    }
  },
  {
    slug: "alexandria",
    name: "Alexandria",
    country: "Egypt",
    lat: 31.2001,
    lon: 29.9187,
    tzOffset: 2,
    tzName: "Africa/Cairo",
    method: "Egyptian General Authority",
    methodKey: "Egypt",
    description: "Alexandria is Egypt's historic Mediterranean port, home to the Abu al-Abbas al-Mursi Mosque. Prayer times follow the Egyptian General Authority of Survey.",
    names: {
      en: "Alexandria", id: "Iskandariyah", ar: "الإسكندرية", ur: "اسکندریہ", tr: "İskenderiye", bn: "আলেকজান্দ্রিয়া", fr: "Alexandrie", ru: "Александрия", de: "Alexandria", ms: "Iskandariah"
    },
    countries: {
      en: "Egypt", id: "Mesir", ar: "مصر", ur: "مصر", tr: "Mısır", bn: "মিশর", fr: "Égypte", ru: "Египет", de: "Ägypten", ms: "Mesir"
    }
  },
  {
    slug: "beirut",
    name: "Beirut",
    country: "Lebanon",
    lat: 33.8938,
    lon: 35.5018,
    tzOffset: 2,
    tzName: "Asia/Beirut",
    method: "Muslim World League",
    methodKey: "MWL",
    description: "Beirut is Lebanon's historic capital, home to the Mohammad Al-Amin Mosque overlooking Martyrs' Square. Prayer times follow the Muslim World League standard.",
    names: {
      en: "Beirut", id: "Beirut", ar: "بيروت", ur: "بیروت", tr: "Beyrut", bn: "বৈরুত", fr: "Beyrouth", ru: "Бейрут", de: "Beirut", ms: "Beirut"
    },
    countries: {
      en: "Lebanon", id: "Lebanon", ar: "لبنان", ur: "لبنان", tr: "Lübnan", bn: "লেবানন", fr: "Liban", ru: "Ливан", de: "Libanon", ms: "Lubnan"
    }
  }
];

// Load existing cities
const existingCities = JSON.parse(fs.readFileSync('./src/data/cities.json', 'utf-8'));

// 1. Enrich existing 44 cities with ru, de, ms
for (const city of existingCities) {
  const trans = existingTranslations[city.slug];
  if (trans) {
    city.names.ru = trans.names.ru;
    city.names.de = trans.names.de;
    city.names.ms = trans.names.ms;
    city.countries.ru = trans.countries.ru;
    city.countries.de = trans.countries.de;
    city.countries.ms = trans.countries.ms;
  }
  // Ensure qibla is exact integer
  const qRes = getQiblaDirection(city.lat, city.lon);
  city.qibla = Math.round(qRes.bearingDeg);
}

// 2. Add new cities (calculate qibla bearing automatically)
for (const nc of newCities) {
  const qRes = getQiblaDirection(nc.lat, nc.lon);
  nc.qibla = Math.round(qRes.bearingDeg);
  
  // Check if city already exists
  const idx = existingCities.findIndex(c => c.slug === nc.slug);
  if (idx >= 0) {
    existingCities[idx] = { ...existingCities[idx], ...nc };
  } else {
    existingCities.push(nc);
  }
}

// 3. Sort by slug alphabetically
existingCities.sort((a, b) => a.slug.localeCompare(b.slug));

// 4. Save
fs.writeFileSync('./src/data/cities.json', JSON.stringify(existingCities, null, 2), 'utf-8');
console.log(`Successfully enriched cities.json! Total cities now: ${existingCities.length}`);
