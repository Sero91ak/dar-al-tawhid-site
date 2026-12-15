const CACHE_NAME="dar-al-tawhid-kids-v1514";
const KIDS_OFFLINE_CACHE="dar-al-tawhid-kids-offline-v1";
// KIDS_OFFLINE_RELEASE_SCOPE_V1: production changes remain inside approved Kids lane.
// KIDS_V202_DOWNLOAD_TABS_RELEASE_TRIGGER_20261010: detail-only offline controls; manifest V202 synchronized.
const KIDS_BUILD_ID="kids-shell-v1421-learn-center-dua-fourth-salaf-in-hoeren";
const DUA_AUDIO_RUNTIME="1244";
// QUIZ_HOME_RESTORE_V1225: refresh installed PWAs with the restored Quiz entry.
const CORE_PRECACHE=[
  "/kids/kids-fonts-v1.css?v=1482",
  "/kids/assets/fonts/cinzel-latin.woff2",
  "/kids/assets/fonts/cinzel-latin-ext.woff2",
  "/kids/assets/fonts/fredoka-latin.woff2",
  "/kids/assets/fonts/fredoka-latin-ext.woff2",
  "/kids/assets/fonts/noto-naskh-arabic-arabic.woff2",
  "/kids/kids-local-geocode-v1.js?v=1483",
  "/kids/kids-quran-audio-v1.js?v=1483",
  "/kids/kids-parent-gate-v1.js?v=1484&focus=20261214-v1&guide=20261214-v3",
  "/kids/datenschutz.html",
  "/kids/splash-visitor-v1.css?v=20261214-global1",
  "/kids/splash-visitor-v1.js?v=20261214-global1",
  "/kids/assets/kids-splash-20261017-v1.jpg",
  "/kids/assets/kids-splash-tablet-20261128-v1.jpg",
  "/kids/assets/kids-splash-wide-20261128-v1.jpg",
  "/kids/kids-birth-month-v1431.js?v=1431",
  "/kids/kids-birth-month-v1431.css?v=1431",
  "/kids/kids-nav-v1421.css?v=1422",
  "/kids/kids-motion-v1422.css?v=1422",
  "/kids/kids-girl-palette-authority-v1427.css?v=1428",
  "/kids/kids-academy-girl-seam-v1421.css?v=1422",
  "/kids/kids-academy-portal-v1421.js?v=1428-dock",
  "/kids/kids-academy-portal-v1421.js?v=1428-dock&audioexit=20261214-v2&focus=20261214-v1&guide=20261214-v3",
  "/kids/assets/kids-icons/learning-book-3d-v1422.png?v=1422",
  "/kids/assets/kids-icons/dua-real-v12.png?v=1421",
  "/kids/kids-ui-contract-v1420.css?v=1425",
  "/kids/assets/kids-salah-v1272/hero-home.png?v=1272",
  "/kids/assets/kids-salah-v1272/hero-home.png?v=1274",
  "/kids/akademie/index.html",
  "/kids/akademie/answer-choice-only-v1.js?v=20261105-02",
  "/kids/akademie/girl-profile-authority-v1430.css?v=1430",
  "/kids/assets/kids-salah-v1272/hero-day.png?v=1277",
  "/kids/assets/kids-salah-v1272/fajr.png?v=1277",
  "/kids/assets/kids-salah-v1272/dhuhr.png?v=1277",
  "/kids/assets/kids-salah-v1272/asr.png?v=1277",
  "/kids/assets/kids-salah-v1272/maghrib.png?v=1277",
  "/kids/assets/kids-salah-v1272/isha.png?v=1277",
  "/kids/assets/kids-salah-v1262/cinematic-still.jpg",
  "/kids/prayer-stage-v1261.css?v=1320",
  "/kids/prayer-stage-v1261.js?v=1342",
  "/kids/assets/kids-home-v1222/dar-title-reference-clean.svg?v=1229",
  "/kids/assets/kids-home-v1219/dar-title-reference.png?v=1229",
  "/kids/assets/kids-home-v1219/dar-title-reference.png?v=1229",
  "/kids/start",
  "/kids/start.html",
  "/kids/manifest.webmanifest",
  "/kids/version.json",
  "/kids/section-heroes-v1095.css?v=1256-parent-hero-full",
  "/kids/profile-stability-v1256.css?v=1258",
  "/kids/assets/kids-art/section-stories-v1097.png?v=1097-real3",
  "/kids/assets/kids-art/section-parents-v1097.png?v=1097-real3",
  "/kids/assets/parents-hero/boy-profile-v1254.jpg",
  "/kids/assets/parents-hero/girl-profile-v1254.jpg",
  "/kids/assets/kids-art/home-journey-v11-clean2.jpg",
  "/kids/assets/kids-art/knowledge-courtyard-v11.jpg",
  "/kids/assets/kids-art/dua-home-v11.jpg",
  "/kids/assets/kids-art/hero-entdecke.png",
  "/kids/assets/kids-home-v1176/hero-cinema.png",
  "/kids/assets/kids-home-v1179/hero-poster.png?v=1188",
  "/kids/assets/kids-home-v1191/hero-static-reference.jpg?v=1199",
  "/kids/assets/kids-home-v1215/hero-clean-reference.jpg?v=1215",
  "/kids/assets/kids-home-v1219/dar-title-reference.png?v=1229",
  "/assets/fonts/cinzel-latin-600-normal.woff2",
  "/kids/assets/kids-home-v1176/world-stories.png",
  "/kids/assets/kids-home-v1176/world-dua.png",
  "/kids/assets/kids-brand/hero-warm-world.png?v=1175",
  "/kids/assets/stories-home/prophets-v1133.webp?v=1136",
  "/kids/assets/stories-home/sahaba-v1133.webp?v=1136",
  "/kids/assets/stories-home/sahabiyyat-v1133.webp?v=1136",
  "/kids/assets/stories-home/coin-v1133.webp?v=1136",
  "/kids/data/stories-authentic.json",
  "/kids/data/prophet-stories.json",
  "/kids/data/mubashshirun-stories.json",
  "/kids/data/sahabiyyat-stories.json",
  "/kids/assets/sahabiyyat/khadijah-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/aishah-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/fatimah-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/hafsah-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/zaynab-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/asma-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/umm-sulaym-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/umm-atiyyah-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/umm-habibah-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/umm-salamah-v1124.webp?v=1124",
  "/kids/assets/sahabiyyat/sawdah-v1128.jpg?v=1128",
  "/kids/assets/sahabiyyat/juwayriyyah-v1128.jpg?v=1128",
  "/kids/assets/sahabiyyat/safiyyah-v1128.jpg?v=1128",
  "/kids/assets/sahabiyyat/maymunah-v1128.jpg?v=1128",
  "/kids/data/story-hub.json?v=7",
  "/kids/deen-learning-v1199.css?v=1199",
  "/kids/deen-lessons.css?v=2",
  "/kids/deen-curriculum-v1.css?v=1",
  "/kids/data/deen-curriculum-v1.json?v=20261126-v4-fill",
  "/kids/deen-lessons.js?v=14",
  "/kids/global-detail-dock-v1247.css?v=1428",
  "/kids/global-hero-seam-v1412.css?v=1413",
  "/kids/girls-profile-deep-fix-v1339.css?v=1339",
  "/kids/girls-profile-reader-v1340.css?v=1340",
  "/kids/global-detail-dock-v1247.js?v=1428",
  "/kids/data/deen-lessons.json?v=3",
  "/kids/assets/deen/deen-entry.jpg?v=1206",
  "/kids/assets/deen/tawhid.jpg?v=1206",
  "/kids/assets/deen/iman.jpg?v=1206",
  "/kids/assets/deen/asma-sifat.jpg?v=1206",
  "/kids/assets/deen/ibadah.jpg?v=1206",
  "/kids/assets/deen/adab-akhlaq.jpg?v=1206",
  "/kids/assets/deen/akhirah.jpg?v=1206",
  "/kids/data/dua-kids.json?v=1244",
  "/kids/assets/kids-owner-voice/996533039c958c21c976.m4a",
  "/kids/assets/kids-owner-voice/cd31c4ca743ad8173e90.m4a",
  "/kids/data/verified-content.json",
  "/kids/prophet-stories.css?v=45",
  "/kids/story-policy.js?v=2",
  "/kids/prophet-stories.js?v=45&outrofix=20261017",
  "/kids/mubashshirun-stories.css?v=29",
  "/kids/sahabiyyat-stories.css?v=7",
  "/kids/story-card-system.css?v=2",
  "/kids/mubashshirun-stories.js?v=1416&outrofix=20261017",
  "/kids/sahabiyyat-stories.js?v=1416&outrofix=20261017",
  "/kids/story-follow-reader.css?v=11",
  "/kids/screen-awake.js?v=1",
  "/kids/story-follow-reader.js?v=21-player-v2",
  "/kids/story-hub.css?v=12",
  "/kids/kids-player-theme-v2.css?v=1",
  "/kids/story-album-player.css?v=4",
  "/kids/kids-ipad-wide-v1.css?v=4",
  "/kids/kids-layout-fixes-v1488.css?v=1510-scroll",
  "/kids/kids-layout-fixes-v1488.css?v=1507-adaptive",
  "/kids/kids-layout-fixes-v1488.css?v=1504-scroll1510",
  "/kids/kids-viewport-fit-v1.js?v=3",
  "/kids/stories-home-v1133.css?v=1152",
  "/kids/stories-home-v1138.css?v=1152",
  "/kids/story-hub.js?v=29",
  "/kids/kids-player-theme-v2.js?v=1",
  "/kids/story-album-player.js?v=5",
  "/kids/global-story-glow-v1216.css?v=1218-calm",
  "/kids/global-story-glow-v1216.js?v=1218-calm",
  "/kids/dua-hub-v1219.css?v=1278",
  "/kids/term-learning.js?v=1",
  // KIDS_TERM_AUDIO_PRECACHE_START
  "/kids/data/term-learning-audio.json?v=1",
  "/kids/assets/kids-term-audio/dua-basic-9e98890d5ea8.m4a",
  "/kids/assets/kids-term-audio/dua-deep-8e02908cd81d.m4a",
  "/kids/assets/kids-term-audio/salah-basic-e71b84bf3061.m4a",
  "/kids/assets/kids-term-audio/salah-deep-1090a20afb5c.m4a",
  "/kids/assets/kids-term-audio/wudu-basic-984b65822206.m4a",
  "/kids/assets/kids-term-audio/wudu-deep-19b4c7cfd6b4.m4a",
  "/kids/assets/kids-term-audio/sawm-basic-335fd1ba9d65.m4a",
  "/kids/assets/kids-term-audio/sawm-deep-5dcc4ed0bd54.m4a",
  "/kids/assets/kids-term-audio/zakat-basic-ddba6e6757b1.m4a",
  "/kids/assets/kids-term-audio/zakat-deep-828bb57c6c9b.m4a",
  "/kids/assets/kids-term-audio/tawhid-basic-34d28d5f88e9.m4a",
  "/kids/assets/kids-term-audio/tawhid-deep-e4f9de89c531.m4a",
  "/kids/assets/kids-term-audio/iman-basic-ec0364cea9d4.m4a",
  "/kids/assets/kids-term-audio/iman-deep-e866b9472708.m4a",
  "/kids/assets/kids-term-audio/sunnah-basic-05495797ca64.m4a",
  "/kids/assets/kids-term-audio/sunnah-deep-ae42ef7042ca.m4a",
  "/kids/assets/kids-term-audio/hadith-basic-4ca8212fb47e.m4a",
  "/kids/assets/kids-term-audio/hadith-deep-3ab14633e844.m4a",
  "/kids/assets/kids-term-audio/tawakkul-basic-9288f5008910.m4a",
  "/kids/assets/kids-term-audio/tawakkul-deep-794bd2fa787e.m4a",
  "/kids/assets/kids-term-audio/shirk-basic-64375cb12cba.m4a",
  "/kids/assets/kids-term-audio/shirk-deep-c56d4b61d31a.m4a",
  "/kids/assets/kids-term-audio/sahabah-basic-a73126e46118.m4a",
  "/kids/assets/kids-term-audio/sahabah-deep-b7d69746e2de.m4a",
  "/kids/assets/kids-term-audio/ayah-basic-8efb3d960c9e.m4a",
  "/kids/assets/kids-term-audio/ayah-deep-751c91595bf5.m4a",
  "/kids/assets/kids-term-audio/surah-basic-c38ca4f39adb.m4a",
  "/kids/assets/kids-term-audio/surah-deep-41c98027b4f3.m4a",
  "/kids/assets/kids-term-audio/ibadah-basic-6c2cdfc5797b.m4a",
  "/kids/assets/kids-term-audio/ibadah-deep-3fd75ba82d20.m4a",
  "/kids/assets/kids-term-audio/dhikr-basic-0211e533409e.m4a",
  "/kids/assets/kids-term-audio/dhikr-deep-cfde6d8199a7.m4a",
  "/kids/assets/kids-term-audio/istighfar-basic-9d1bd062f243.m4a",
  "/kids/assets/kids-term-audio/istighfar-deep-a2b52653799b.m4a",
  "/kids/assets/kids-term-audio/shayatin-basic-61c60d5712f6.m4a",
  "/kids/assets/kids-term-audio/shayatin-deep-88325399338e.m4a",
    // KIDS_TERM_AUDIO_PRECACHE_END
  "/kids/dua-hub-v1219.js?v=1422",
  "/kids/dua-hub-v1219.js?v=1422&audioexit=20261214-v1",
  "/kids/assets/profile-avatars/boy-kufi-v1235.svg",
  "/kids/assets/profile-avatars/girl-hijab-pink-v1235.svg",
  "/kids/assets/dua-premium/hero-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/nav-dua-v1222.png?v=1233",
  "/kids/assets/dua-premium/action-library-v1222.png?v=1233",
  "/kids/assets/dua-premium/action-learn-v1222.png?v=1233",
  "/kids/assets/dua-premium/action-random-v1222.png?v=1233",
  "/kids/assets/dua-premium/knowledge-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/family-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/protection-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/sleep-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/food-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/home-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/mosque-v1222.jpg?v=1233",
  "/kids/assets/dua-premium/knowledge-2-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/knowledge-3-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/family-2-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/family-3-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/protection-2-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/protection-3-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/sleep-2-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/sleep-3-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/food-2-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/food-3-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/home-2-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/home-3-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/mosque-2-v1233.jpg?v=1233",
  "/kids/assets/dua-premium/mosque-3-v1233.jpg?v=1233",
  "/kids/assets/dua-3d/book.svg?v=1221",
  "/kids/assets/dua-3d/family.svg?v=1221",
  "/kids/assets/dua-3d/moon.svg?v=1221",
  "/kids/assets/dua-3d/food.svg?v=1221",
  "/kids/assets/dua-3d/home.svg?v=1221",
  "/kids/assets/dua-3d/mosque.svg?v=1221",
  "/kids/assets/dua-3d/shield.svg?v=1221",
  "/kids/navigation-v1182.js?v=1425-scroll1510",
  "/kids/top-stability-v1.js?v=20261128-top1",
  "/kids/kids-age-typography.css?v=5",
  "/kids/story-library-cards.css?v=9",
  "/kids/kids-touch-rail.css?v=17",
  "/kids/kids-card-interaction.js?v=7",
  "/kids/kids-age-typography.js?v=3",
  "/kids/owner-voice.js?v=20261210-t72-audio",
  "/kids/owner-voice.js?v=20261210-t72-audio&audioexit=20261214-v1",
  "/kids/dua-smart-learn.css?v=1261",
  "/kids/dua-layout-v1259.css?v=1311",
  "/kids/dua-learn-cinema-v1261.css?v=1261",
  "/kids/dua-word-meanings-v1.js?v=2",
  "/kids/dua-phonetic-alignment-v1.js?v=1",
  "/kids/dua-smart-learn.js?v=1312",
  "/kids/dua-learn-trilingual-v1282.css?v=1291",
  "/kids/dua-learn-elastic-v1286.css?v=1286",
  "/kids/content-studio-feed.js?v=studio9",
  "/kids/icons/icon-192.png?v=logo28",
  "/kids/icons/icon-512.png?v=logo28",
  "/kids/icons/apple-touch-icon.png?v=logo28",
  "/kids/assets/prophets-v2/muhammad-card.jpg?v=22"
];
const PRECACHE=CORE_PRECACHE.concat([
  "/kids/assets/kids-art/surah-001-al-fatihah-v13.jpg",
  "/kids/assets/kids-art/surah-112-al-ikhlas-v13.jpg",
  "/kids/assets/kids-art/surah-113-al-falaq-v13.jpg",
  "/kids/assets/kids-art/surah-114-an-nas-v13.jpg",
  "/kids/assets/kids-art/surah-108-al-kawthar-v13.jpg",
  "/kids/assets/kids-art/surah-103-al-asr-v13.jpg",
  "/kids/assets/kids-art/surah-105-al-fil-v13.jpg",
  "/kids/assets/kids-art/surah-106-quraysh-v13.jpg",
  "/kids/assets/kids-art/surah-109-al-kafirun-v13.jpg",
  "/kids/assets/kids-art/surah-110-an-nasr-v13.jpg",
  "/kids/assets/quiz-scenes/quiz-4-6.svg?v=20261004-real1",
  "/kids/assets/quiz-scenes/quiz-4-6-v2.png?v=20261004-v2",
  "/kids/assets/quiz-scenes/quiz-7-8-v2.png?v=20261004-v2",
  "/kids/assets/quiz-scenes/quiz-9-10-v2.png?v=20261004-v2",
  "/kids/assets/quiz-scenes/topic-creation-v2.png?v=20261004-v2",
  "/kids/assets/quiz-artwork/originals/quiz_hero_allgemein_nacht.webp",
  "/kids/assets/quiz-scenes/quiz-7-8.svg?v=20261004-real1",
  "/kids/assets/quiz-scenes/quiz-9-10.svg?v=20261004-real1",
  "/kids/assets/quiz-scenes/topic-creation.svg?v=20261004-topic1",
  "/kids/quiz-artwork-v1.js?v=20261204&preload=20261214-v1",
  "/kids/quiz-artwork-v1.js?v=20261204",
  "/kids/assets/quiz-scenes/topic-quran.svg?v=20261004-topic1",
  "/kids/assets/quiz-scenes/topic-home.svg?v=20261004-topic1",
  "/kids/assets/quiz-scenes/topic-salah.svg?v=20261004-topic1",
  "/kids/assets/quiz-scenes/topic-adab.svg?v=20261004-topic1",
  "/kids/assets/quiz-scenes/topic-dua.svg?v=20261004-topic1",
  "/kids/assets/quiz-scenes/topic-charity.svg?v=20261004-topic1",
  "/kids/assets/quiz-scenes/topic-prophets.svg?v=20261004-topic2",
  "/kids/assets/quiz-scenes/topic-tawhid.svg?v=20261004-topic2",
  "/kids/assets/quiz-scenes/topic-iman.svg?v=20261004-topic2",
  "/kids/assets/quiz-scenes/topic-akhlaq.svg?v=20261004-topic2",
  "/kids/assets/quiz-scenes/topic-patience.svg?v=20261004-topic3",
  "/kids/assets/quiz-scenes/topic-justice.svg?v=20261004-topic3",
  "/kids/data/quiz-kids-public-450.json",
  "/kids/data/quiz-audio.json",
  "/kids/data/dua-audio.json",
  "/kids/data/owner-voice-audio.json",
  "/kids/quiz-library.css?v=20261026-premium1&artwork=20261204",
  "/kids/quiz-library.js?v=20261026-premium1&owner-v4=20261027&v4only=20261027&lesson=20261027-v1&smart=v1460&retry=v1462&ui=20261203&artwork=20261204&flow=20261213-v1&layout=20261214-v2&audioexit=20261214-v2",
  "/kids/quiz-v4-bridge.js?v=20261013-academy1",
  "/kids/quiz-premium-v1.css?v=20261026-premium1&responsive=20261027-v2&lesson=20261027-v1&smart=v1460&retry=v1462&v4owner=20261027&topicart=20261214-v1",
  "/kids/quiz-premium-v1.css?v=20261026-premium1&responsive=20261027-v2&lesson=20261027-v1&smart=v1460&retry=v1462&v4owner=20261027",
  "/kids/quiz-v4-approved-player.js?v=20261027-owner-v4",
  "/kids/quiz-v4-test-preview.js?v=20261026-audition1&recovery=20261027-v1&listen=20261027-v2&playback=20261027-v4",
  "/kids/quiz-artwork-v1.js?v=20261204",
  "/kids/assets/sahaba-mubashshirun/abu-bakr.jpg",
  "/kids/assets/sahaba-mubashshirun/umar.jpg",
  "/kids/assets/sahaba-mubashshirun/uthman.jpg",
  "/kids/assets/sahaba-mubashshirun/ali.jpg",
  "/kids/assets/sahaba-mubashshirun/talha.jpg",
  "/kids/assets/sahaba-mubashshirun/zubayr.jpg",
  "/kids/assets/sahaba-mubashshirun/abd-ar-rahman.jpg",
  "/kids/assets/sahaba-mubashshirun/sad.jpg",
  "/kids/assets/sahaba-mubashshirun/said.jpg",
  "/kids/assets/sahaba-mubashshirun/abu-ubaydah.jpg",
  "/kids/stories-final-v1088.css?v=1148",
  "/kids/assets/prophet-scenes/library.webp",
  "/kids/assets/prophet-scenes/garden.webp",
  "/kids/assets/prophet-scenes/ocean.webp",
  "/kids/assets/prophet-scenes/desert.webp",
  "/kids/assets/prophet-scenes/mountain.webp",
  "/kids/assets/prophet-scenes/royal.webp",
  "/kids/assets/prophet-scenes/water.webp",
  "/kids/assets/prophet-scenes/night.webp",
  "/kids/assets/prophet-symbols/muhammad.webp",
  "/kids/assets/prophet-symbols/adam.webp",
  "/kids/assets/prophet-symbols/idris.webp",
  "/kids/assets/prophet-symbols/nuh.webp",
  "/kids/assets/prophet-symbols/hud.webp",
  "/kids/assets/prophet-symbols/salih.webp",
  "/kids/assets/prophet-symbols/ibrahim.webp"
]);

// KIDS_FAST_FIRST_PAINT_V1313: do not block SW installation on 255+ heavy
// illustrations/audio clips. Save the EXACT image used by the final homepage CSS.
// Larger visual and voice libraries download separately in resumable packs.
/* KIDS_GLOBAL_TOP_SCROLL_BOUNDARY_V1428: shared scroll-stop cached for offline first paint. */
/* V1430 GIRL ACADEMY BOOT: girls must have correct colors even offline on first load. */
const KIDS_BOOT_PRECACHE=[
  "/kids/kids-qibla-focus-v1442.js?v=1448",
  "/kids/kids-qibla-focus-v1442.css?v=1448",
  "/kids/kids-profile-layout-contract-v1447.css?v=1447",
  "/kids/parents-dashboard-v1432.css?v=1435",
  "/kids/parents-dashboard-v1432.js?v=1441",
  "/kids/parents-compact-timer-v1436.css?v=1440&focus=20261214-v1&guide=20261214-v3",
  "/kids/parents-compact-timer-v1436.js?v=1440&focus=20261214-v1&guide=20261214-v3",
  "/kids/kids-birth-month-v1431.js?v=1431",
  "/kids/kids-birth-month-v1431.css?v=1431",
  "/kids/akademie/girl-profile-authority-v1430.css?v=1430",
  "/kids/global-detail-dock-v1247.css?v=1428",
  "/kids/global-detail-dock-v1247.js?v=1428",
  "/kids/kids-ui-contract-v1420.css?v=1425",
  "/kids/kids-academy-portal-v1421.js?v=1428-dock&audioexit=20261214-v2&focus=20261214-v1&guide=20261214-v3",
  "/kids/kids-academy-girl-seam-v1421.css?v=1422",
  "/kids/kids-nav-v1421.css?v=1422",
  "/kids/start",
  "/kids/start.html",
  "/kids/index.html",
  "/kids/dua-hub-v1219.js?v=1422&audioexit=20261214-v1",
  "/kids/dua-hub-v1219.css?v=1278",
  "/kids/assets/profile-avatars/boy-kufi-v1235.svg",
  "/kids/assets/profile-avatars/girl-hijab-pink-v1235.svg",
  "/kids/quiz-v4-bridge.js?v=20261013-academy1",
  "/kids/akademie/index.html",
  "/kids/akademie/answer-choice-only-v1.js?v=20261105-02",
  "/kids/prayer-stage-v1261.css?v=1320",
  "/kids/prayer-stage-v1261.js?v=1342",
  "/kids/assets/kids-salah-v1272/hero-home.png?v=1274",
  "/kids/assets/kids-home-v1222/dar-title-reference-clean.svg?v=1229",
  "/kids/manifest.webmanifest",
  "/kids/item-offline-v1.js?v=5",
  "/kids/item-offline-v1.css?v=2",
  "/kids/kids-story-action-contrast-v1345.css?v=1346",
  "/kids/offline-library-v1.js?v=1",
  "/kids/offline-library-v1.css?v=1",
  "/kids/salaf-library-v1.js?v=1443",
  "/kids/kids-listening-polish-v1350.css?v=1350",
  "/kids/kids-listening-polish-v1350.js?v=1350",
  "/kids/assets/kids-icons/library-real-v12.png?v=cut1",
  "/kids/assets/kids-icons/dua-real-v12.png?v=cut1",
  "/kids/salaf-library-v1.css?v=1",
  "/kids/salaf-master-v2.css?v=4",
  "/kids/salaf-open-world-v1353.css?v=1410",
  "/kids/salaf-girl-palette-v1415.css?v=1417",
  "/kids/girls-profile-global-seam-v1416.css?v=1416",
  "/kids/assets/salaf/salaf-cinema-hero-boy-v1353.jpg",
  "/kids/assets/salaf/salaf-cinema-hero-girl-v1353.jpg",
  "/kids/data/salaf-library-v1.json?v=2",
  "/kids/assets/salaf/salaf-library-hero-boys.jpg",
  "/kids/assets/salaf/salaf-library-hero-girls.jpg",
  "/kids/assets/salaf/topics-v1380/rahma.jpg",
  "/kids/assets/salaf/topics-v1380/sidq.jpg",
  "/kids/assets/salaf/topics-v1380/sabr.jpg",
  "/kids/assets/salaf/topics-v1380/ilm.jpg",
  "/kids/assets/salaf/topics-v1380/adab.jpg",
  "/kids/assets/salaf/topics-v1380/family.jpg",
  "/kids/assets/salaf/topics-v1380/hikma.jpg",
  "/kids/assets/salaf/topics-v1380/shukr.jpg",
  "/kids/akademie/curriculum-v1.js?v=20261010-01",
  "/kids/akademie/curriculum-v2.js?v=20261010-09",
  "/kids/akademie/curriculum-v22.js?v=20261011-01",
  "/kids/akademie/curriculum-v25.js?v=20261011-01",
  "/kids/akademie/curriculum-v26.js?v=20261012-01",
  "/kids/akademie/curriculum-v27.js?v=20261012-27",
"/kids/akademie/curriculum-v28.js?v=20261012-28",
  "/kids/akademie/curriculum-v29.js?v=20261012-29",
  "/kids/akademie/school-progress-v11.js?v=20261012-31",
  "/kids/owner-voice.js?v=20261210-t72-audio&audioexit=20261214-v1",
  "/kids/data/academy-audio.json?v=20261210-t72-audio"
];

function addQuiet(cache,url){
  return cache.add(url).catch(function(){});
}
function fillCache(urls){
  return caches.open(CACHE_NAME).then(function(cache){
    var chain=Promise.resolve();
    urls.forEach(function(url){
      chain=chain.then(function(){return addQuiet(cache,url)});
    });
    return chain;
  });
}

self.addEventListener("install",function(event){
  // Install only the first-paint shell. Full downloads use KIDS_OFFLINE_START.
  // Concurrent small requests allow the opening artwork to be ready sooner.
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return Promise.all(KIDS_BOOT_PRECACHE.map(function(path){
        return addQuiet(cache,path);
      }));
    }).then(function(){return self.skipWaiting()})
  );
});

self.addEventListener("activate",function(event){
  // Stable startup: claiming control must never navigate/reload an already-open app.
  event.waitUntil(
    caches.keys().then(function(keys){
      // Preserve the previous shell as a rescue/offline fallback until the
      // new version has been opened and its extended library downloaded.
      // The pinned version of each asset avoids cross-version collisions.
      const versions=keys.filter(key=>/^dar-al-tawhid-kids-v[0-9]+$/.test(key))
        .sort((a,b)=>Number(b.split("-v").pop())-Number(a.split("-v").pop()));
      const keep=new Set([CACHE_NAME,...versions.slice(0,2)]);
      return Promise.all(versions.filter(key=>!keep.has(key)).map(key=>caches.delete(key)));
    }).then(function(){return self.clients.claim()})
  );
});

function isKidsRequest(url){
  if(url.origin!==self.location.origin)return false;
  return url.pathname.indexOf("/kids/")===0;
}
function networkFirst(request,fallback){
  return fetch(request,{cache:"no-store"}).then(function(response){
    // HTTP failures must not replace a valid offline quiz catalog.
    if((!response||!response.ok)&&new URL(request.url).pathname==="/kids/data/quiz-kids-public-450.json")
      throw new Error("Quizdaten-HTTP-Fehler");
    if(response&&response.ok){
      var copy=response.clone();
      caches.open(CACHE_NAME).then(function(cache){cache.put(request,copy)}).catch(function(){});
    }
    return response;
  }).catch(function(){
    return caches.match(request).then(function(hit){
      if(hit)return hit;
      // A previous offline pack may contain the unversioned JSON/JS resource
      // while the page requests a cache-busted URL. Prefer that valid asset
      // before routing an offline subpage back to the Kids home screen.
      return caches.match(new URL(request.url).pathname).then(function(bare){
        return bare||(fallback?caches.match(fallback):Response.error());
      });
    });
  });
}
function cacheFirst(request){
  return caches.match(request).then(function(hit){
    if(hit)return hit;
    return caches.match(new URL(request.url).pathname).then(function(bare){
      if(bare)return bare;
      return fetch(request).then(function(response){
        if(response&&(response.ok||response.type==="opaque")){
          var copy=response.clone();
          caches.open(CACHE_NAME).then(function(cache){cache.put(request,copy)}).catch(function(){});
        }
        return response;
      });
    });
  });
}
function staleWhileRevalidate(request){
  return caches.open(CACHE_NAME).then(function(cache){
    return cache.match(request).then(function(hit){
      var fresh=fetch(request).then(function(response){
        if(response&&response.ok)cache.put(request,response.clone());
        return response;
      }).catch(function(){return null});
      if(hit){
        fresh.catch(function(){});
        return hit;
      }
      return fresh.then(function(response){return response||Response.error()});
    });
  });
}

self.addEventListener("fetch",function(event){
  var request=event.request;
  if(request.method!=="GET")return;
  var url=new URL(request.url);
  // Narrow exception for Kids Academy artwork, not the adult application.
  if(url.origin===self.location.origin&&/^\/desktop-preview\/assets\/kids-academy-[a-zA-Z0-9-]+\.jpg$/i.test(url.pathname)){
    event.respondWith(cacheFirst(request));return;
  }
  if(!isKidsRequest(url))return;
  // Creator-only: never serve an older local reader or stale duplicate-check catalogs online.
  if(url.hostname==="dar-al-tawhid-kids-creator.sero91ak.workers.dev"&&(url.pathname==="/kids/creator-readonly-sahaba-v1.js"||url.pathname==="/kids/kids-parent-account-v1.js"||/^\/kids\/(?:story-album-player|story-follow-reader|kids-player-theme-v2)\.(?:js|css)$/.test(url.pathname)||/^\/kids\/data\/(?:mubashshirun-stories|sahabiyyat-stories|salaf-library-v1|prophet-stories|stories-authentic|short-stories-voice|deen-lessons|deen-curriculum-v1)\.json$/.test(url.pathname))){
    event.respondWith(networkFirst(request));return;
  }
  // KIDS_QUIZ_HOME_ENTRY_V1450: fetch the current interaction script online,
  // and use the previous cached version only when the child is offline.
  // Academy answer-choice projection must refresh online and remain available offline.
  if(url.pathname==="/kids/akademie/answer-choice-only-v1.js"){
    event.respondWith(networkFirst(request));return;
  }
  if(url.pathname==="/kids/quiz-library.js"||url.pathname==="/kids/quiz-library.css"||url.pathname==="/kids/quiz-artwork-v1.js"){
    // Stable offline fallback for a stale cache-busted HTML entry (iOS PWA).
    var quizFallback=url.pathname==="/kids/quiz-library.js"
      ?"/kids/quiz-library.js?v=20261026-premium1&owner-v4=20261027&v4only=20261027&lesson=20261027-v1&smart=v1460&retry=v1462&ui=20261203&artwork=20261204&flow=20261213-v1&layout=20261214-v2&audioexit=20261214-v2":url.pathname==="/kids/quiz-library.css"
      ?"/kids/quiz-library.css?v=20261026-premium1&artwork=20261204":"/kids/quiz-artwork-v1.js?v=20261204";
    event.respondWith(networkFirst(request,quizFallback));
    return;
  }
  /* Quiz artwork is cached on first use; the full 23-image set is never forced
     into the initial install quota. This keeps viewed quiz motifs available offline. */
  if(url.pathname.indexOf("/kids/assets/quiz-artwork/originals/")===0&&/\.webp$/i.test(url.pathname)){
    event.respondWith(cacheFirst(request));return;
  }
 

  if(request.mode==="navigate"||request.destination==="document"||url.pathname==="/kids/start"||url.pathname==="/kids/start.html"||url.pathname==="/kids/start/"||url.pathname==="/kids/"||url.pathname==="/kids/index.html"||url.pathname==="/kids/shell.html"){
    event.respondWith(networkFirst(request,"/kids/start"));
    return;
  }
  /* Safari/iOS video uses HTTP Range requests. Never serve MP4 through cacheFirst,
     otherwise a cached full response can make the hero appear completely static. */
  if(request.destination==="video"||/\.mp4$/i.test(url.pathname)){
    event.respondWith(fetch(request));
    return;
  }
  // Full audio is cached as soon as it is used; Range requests must receive
  // valid 206 responses from stored full files on iOS/Safari in airplane mode.
  if(/\.(?:m4a|mp3|ogg|wav|aac)$/i.test(url.pathname)){
    event.respondWith(kidsCachedAudio(request,event));
    return;
  }
  // The quiz owner-voice router must update immediately after German speech fixes.
  // Network-first prevents an installed Kids PWA from retaining an obsolete
  // audio lookup even while its 450-question catalogue and manifest are fresh.
  // Keep the Kids Duʿāʾ V4 voice player fresh after an installed PWA update.
  /* Keep profile avatars, parent profiles and Duʿāʾ hub current after learning-system retirement. */
  if(url.pathname==="/kids/navigation-v1182.js"||url.pathname==="/kids/kids-motion-v1422.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/kids-nav-v1421.css"||url.pathname==="/kids/assets/kids-icons/learning-book-3d-v1422.png"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* KIDS_VISITOR_PARENT_NOTIFICATIONS_V1: keep freshly released parental
     notification controls and Quick Qibla current in installed PWAs; use offline fallback. */
  /* Kids profile design/Qibla modules: fresh after deployment, offline from the
     latest Kids-only precache. Never touch the adult worker or other app lanes. */
  if(url.pathname==="/kids/kids-qibla-focus-v1442.js"||
     url.pathname==="/kids/kids-qibla-focus-v1442.css"||
     url.pathname==="/kids/kids-profile-layout-contract-v1447.css"){
    event.respondWith(networkFirst(request));return;
  }
  /* KIDS_PUSH_V1: parent reminder settings for the native app stay current. */
  if(url.pathname==="/kids/kids-push-v1.js"||url.pathname==="/kids/kids-prayer-push-v1.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/parent-notifications-visitor-v1.js"||
     url.pathname==="/kids/parent-notifications-visitor-v1.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* Parent dashboard CSS and JS: fetch current online with offline fallback. */
  if(url.pathname==="/kids/parents-dashboard-v1432.css"||url.pathname==="/kids/parents-dashboard-v1432.js"||url.pathname==="/kids/parents-compact-timer-v1436.css"||url.pathname==="/kids/parents-compact-timer-v1436.js"){
    event.respondWith(networkFirst(request));return;
  }
  /* Month-year calculation stays current with offline cache fallback. */
  if(url.pathname==="/kids/kids-birth-month-v1431.js"||url.pathname==="/kids/kids-birth-month-v1431.css"){
    event.respondWith(networkFirst(request));return;
  }
  /* V1430 Girl Academy authority: online fresh, installed PWA offline fallback. */
  if(url.pathname==="/kids/akademie/girl-profile-authority-v1430.css"){
    event.respondWith(networkFirst(request));return;
  }
  /* Last girl-only palette is network first, with an offline cache fallback. */
  if(url.pathname==="/kids/kids-girl-palette-authority-v1427.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/kids-academy-girl-seam-v1421.css"||url.pathname==="/kids/kids-academy-portal-v1421.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/kids-ui-contract-v1420.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* KIDS_READER_FRESH_V1: shared follow-reader (listen position restore) stays current in installed apps. */
  if(url.pathname==="/kids/story-follow-reader.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/dua-hub-v1219.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/dua-smart-learn.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/owner-voice.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/data/quiz-audio.json"||url.pathname==="/kids/data/dua-audio.json"||url.pathname==="/kids/data/dua-arabic-audio.json"||url.pathname==="/kids/data/dua-arabic-slow-audio.json"||url.pathname==="/kids/data/dua-word-audio.json"||url.pathname==="/kids/data/dua-kids.json"||url.pathname==="/kids/data/owner-voice-audio.json"||url.pathname==="/kids/data/academy-audio.json"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* QUIZ LEARNING CENTER: network-first so 450-question data, dashboard logic and layout never regress to a stale pack. */
  if(url.pathname==="/kids/data/quiz-kids-public-450.json"||url.pathname==="/kids/quiz-library.js"||url.pathname==="/kids/quiz-library.css"||url.pathname==="/kids/quiz-v4-bridge.js"||url.pathname==="/kids/quiz-premium-v1.css"||url.pathname==="/kids/quiz-v4-approved-player.js"||url.pathname==="/kids/quiz-v4-test-preview.js"||url.pathname==="/kids/data/quiz-v4-full-rebuild-public.json"||url.pathname==="/kids/data/quiz-v4-full-rebuild-review.json"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* PROPHET LIBRARY RUNTIME: network-first so card structure/text changes are immediate. */
  if(url.pathname==="/kids/prophet-stories.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* STORY LIBRARY RUNTIME: network-first so restored structure is immediate on iOS/PWA. */
  if(url.pathname==="/kids/mubashshirun-stories.js"||url.pathname==="/kids/sahabiyyat-stories.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* DĪN category catalog: refresh exact six lessons online; keep offline fallback. */
  if(url.pathname==="/kids/data/deen-lessons.json"||url.pathname==="/kids/data/deen-curriculum-v1.json"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* DĪN DETAIL RUNTIME: network-first so reading/mode repairs are immediate. */
  if(url.pathname==="/kids/deen-lessons.js"||url.pathname==="/kids/deen-curriculum-v1.css"||url.pathname==="/kids/item-offline-v1.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* GLOBAL CARD INTERACTION: network-first so touch glow/runtime updates immediately. */
  if(url.pathname==="/kids/kids-card-interaction.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* DETAIL DOCK: network-first to prevent an old oval control reappearing. */
  if(url.pathname==="/kids/global-detail-dock-v1247.css"||url.pathname==="/kids/global-detail-dock-v1247.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* HOME VIEWPORT FIT: load current sizing CSS and measurement JS first.
     On an offline first-open, networkFirst transparently returns the cached
     matching release; avoid one-launch stale hero geometry from SWR. */
  if(url.pathname==="/kids/prayer-stage-v1261.css"||url.pathname==="/kids/prayer-stage-v1261.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* Tap-only KIDS navigation, universal story hub: never replay stale gesture
     handlers from previous releases on online iOS/Android WebViews. */
  if(url.pathname==="/kids/navigation-v1182.js"||url.pathname==="/kids/story-hub.js"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* GLOBAL TOUCH RAIL: always network-first so interaction styling updates immediately. */
  /* One current style for all listening/reading buttons and offline download actions. */
  if(url.pathname==="/kids/kids-story-action-contrast-v1345.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/kids-touch-rail.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* STORY LIBRARY CSS: always network-first so visual repairs appear immediately on iOS/PWA. */
  if(url.pathname==="/kids/story-library-cards.css"||url.pathname==="/kids/story-card-system.css"||url.pathname==="/kids/mubashshirun-stories.css"||url.pathname==="/kids/sahabiyyat-stories.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/stories-home-v1133.css"||url.pathname==="/kids/stories-home-v1138.css"||url.pathname==="/kids/stories-final-v1088.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname==="/kids/version.json"){
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
  /* KIDS Salaf: newly authenticated releases must appear immediately online while retaining saved age audio/text offline. */
  if(url.pathname==="/kids/data/salaf-library-v1.json"||url.pathname==="/kids/salaf-library-v1.js"||url.pathname==="/kids/salaf-library-v1.css"||url.pathname==="/kids/salaf-open-world-v1353.css"){
    event.respondWith(networkFirst(request));
    return;
  }
  /* Always retrieve latest story master-audio metadata while online; retain offline fallback. */
  if(url.pathname==="/kids/data/prophet-stories.json"||url.pathname==="/kids/data/sahabiyyat-stories.json"){
    event.respondWith(networkFirst(request));
    return;
  }
  if(url.pathname.indexOf("/kids/data/")===0){
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
  if(url.pathname.indexOf("/kids/assets/")===0||url.pathname.indexOf("/kids/icons/")===0){
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(request));
});

/* KIDS_RESUMABLE_OFFLINE_LIBRARY_V1
 * Dedicated persistent cache: survives shell and PWA updates without purging
 * student downloads. No cross-app URL may be stored in this namespace.
 */
const KIDS_OFFLINE_SEEDS=[
  "/kids/akademie/index.html",
  "/kids/akademie/answer-choice-only-v1.js?v=20261105-02",
  "/kids/akademie/curriculum-v1.js?v=20261010-01",
  "/kids/akademie/curriculum-v2.js?v=20261010-09",
  "/kids/akademie/curriculum-v22.js?v=20261011-01",
  "/kids/akademie/curriculum-v25.js?v=20261011-01",
  "/kids/akademie/curriculum-v26.js?v=20261012-01",
  "/kids/akademie/curriculum-v27.js?v=20261012-27",
  "/kids/akademie/curriculum-v28.js?v=20261012-28",
  "/kids/akademie/curriculum-v29.js?v=20261012-29",
  "/kids/akademie/school-progress-v11.js?v=20261012-31",
  "/kids/owner-voice.js?v=20261210-t72-audio&audioexit=20261214-v1",
  "/kids/data/academy-audio.json?v=20261210-t72-audio",
  "/kids/data/owner-voice-audio.json?v=2",
  "/kids/data/dua-audio.json?v=8",
  "/kids/data/dua-arabic-audio.json?v=8",
  "/kids/data/academy-audio.json",
  "/kids/data/prophet-stories.json",
  "/kids/data/mubashshirun-stories.json",
  "/kids/data/sahabiyyat-stories.json",
  "/kids/data/story-hub.json",
  "/kids/data/dua-kids.json",
  "/kids/data/dua-audio.json",
  "/kids/data/dua-arabic-audio.json",
  "/kids/data/dua-arabic-slow-audio.json",
  "/kids/data/dua-word-audio.json",
  "/kids/data/quiz-audio.json",
  "/kids/data/owner-voice-audio.json",
  "/kids/data/quiz-kids-public-450.json",
  "/kids/quiz-v4-bridge.js?v=20261013-academy1",
  "/kids/data/deen-lessons.json",
  "/kids/data/term-learning-audio.json",
  "/kids/data/verified-content.json",
  "/kids/data/short-stories-voice.json",
  "/kids/assets/quiz-artwork/originals/quiz_adab_begruessung_jungen.webp",
  "/kids/assets/quiz-artwork/originals/quiz_akhlaq_ihsan_hilfsbereitschaft.webp",
  "/kids/assets/quiz-artwork/originals/quiz_akhlaq_teilen.webp",
  "/kids/assets/quiz-artwork/originals/quiz_akhlaq_wasser_teilen.webp",
  "/kids/assets/quiz-artwork/originals/quiz_dankbarkeit_fruechte.webp",
  "/kids/assets/quiz-artwork/originals/quiz_dankbarkeit_oase.webp",
  "/kids/assets/quiz-artwork/originals/quiz_dankbarkeit_sawm_vorrat.webp",
  "/kids/assets/quiz-artwork/originals/quiz_dankbarkeit_schoepfung_oase.webp",
  "/kids/assets/quiz-artwork/originals/quiz_dua_abend.webp",
  "/kids/assets/quiz-artwork/originals/quiz_dua_dhikr_sonnenuntergang.webp",
  "/kids/assets/quiz-artwork/originals/quiz_hero_allgemein_nacht.webp",
  "/kids/assets/quiz-artwork/originals/quiz_ihsan_aelteren_helfen.webp",
  "/kids/assets/quiz-artwork/originals/quiz_ikhlas_heimliche_hilfe.webp",
  "/kids/assets/quiz-artwork/originals/quiz_iman_tawhid_sternenhimmel.webp",
  "/kids/assets/quiz-artwork/originals/quiz_quran_wissen_lesestunde.webp",
  "/kids/assets/quiz-artwork/originals/quiz_rechtleitung_tawakkul_morgenpfad.webp",
  "/kids/assets/quiz-artwork/originals/quiz_sabr_olivenbaum.webp",
  "/kids/assets/quiz-artwork/originals/quiz_sadaqah_zakah_oasenmarkt.webp",
  "/kids/assets/quiz-artwork/originals/quiz_salah_fiqh_moscheehof.webp",
  "/kids/assets/quiz-artwork/originals/quiz_schoepfung_natur.webp",
  "/kids/assets/quiz-artwork/originals/quiz_tazkiyyah_wissen_lesegarten.webp",
  "/kids/assets/quiz-artwork/originals/quiz_wissen_dawah_gelehrtenstunde.webp",
  "/kids/assets/quiz-artwork/originals/quiz_wissen_sunnah_lernhof.webp"
];
let kidsOfflineRunning=false,kidsOfflineCancel=false,kidsOfflineNext=null;
const KIDS_OFFLINE_META="/kids/data/offline-pack-status-v1.json";
function kidsOfflineRequest(input){
  try{
    const u=new URL(input,self.location.origin);
    if(u.origin!==self.location.origin||!u.pathname.startsWith("/kids/"))return null;
    // Do not store dynamic endpoints, cross-origin content, video/Range segments
    // or guessed URLs. All offline files have a static extension.
    if(!/\.(?:html|css|js|json|webmanifest|png|jpe?g|webp|gif|svg|avif|woff2?|m4a|mp3|ogg|wav|aac)$/i.test(u.pathname))return null;
    return u.href;
  }catch(_){return null;}
}
function kidsCachedFull(request){
  const url=typeof request==="string"?request:request.url;
  return caches.match(new Request(url));
}
async function kidsPutFull(url,cache){
  const full=kidsOfflineRequest(url);
  if(!full)return false;
  const key=new Request(full,{method:"GET"});
  if(await cache.match(key))return true;
  // Preserve a copy even if it was already present in a release-specific
  // cache which may be cleaned during the next Kids SW activation.
  const earlier=await caches.match(key);
  if(earlier&&earlier.status===200){
    try{await cache.put(key,earlier.clone());return true;}catch(_){}
  }
  try{
    const response=await fetch(key,{cache:"no-store"});
    if(!response||!response.ok||response.status!==200)return false;
    const type=response.headers.get("content-type")||"";
    const path=new URL(full).pathname;
    if(/\.(?:m4a|mp3|ogg|wav|aac)$/i.test(path)&&/text\/html/i.test(type))return false;
    await cache.put(key,response);
    return true;
  }catch(_){return false;}
}
async function kidsCachedAudio(request,event){
  const full=await kidsCachedFull(request);
  if(full&&full.status===200){
    const range=request.headers.get("Range");
    if(!range)return full;
    const match=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
    if(!match)return new Response(null,{status:416});
    const file=await full.arrayBuffer(),length=file.byteLength;
    const suffix=match[1]==="";
    let from=suffix?Math.max(0,length-Number(match[2])):Number(match[1]);
    let to=suffix?length-1:match[2]?Math.min(length-1,Number(match[2])):length-1;
    if(!length||!Number.isFinite(from)||!Number.isFinite(to)||from>to||from>=length)
      return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+length}});
    const headers=new Headers();
    headers.set("Content-Type",full.headers.get("Content-Type")||"audio/mpeg");
    headers.set("Accept-Ranges","bytes");
    headers.set("Content-Range","bytes "+from+"-"+to+"/"+length);
    headers.set("Content-Length",String(to-from+1));
    return new Response(file.slice(from,to+1),{status:206,headers});
  }
  // Streaming remains instant while online. Warm a *complete* representation
  // separately because HTTP 206 partial files cannot be safely cached as audio.
  if(request.headers.has("Range")){
    if(event&&event.waitUntil)event.waitUntil(
      caches.open(KIDS_OFFLINE_CACHE).then(c=>kidsPutFull(request.url,c)).catch(()=>{})
    );
    return fetch(request);
  }
  return fetch(request).then(async response=>{
    if(response&&response.status===200&&response.ok){
      try{const copy=response.clone();event.waitUntil(caches.open(KIDS_OFFLINE_CACHE).then(c=>c.put(new Request(request.url),copy)).catch(()=>{}));}catch(_){}
    }
    return response;
  });
}
function kidsAssetRefs(raw){
  // Static /kids/ references only. JSON contains voice URLs and story artwork.
  const hits=String(raw||"").match(/\/kids\/(?:assets|data|icons)\/[^\s"'<>\\)]+/g)||[];
  const out=[];
  for(const hit of hits){
    // CSS/JS template literals are not real published asset filenames.
    if(/[{}$*]/.test(hit))continue;
    const found=kidsOfflineRequest(hit.replace(/[;,]+$/,""));
    if(found)out.push(found);
  }
  return out;
}
async function kidsSendOffline(source,type,detail){
  if(source&&typeof source.postMessage==="function")try{source.postMessage(Object.assign({type},detail||{}))}catch(_){}
}
async function kidsOfflineDownload(source,mode){
  if(kidsOfflineRunning){
    if(mode==="full"){
      kidsOfflineCancel=true;
      kidsOfflineNext={source,mode};
      kidsSendOffline(source,"KIDS_OFFLINE_QUEUED");
    }else kidsSendOffline(source,"KIDS_OFFLINE_BUSY");
    return;
  }
  kidsOfflineRunning=true;kidsOfflineCancel=false;
  const cache=await caches.open(KIDS_OFFLINE_CACHE);
  try{
    // Tiny automatic visual warm-up, not a surprise multi-hundred-MB download.
    // The explicit full package includes all known images, lessons and audio.
    const first=mode==="visual"
      ?CORE_PRECACHE.filter(p=>/\.(?:css|js|json|webmanifest)(?:\?|$)/i.test(p))
        .concat(CORE_PRECACHE.filter(p=>/\.(?:png|jpe?g|webp|gif|svg|avif)(?:\?|$)/i.test(p)).slice(0,50))
        .concat(KIDS_BOOT_PRECACHE)
      :CORE_PRECACHE.concat(KIDS_OFFLINE_SEEDS,KIDS_BOOT_PRECACHE);
    if(mode==="visual"){
      ["quiz_hero_allgemein_nacht.webp","quiz_adab_begruessung_jungen.webp","quiz_akhlaq_ihsan_hilfsbereitschaft.webp",
       "quiz_dankbarkeit_fruechte.webp","quiz_dua_abend.webp","quiz_iman_tawhid_sternenhimmel.webp",
       "quiz_quran_wissen_lesestunde.webp","quiz_sabr_olivenbaum.webp","quiz_salah_fiqh_moscheehof.webp",
       "quiz_schoepfung_natur.webp","quiz_wissen_sunnah_lernhof.webp"].forEach(function(name){
        first.push("/kids/assets/quiz-artwork/originals/"+name);
      });
    }
    const paths=new Map();
    function append(raw){
      const u=kidsOfflineRequest(raw);
      if(u&&!paths.has(u))paths.set(u,1);
    }
    first.forEach(append);
    if(mode!=="visual"){
      // Read the actual published manifests; never fabricate audio paths.
      // Enumerate nested static audio/images referenced by story and voice JSON,
      // academy HTML, course scripts, and CSS illustrations. Ignore URL
      // templates and keep a cap against accidental recursive bloat.
      const scanInputs=[...new Set(KIDS_OFFLINE_SEEDS.concat(KIDS_BOOT_PRECACHE,CORE_PRECACHE,"/kids/index.html"))]
        .filter(p=>/\.(?:json|html|css|js)(?:\?|$)/i.test(p));
      for(const seed of scanInputs){
        if(kidsOfflineCancel)break;
        const url=kidsOfflineRequest(seed);if(!url)continue;
        let response;
        try{response=await caches.match(url)||await fetch(url,{cache:"no-store"});}catch(_){continue;}
        if(!response||!response.ok)continue;
        const text=await response.clone().text().catch(()=>"");
        for(const item of kidsAssetRefs(text)){
          if(paths.size>=6500)break;
          append(item);
        }
        try{await cache.put(url,response)}catch(_){}
      }
    }
    let queue=[...paths.keys()],done=0,failed=0;
    const report=async(force)=>{if(force||done%10===0)await kidsSendOffline(source,"KIDS_OFFLINE_PROGRESS",{mode,done,total:queue.length,failed,complete:false});};
    await report(true);
    let cursor=0;
    async function worker(){
      while(cursor<queue.length&&!kidsOfflineCancel){
        const url=queue[cursor++];
        if(!await kidsPutFull(url,cache))failed++;
        done++;await report(false);
      }
    }
    await Promise.all([worker(),worker(),worker()]);
    const complete=!kidsOfflineCancel&&failed===0;
    if(mode==="full"&&!kidsOfflineCancel){
      try{
        await cache.put(KIDS_OFFLINE_META,new Response(JSON.stringify({
          complete,done,total:queue.length,failed,checkedAt:Date.now(),
          shell:KIDS_BUILD_ID,urls:queue
        }),{headers:{"Content-Type":"application/json"}}));
      }catch(_){}
    }
    await kidsSendOffline(source,"KIDS_OFFLINE_PROGRESS",{
      mode,done,total:queue.length,failed,
      complete:complete&&mode==="full",cancelled:kidsOfflineCancel,
      visualReady:complete&&mode==="visual"
    });
  }finally{
    kidsOfflineRunning=false;kidsOfflineCancel=false;
    if(kidsOfflineNext){
      const next=kidsOfflineNext;kidsOfflineNext=null;
      await kidsOfflineDownload(next.source,next.mode);
    }
  }
}

/* KIDS_PER_ITEM_OFFLINE_WORKER_V1: verified persistent per-item downloads. */
let kidsItemBusy=false;
function kidsItemAssetUrl(input){
 try{
  const u=new URL(String(input||""),self.location.origin);
  if(u.origin!==self.location.origin)return null;
  if(/^\/kids\/[a-zA-Z0-9/_%.+-]+\.(?:html|js|json|css|png|jpe?g|webp|svg|m4a|mp3)$/i.test(u.pathname)||
    /^\/desktop-preview\/assets\/kids-academy-[a-zA-Z0-9-]+\.jpg$/i.test(u.pathname))return u.href;
 }catch(_){}
 return null;
}
function kidsItemValidate(input){
 const key=String(input?.key||""),list=input?.files;
 if(!/^(?:story|deen|academy):[a-zA-Z0-9_-]+(?::[a-zA-Z0-9_-]+){0,2}$/.test(key)||
   !Array.isArray(list)||!list.length||list.length>24)return null;
 const urls=list.map(kidsItemAssetUrl);
 return urls.some(url=>!url)?null:{key,urls:[...new Set(urls)]};
}
function kidsItemValid(url,response){
 if(!response||response.status!==200)return false;
 const type=String(response.headers.get("Content-Type")||"").toLowerCase();
 // A stale HTML error page must never masquerade as a saved MP3/JPG/JSON.
 if(!new URL(url).pathname.endsWith(".html")&&type.includes("text/html"))return false;
 const path=new URL(url).pathname;
 if((path.endsWith(".m4a")||path.endsWith(".mp3"))&&response.headers.get("Content-Length")==="0")return false;
 return true;
}
async function kidsItemHas(cache,urls){
 for(const url of urls){if(!kidsItemValid(url,await cache.match(url)))return false;}
 return true;
}
async function kidsItemPut(cache,url){
 const old=await cache.match(url);
 if(kidsItemValid(url,old))return true;
 if(old)await cache.delete(url);
 if(new URL(url).pathname.startsWith("/kids/")){
  const ok=await kidsPutFull(url,cache);
  return ok&&kidsItemValid(url,await cache.match(url));
 }
 try{
  const hit=await caches.match(url);
  if(hit?.status===200){await cache.put(url,hit.clone());return true;}
  const r=await fetch(url,{cache:"no-store"});
  if(!r.ok||r.status!==200||!/image\//i.test(r.headers.get("Content-Type")||""))return false;
  await cache.put(url,r);return true;
 }catch(_){return false;}
}
async function kidsItemHandle(event){
 const msg=event.data||{},port=event.ports?.[0];
 if(!port)return;
 const send=d=>{try{port.postMessage(d)}catch(_){}};
 const input=kidsItemValidate(msg);
 if(!input){send({type:"KIDS_ITEM_RESULT",error:"Ungültige Offline-Dateiliste."});return;}
 if(msg.type==="KIDS_ITEM_STATUS"){
  try{const c=await caches.open(KIDS_OFFLINE_CACHE);
   send({type:"KIDS_ITEM_RESULT",ready:await kidsItemHas(c,input.urls)});
  }catch(_){send({type:"KIDS_ITEM_RESULT",ready:false})}
  return;
 }
 if(msg.type!=="KIDS_ITEM_SAVE")return;
 if(kidsItemBusy||kidsOfflineRunning){
  send({type:"KIDS_ITEM_RESULT",ready:false,error:"Ein anderer Download läuft. Bitte erneut tippen."});return;
 }
 kidsItemBusy=true;
 try{
  const cache=await caches.open(KIDS_OFFLINE_CACHE);
  let done=0,failed=0;
  for(const url of input.urls){
   if(!await kidsItemPut(cache,url))failed++;
   send({type:"KIDS_ITEM_PROGRESS",done:++done,total:input.urls.length});
  }
  const ready=failed===0&&await kidsItemHas(cache,input.urls);
  send({type:"KIDS_ITEM_RESULT",ready,error:ready?null:failed+" Datei(en) fehlen. Bitte erneut versuchen."});
 }catch(_){send({type:"KIDS_ITEM_RESULT",ready:false,error:"Speicher voll oder Verbindung unterbrochen."})}
 finally{kidsItemBusy=false}
}
self.addEventListener("message",event=>{
 if(event.data?.type!=="KIDS_ITEM_STATUS"&&event.data?.type!=="KIDS_ITEM_SAVE")return;
 const page=String(event.source?.url||"");
 if(page){try{const u=new URL(page);if(u.origin!==self.location.origin||!u.pathname.startsWith("/kids/"))return;}catch(_){return}}
 event.waitUntil(kidsItemHandle(event));
});
self.addEventListener("message",function(event){
  const msg=event.data||{};
  if(msg.type==="KIDS_OFFLINE_CANCEL"){kidsOfflineCancel=true;return;}
  if(msg.type==="KIDS_OFFLINE_STATUS"){
    event.waitUntil((async()=>{
      const cache=await caches.open(KIDS_OFFLINE_CACHE),keys=await cache.keys();
      let record={};try{record=await (await cache.match(KIDS_OFFLINE_META))?.json()||{}}catch(_){}
      const known=new Set(keys.map(x=>x.url));
      const verified=record.complete===true&&Array.isArray(record.urls)
        &&record.urls.every(url=>known.has(url));
      await kidsSendOffline(event.source,"KIDS_OFFLINE_STATUS",{
        count:keys.filter(x=>!x.url.endsWith("/offline-pack-status-v1.json")).length,
        complete:verified,
        failed:record.failed||0
      });
    })());return;
  }
  if(msg.type==="KIDS_OFFLINE_START"&&(msg.mode==="full"||msg.mode==="visual")){
    event.waitUntil(kidsOfflineDownload(event.source,msg.mode));
  }
});
