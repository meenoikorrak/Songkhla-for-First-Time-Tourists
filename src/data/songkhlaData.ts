export type DisplayLanguage = 'both' | 'en' | 'th';

export interface VocabItem {
  word: string;
  meaningTh: string;
  meaningEn: string;
  phonetic: string;
}

export interface Attraction {
  id: string;
  order: string;
  nameTh: string;
  nameEn: string;
  category: 'heritage' | 'beach' | 'viewpoint' | 'landmark';
  categoryLabelEn: string;
  categoryLabelTh: string;
  image: string;
  imageFit?: 'cover' | 'contain';
  shortDescEn: string;
  shortDescTh: string;
  fullDescEn: string;
  fullDescTh: string;
  narrationEn: string;
  audioSrc?: string;
  highlightsEn: string[];
  highlightsTh: string[];
  directionsEn: string;
  directionsTh: string;
  bestTimeEn: string;
  bestTimeTh: string;
  openHoursEn: string;
  openHoursTh: string;
  admissionEn: string;
  admissionTh: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  mapQuery: string;
  mapUrl: string;
  directionsUrl: string;
  mapPosition: { x: number; y: number };
  travelMinutesFromOldTown: string;
  vocab: VocabItem[];
}

export interface LocalFood {
  id: string;
  nameTh: string;
  nameEn: string;
  subtitleEn: string;
  subtitleTh: string;
  descEn: string;
  descTh: string;
  whereToTryEn: string;
  whereToTryTh: string;
  tasteProfileEn: string;
  tasteProfileTh: string;
  narrationEn: string;
  audioSrc?: string;
  featured?: boolean;
  accentTone: 'ocean' | 'bronze' | 'sand';
  image: string;
  secondaryImage?: string;
}

export interface CultureItem {
  id: string;
  order: string;
  titleTh: string;
  titleEn: string;
  themeEn: string;
  themeTh: string;
  image: string;
  descEn: string;
  descTh: string;
  seasonEn: string;
  seasonTh: string;
  narrationEn: string;
  audioSrc?: string;
  keyElementsEn: string[];
  keyElementsTh: string[];
}

export interface ProjectSettings {
  websiteUrl: string;
  googleFormUrl: string;
  teacherDriveUrl: string;
  schoolNameTh: string;
  schoolNameEn: string;
  creators: string;
  advisor: string;
  department: string;
  contactEmail: string;
  contactPhone: string;
  academicYear: string;
}

export const HERO_IMAGE = '/src/assets/images/samila_mermaid_real.jpg';
export const FOOD_SPREAD_IMAGE = '/src/assets/images/khao_yam_real.jpg';

export const SHARED_APP_URL =
  'https://ais-pre-cqgq6tsryvqlbzlnff2una-672800393323.asia-southeast1.run.app';

export function isValidGoogleFormUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /^https?:\/\//i.test(trimmed) &&
    !trimmed.includes('YOUR_GOOGLE_FORM_ID') &&
    (trimmed.includes('docs.google.com/forms') || trimmed.includes('forms.gle/'))
  );
}

export function getEffectiveWebsiteUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  const isCustomPublic =
    trimmed &&
    !trimmed.includes('ais-dev-') &&
    !trimmed.includes('ais-pre-') &&
    !trimmed.includes('example.com');

  if (isCustomPublic) {
    return trimmed;
  }
  if (
    typeof window !== 'undefined' &&
    window.location.origin &&
    !window.location.origin.includes('ais-dev-') &&
    !window.location.origin.includes('ais-pre-')
  ) {
    return window.location.origin;
  }
  return trimmed || SHARED_APP_URL;
}

export function getEffectiveEvaluationUrl(settings: ProjectSettings): string {
  if (isValidGoogleFormUrl(settings.googleFormUrl)) {
    return settings.googleFormUrl.trim();
  }
  const base = getEffectiveWebsiteUrl(settings.websiteUrl).replace(/\/+$/, '');
  return `${base}/#evaluation`;
}

export interface SurveyQuestion {
  id: string;
  labelTh: string;
  labelEn: string;
}

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'content',
    labelTh: '1. ความครบถ้วนและน่าสนใจของข้อมูลสถานที่ท่องเที่ยว',
    labelEn: 'Completeness & appeal of Songkhla travel information',
  },
  {
    id: 'bilingual',
    labelTh: '2. ความชัดเจนของข้อมูลสองภาษา (ไทย–อังกฤษ) และเสียงบรรยาย',
    labelEn: 'Clarity of Thai–English content & audio narration',
  },
  {
    id: 'design',
    labelTh: '3. ความสวยงาม การออกแบบ และความสะดวกในการใช้งานเว็บไซต์',
    labelEn: 'Visual design & ease of navigation',
  },
  {
    id: 'mapQr',
    labelTh: '4. ประโยชน์ของแผนที่ Google Maps และ QR Code',
    labelEn: 'Usefulness of Google Maps links & QR codes',
  },
  {
    id: 'overall',
    labelTh: '5. ความพึงพอใจโดยรวมต่อโครงงานนี้',
    labelEn: 'Overall satisfaction with this project',
  },
];

export const DEFAULT_PROJECT_SETTINGS: ProjectSettings = {
  websiteUrl: SHARED_APP_URL,
  googleFormUrl: '',
  teacherDriveUrl: 'https://drive.google.com/drive/my-drive',
  schoolNameTh: 'Songkhla English Tourism Project',
  schoolNameEn: 'Songkhla English Project',
  creators: 'Songkhla for First Time Tourists Project Team',
  advisor: 'English Project Advisor',
  department: 'Foreign Languages Department',
  contactEmail: 'songkhla.project@school.ac.th',
  contactPhone: '074-000-000',
  academicYear: '2026',
};

export const ATTRACTIONS: Attraction[] = [
  {
    id: 'old-town',
    order: '01',
    nameTh: 'ย่านเมืองเก่าสงขลา',
    nameEn: 'Songkhla Old Town',
    category: 'heritage',
    categoryLabelEn: 'Heritage District',
    categoryLabelTh: 'ย่านประวัติศาสตร์',
    image: '/src/assets/images/old_town_real.jpg',
    shortDescEn:
      'Three historic streets lined with Sino-Portuguese shophouses, vivid street murals, antique cafés, and local craft shops.',
    shortDescTh:
      'สามถนนสายประวัติศาสตร์ที่เรียงรายด้วยอาคารชิโน-โปรตุกีส ภาพสตรีทอาร์ต คาเฟ่สไตล์วินเทจ และงานฝีมือท้องถิ่น',
    fullDescEn:
      'Stretching along Nakhon Nok, Nakhon Nai, and Nang Ngam Roads, Songkhla Old Town reflects over two centuries of multicultural harmony between Thai, Chinese, and Malay communities. Walk past timber-shuttered heritage shophouses, discover murals illustrating everyday life, and visit the iconic Hub Ho Hin red rice mill.',
    fullDescTh:
      'ย่านเมืองเก่าสงขลาครอบคลุมถนนนครนอก ถนนนครใน และถนนนางงาม สะท้อนประวัติศาสตร์พหุวัฒนธรรมไทย จีน และมลายูมากว่า 200 ปี นักท่องเที่ยวสามารถเดินชมสถาปัตยกรรมชิโน-โปรตุกีส ภาพวาดสตรีทอาร์ตวิถีชีวิตชาวเมือง และโรงสีแดงหับโห้หิ้นที่เป็นสัญลักษณ์สำคัญ',
    narrationEn:
      'Welcome to Songkhla Old Town. Walk along Nakhon Nok, Nakhon Nai, and Nang Ngam Roads to admire colorful Sino-Portuguese shophouses, lively street art murals, traditional bakeries, and historic temples. This living heritage neighborhood is the best place to taste authentic southern Thai desserts and experience local life.',
    highlightsEn: ['Sino-Portuguese Architecture', 'Hub Ho Hin Red Mill', 'Street Art Murals', 'Local Bakeries'],
    highlightsTh: ['สถาปัตยกรรมชิโน-โปรตุกีส', 'โรงสีแดงหับโห้หิ้น', 'ภาพสตรีทอาร์ต', 'ร้านขนมดั้งเดิม'],
    directionsEn:
      'From Hat Yai city, take a minibus or Songthaew toward Songkhla Town (about 45 minutes) and get off near Nang Ngam Road or Songkhla National Museum. On foot, the three historic lanes are flat and easy to explore.',
    directionsTh:
      'จากอำเภอหาดใหญ่ นั่งรถตู้หรือสองแถวมุ่งหน้าตัวเมืองสงขลา (ประมาณ 45 นาที) ลงบริเวณถนนนางงามหรือพิพิธภัณฑสถานแห่งชาติสงขลา สามารถเดินเที่ยวเชื่อมทั้งสามถนนได้สะดวก',
    bestTimeEn: 'Morning 08:30–10:30 or Late Afternoon 16:00–18:00',
    bestTimeTh: 'ช่วงเช้า 08:30–10:30 น. หรือเย็น 16:00–18:00 น.',
    openHoursEn: 'Open daily (Shops generally 09:00–18:00)',
    openHoursTh: 'เปิดทุกวัน (ร้านค้าส่วนใหญ่ 09:00–18:00 น.)',
    admissionEn: 'Free admission',
    admissionTh: 'เข้าชมฟรี',
    coordinates: { lat: 7.1966, lng: 100.5906 },
    mapQuery: 'Songkhla Old Town Thailand',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=7.1966,100.5906',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=7.1966,100.5906',
    mapPosition: { x: 40, y: 63 },
    travelMinutesFromOldTown: 'Start point (0 min)',
    vocab: [
      { word: 'Heritage', meaningTh: 'มรดกทางวัฒนธรรม', meaningEn: 'Cultural traditions passed down from earlier generations', phonetic: '/ˈher.ɪ.tɪdʒ/' },
      { word: 'Shophouse', meaningTh: 'ตึกแถวเก่า', meaningEn: 'A historic building with a shop below and living space above', phonetic: '/ˈʃɒp.haʊs/' },
      { word: 'Mural', meaningTh: 'ภาพจิตรกรรมฝาผนัง', meaningEn: 'A large painting created directly on a wall', phonetic: '/ˈmjʊə.rəl/' },
    ],
  },
  {
    id: 'samila-beach',
    order: '02',
    nameTh: 'หาดสมิหลา',
    nameEn: 'Samila Beach',
    category: 'beach',
    categoryLabelEn: 'Iconic Coastline',
    categoryLabelTh: 'ชายหาดสัญลักษณ์',
    image: HERO_IMAGE,
    shortDescEn:
      'Songkhla’s famous white-sand beach home to the Golden Mermaid sculpture, pine groves, and views of Koh Nu and Koh Maeo.',
    shortDescTh:
      'ชายหาดขึ้นชื่อของสงขลาที่เป็นที่ตั้งของรูปปั้นนางเงือกทอง แนวสนร่มรื่น และวิวเกาะหนูเกาะแมว',
    fullDescEn:
      'Samila Beach is the timeless symbol of Songkhla Province. Visitors stroll beneath swaying casuarina pines along fine sandy shores, photograph the beloved bronze Golden Mermaid created in 1966, and look out across the Gulf of Thailand toward Koh Nu (Mouse Island) and Koh Maeo (Cat Island).',
    fullDescTh:
      'หาดสมิหลาคือสัญลักษณ์อันโด่งดังของจังหวัดสงขลา นักท่องเที่ยวนิยมเดินเล่นใต้ร่มเงาสนทะเลบนผืนทรายขาวสะอาด ถ่ายภาพคู่กับรูปปั้นนางเงือกทองที่สร้างขึ้นตั้งแต่ปี พ.ศ. 2509 พร้อมชมทิวทัศน์เกาะหนูและเกาะแมวกลางอ่าวไทย',
    narrationEn:
      'Samila Beach is Songkhla’s most famous seaside landmark. Here you will find the iconic bronze Golden Mermaid statue resting on the rocks, overlooking the tranquil turquoise waves of the Gulf of Thailand. On clear mornings, you can see the twin islands of Koh Nu and Koh Maeo across the horizon.',
    highlightsEn: ['Golden Mermaid Statue', 'Koh Nu & Koh Maeo Views', 'Casuarina Pine Shade', 'Horseback & Seaside Strolls'],
    highlightsTh: ['รูปปั้นนางเงือกทอง', 'วิวเกาะหนูเกาะแมว', 'แนวสนร่มรื่นริมหาด', 'เดินเล่นรับลมทะเล'],
    directionsEn:
      'Located about 10 minutes northeast of Songkhla Old Town along Ratchadamnoen Road. Take a local tuk-tuk, motorcycle taxi, or drive toward Laem Samila headland with free roadside parking.',
    directionsTh:
      'อยู่ห่างจากย่านเมืองเก่าประมาณ 10 นาที ทางถนนราชดำเนิน สามารถนั่งรถตุ๊กตุ๊ก รถรับจ้าง หรือขับรถส่วนตัวไปยังแหลมสมิหลา มีที่จอดรถริมชายหาด',
    bestTimeEn: 'Sunrise 06:00–07:30 or Golden Hour 16:30–18:30',
    bestTimeTh: 'พระอาทิตย์ขึ้น 06:00–07:30 น. หรือเย็น 16:30–18:30 น.',
    openHoursEn: 'Open 24 hours daily',
    openHoursTh: 'เปิดตลอด 24 ชั่วโมง',
    admissionEn: 'Free admission',
    admissionTh: 'เข้าชมฟรี',
    coordinates: { lat: 7.2116, lng: 100.5947 },
    mapQuery: 'Samila Beach Golden Mermaid Songkhla',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=7.2116,100.5947',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=7.2116,100.5947',
    mapPosition: { x: 65, y: 40 },
    travelMinutesFromOldTown: '8–10 min by car',
    vocab: [
      { word: 'Landmark', meaningTh: 'สถานที่สำคัญ', meaningEn: 'A famous place or monument that defines a city', phonetic: '/ˈlænd.mɑːrk/' },
      { word: 'Horizon', meaningTh: 'เส้นขอบฟ้า', meaningEn: 'The line where the sky appears to meet the sea', phonetic: '/həˈraɪ.zən/' },
      { word: 'Tranquil', meaningTh: 'เงียบสงบ', meaningEn: 'Calm, peaceful, and free from disturbance', phonetic: '/ˈtræŋ.kwɪl/' },
    ],
  },
  {
    id: 'tang-kuan-hill',
    order: '03',
    nameTh: 'เขาตังกวน',
    nameEn: 'Tang Kuan Hill',
    category: 'viewpoint',
    categoryLabelEn: 'Panoramic Viewpoint',
    categoryLabelTh: 'จุดชมวิว 360 องศา',
    image: '/src/assets/images/tang_kuan_real.jpg',
    shortDescEn:
      'A sacred hilltop pagoda rising 2,000 feet above coastal plains, offering breathtaking dual views of Songkhla Lake and the sea.',
    shortDescTh:
      'เจดีย์หลวงอันศักดิ์สิทธิ์บนยอดเขาสูง มองเห็นทัศนียภาพแบบพาโนรามาทั้งทะเลสาบสงขลาและอ่าวไทยในมุมเดียว',
    fullDescEn:
      'Crown jewel of Songkhla’s skyline, Tang Kuan Hill rewards visitors with sweeping 360-degree views where the calm Songkhla Lagoon meets the open Gulf of Thailand. At the summit stands Phra Chedi Luang, a royal pagoda dating to the Dvaravati-Nakhon Si Thammarat era, accessible by scenic elevator or stone steps.',
    fullDescTh:
      'เขาตังกวนเป็นจุดชมวิวที่สวยที่สุดแห่งหนึ่งของสงขลา มอบมุมมอง 360 องศาที่เห็นทั้งทะเลสาบสงขลาและอ่าวไทยบรรจบกัน บนยอดเขามีพระเจดีย์หลวงเก่าแก่ตั้งแต่สมัยทวารวดี-นครศรีธรรมราช สามารถขึ้นได้ทั้งลิฟต์ชมวิวและบันไดนาค',
    narrationEn:
      'Climb or ride the hillside elevator to the top of Tang Kuan Hill for the finest panoramic view of Songkhla. At the summit stands the historic Phra Chedi Luang pagoda, surrounded by tropical trees. From here, you can see Songkhla Lake on one side and the Gulf of Thailand on the other.',
    highlightsEn: ['Phra Chedi Luang Pagoda', '360° Lake & Sea View', 'Scenic Glass Elevator', 'Sala Phra Wihan Daeng'],
    highlightsTh: ['พระเจดีย์หลวงบนยอดเขา', 'วิวสองน้ำ 360 องศา', 'ลิฟต์ชมวิวขึ้นยอดเขา', 'ศาลาพระวิหารแดง'],
    directionsEn:
      'Situated between Songkhla Old Town and Samila Beach on Sukhumwit Road. Visitors may use the hillside elevator (small fee) at the southern base or walk up the 305-step historic staircase.',
    directionsTh:
      'ตั้งอยู่ระหว่างย่านเมืองเก่าและหาดสมิหลา บริเวณถนนสุขุมวิท สามารถขึ้นลิฟต์ชมวิวฝั่งฐานเขา (มีค่าธรรมเนียมเล็กน้อย) หรือเดินขึ้นบันไดเก่าแก่ 305 ขั้น',
    bestTimeEn: 'Late Afternoon 16:00–18:15 for sunset',
    bestTimeTh: 'ช่วงบ่ายแก่ถึงพระอาทิตย์ตก 16:00–18:15 น.',
    openHoursEn: 'Elevator: Daily 08:00–19:00',
    openHoursTh: 'ลิฟต์ชมวิว: เปิดทุกวัน 08:00–19:00 น.',
    admissionEn: 'Elevator ticket: ~30–45 THB (stairs free)',
    admissionTh: 'ค่าลิฟต์ประมาณ 30–45 บาท (เดินบันไดฟรี)',
    coordinates: { lat: 7.2082, lng: 100.5882 },
    mapQuery: 'Tang Kuan Hill Songkhla',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=7.2082,100.5882',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=7.2082,100.5882',
    mapPosition: { x: 48, y: 44 },
    travelMinutesFromOldTown: '5 min by car',
    vocab: [
      { word: 'Panoramic', meaningTh: 'มุมกว้างรอบทิศทาง', meaningEn: 'Offering a wide, unbroken view in all directions', phonetic: '/ˌpæn.əˈræm.ɪk/' },
      { word: 'Summit', meaningTh: 'ยอดเขา', meaningEn: 'The highest point of a hill or mountain', phonetic: '/ˈsʌm.ɪt/' },
      { word: 'Pagoda', meaningTh: 'พระเจดีย์', meaningEn: 'A tiered sacred tower built to house relics', phonetic: '/pəˈɡəʊ.də/' },
    ],
  },
  {
    id: 'naga-fountain',
    order: '04',
    nameTh: 'ประติมากรรมหัวพญานาคพ่นน้ำ',
    nameEn: 'Great Serpent Naga Fountain',
    category: 'landmark',
    categoryLabelEn: 'Waterfront Monument',
    categoryLabelTh: 'ประติมากรรมริมทะเลสาบ',
    image: '/src/assets/images/naga_fountain_real.jpg',
    imageFit: 'contain',
    shortDescEn:
      'A striking bronze-green Naga head sculpture beside Song Two Sea park, spouting a gleaming arc of water toward the lagoon.',
    shortDescTh:
      'ประติมากรรมพญานาคพ่นน้ำสีสำริดริมสวนสองทะเล พ่นสายน้ำโค้งสง่างามกลางปากทะเลสาบสงขลา',
    fullDescEn:
      'Created in 2006 at Song Thale Park (Two Seas Park), the majestic Naga Head Fountain symbolizes prosperity, water, and the fertile spirit of southern Thailand. Notice how the Naga is built in three separate parts across the city—its head, belly, and tail—connecting Songkhla’s waterfront promenade.',
    fullDescTh:
      'ประติมากรรมหัวพญานาคพ่นน้ำสร้างขึ้นในปี พ.ศ. 2549 บริเวณสวนสองทะเล เป็นสัญลักษณ์แห่งความอุดมสมบูรณ์และสายน้ำของชาวสงขลา โดยมีการสร้างเป็น 3 ส่วนสำคัญกระจายอยู่ตามจุดเด่นของเมือง ได้แก่ หัว สะดือ และหางพญานาค',
    narrationEn:
      'Standing proudly at Song Thale Park, the Great Serpent Naga Fountain is a beloved symbol of Songkhla. Cast in gleaming green-bronze metal, it sprays a tall arc of water into the sunlit breeze. Local people believe the Naga brings prosperity, luck, and protection to all coastal travelers.',
    highlightsEn: ['Bronze Naga Head Sculpture', 'Two Seas Park Promenade', 'Water Arc Photography', 'Breezy Sunset Walk'],
    highlightsTh: ['ประติมากรรมหัวพญานาคสำริด', 'สวนสองทะเล', 'มุมถ่ายภาพสายน้ำโค้ง', 'จุดเดินรับลมยามเย็น'],
    directionsEn:
      'Located at the northern tip of the Songkhla peninsula inside Song Thale Park, about 5 minutes west of Samila Beach along Songkhla’s waterfront road.',
    directionsTh:
      'ตั้งอยู่บริเวณปลายแหลมสวนสองทะเล ทางทิศตะวันตกของหาดสมิหลา ใช้เวลาเดินทางประมาณ 5 นาทีเลียบถนนริมชายฝั่ง',
    bestTimeEn: 'Morning 07:30–09:30 or Sunset 17:00–18:30',
    bestTimeTh: 'ช่วงเช้า 07:30–09:30 น. หรือเย็น 17:00–18:30 น.',
    openHoursEn: 'Open daily (Fountain operates daytime & evening)',
    openHoursTh: 'เปิดทุกวัน (น้ำพุทำงานช่วงกลางวันถึงค่ำ)',
    admissionEn: 'Free admission',
    admissionTh: 'เข้าชมฟรี',
    coordinates: { lat: 7.2185, lng: 100.5871 },
    mapQuery: 'Naga Fountain Songkhla Thailand',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=7.2185,100.5871',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=7.2185,100.5871',
    mapPosition: { x: 42, y: 24 },
    travelMinutesFromOldTown: '10–12 min by car',
    vocab: [
      { word: 'Sculpture', meaningTh: 'ประติมากรรม', meaningEn: 'A three-dimensional work of art cast or carved', phonetic: '/ˈskʌlp.tʃər/' },
      { word: 'Prosperity', meaningTh: 'ความเจริญรุ่งเรือง', meaningEn: 'Wealth, good fortune, and flourishing growth', phonetic: '/prɒsˈper.ə.ti/' },
      { word: 'Promenade', meaningTh: 'ทางเดินเล่นริมน้ำ', meaningEn: 'A wide public walkway along the waterfront', phonetic: '/ˌprɒm.əˈnɑːd/' },
    ],
  },
  {
    id: 'chalatat-beach',
    order: '05',
    nameTh: 'หาดชลาทัศน์',
    nameEn: 'Chalatat Beach',
    category: 'beach',
    categoryLabelEn: 'Pine-Lined Shore',
    categoryLabelTh: 'หาดทรายทิวสน',
    image: '/src/assets/images/chalatat_beach_real.jpg',
    shortDescEn:
      'A peaceful curved extension of Samila Beach shaded by tall casuarina pines, favored for morning jogs, picnics, and ocean breezes.',
    shortDescTh:
      'ชายหาดที่ต่อเนื่องมาจากหาดสมิหลา โดดเด่นด้วยแนวทิวสนร่มรื่น เหมาะสำหรับเดินเล่น ปิกนิก และรับลมทะเลแสนสงบ',
    fullDescEn:
      'Stretching south from Laem Samila headland, Chalatat Beach features gentle turquoise waves, soft pale sand, and a wide shady boulevard lined with tall pine trees. In the late afternoon, families gather under the pines to enjoy grilled seafood, fresh coconut juice, and tranquil coastal sunsets.',
    fullDescTh:
      'หาดชลาทัศน์ทอดตัวยาวต่อเนื่องจากแหลมสมิหลาไปทางทิศใต้ มีหาดทรายสะอาด คลื่นลมสงบ และถนนเลียบทะเลที่ร่มรื่นไปด้วยแนวสนสูงใหญ่ ช่วงเย็นชาวสงขลาและนักท่องเที่ยวนิยมมานั่งปิกนิก ชิมอาหารทะเลปิ้งย่าง และชมแสงเย็นริมทะเล',
    narrationEn:
      'Just south of Samila lies Chalatat Beach, a quiet curve of soft pale sand lined with tall casuarina pine trees. The calm waves and shady coastal road make it a favorite gathering place for morning joggers, cyclists, and families sharing a seaside picnic together.',
    highlightsEn: ['Calm White Sand Shore', 'Shady Pine Tree Avenue', 'Cycling & Jogging Path', 'Local Street Food Stalls'],
    highlightsTh: ['หาดทรายขาวคลื่นสงบ', 'ถนนเลียบทิวสนร่มรื่น', 'เส้นทางเดิน-ปั่นจักรยาน', 'ร้านอาหารพื้นเมืองริมหาด'],
    directionsEn:
      'Connected directly to the southern end of Samila Beach along Chalatat Road. Easy to walk from the Golden Mermaid statue (about 10–15 minutes) or drive with convenient parking along the pines.',
    directionsTh:
      'เชื่อมต่อจากด้านใต้ของหาดสมิหลาไปตามถนนชลาทัศน์ สามารถเดินจากรูปปั้นนางเงือกทองประมาณ 10–15 นาที หรือขับรถจอดริมทิวสนได้ตลอดแนว',
    bestTimeEn: 'Morning 06:30–09:00 or Evening 16:30–19:00',
    bestTimeTh: 'ช่วงเช้า 06:30–09:00 น. หรือเย็น 16:30–19:00 น.',
    openHoursEn: 'Open 24 hours daily',
    openHoursTh: 'เปิดตลอด 24 ชั่วโมง',
    admissionEn: 'Free admission',
    admissionTh: 'เข้าชมฟรี',
    coordinates: { lat: 7.1972, lng: 100.6061 },
    mapQuery: 'Chalatat Beach Songkhla',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=7.1972,100.6061',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=7.1972,100.6061',
    mapPosition: { x: 76, y: 66 },
    travelMinutesFromOldTown: '10–12 min by car',
    vocab: [
      { word: 'Coastline', meaningTh: 'แนวชายฝั่ง', meaningEn: 'The outline of land meeting the sea', phonetic: '/ˈkəʊst.laɪn/' },
      { word: 'Breeze', meaningTh: 'สายลมอ่อนๆ', meaningEn: 'A gentle, refreshing wind from the ocean', phonetic: '/briːz/' },
      { word: 'Boulevard', meaningTh: 'ถนนกว้างมีต้นไม้เรียงราย', meaningEn: 'A broad scenic road lined with trees', phonetic: '/ˈbuː.lə.vɑːd/' },
    ],
  },
];

export const LOCAL_FOODS: LocalFood[] = [
  {
    id: 'khao-yam',
    nameTh: 'ข้าวยำสงขลา',
    nameEn: 'Khao Yam (Southern Herb Rice Salad)',
    subtitleEn: 'Signature blue butterfly-pea rice with herbs',
    subtitleTh: 'ข้าวหุงดอกอัญชันหอมสมุนไพรสดหลากสี',
    descEn:
      'Fragrant rice naturally tinted blue with butterfly pea flowers, tossed with pomelo segments, shredded kaffir lime leaves, lemongrass, toasted coconut, dried shrimp, and sweet-savory southern budu dressing.',
    descTh:
      'เมนูสุขภาพขึ้นชื่อของภาคใต้ ข้าวสวยสีฟ้าจากดอกอัญชันคลุกเคล้ากับส้มโอ มะพร้าวคั่ว กุ้งแห้งป่น ใบมะกรูด ตะไคร้ และสมุนไพรสด ราดน้ำบูดูรสกลมกล่อมหอมหวานเค็มพอดี',
    whereToTryEn: 'Nang Ngam Road morning market & Old Town cafés',
    whereToTryTh: 'ตลาดเช้าถนนนางงาม และร้านอาหารย่านเมืองเก่า',
    tasteProfileEn: 'Fresh · Herbal · Sweet-Savory',
    tasteProfileTh: 'สดชื่น · หอมสมุนไพร · กลมกล่อม',
    narrationEn:
      'Khao Yam is Songkhla’s iconic southern herb rice salad. It combines blue butterfly-pea rice with fresh pomelo, lemongrass, toasted coconut, and sweet-savory southern budu sauce for a colorful and refreshing dish.',
    featured: true,
    accentTone: 'ocean',
    image: '/src/assets/images/khao_yam_real.jpg',
  },
  {
    id: 'khao-stu',
    nameTh: 'ข้าวสตูสงขลา',
    nameEn: 'Khao Stu (Songkhla Spiced Stew)',
    subtitleEn: 'Warm Chinese-Thai influenced rich broth',
    subtitleTh: 'สตูรสกลมกล่อมตำรับชาวสงขลา',
    descEn:
      'A comforting heritage stew simmered slowly with tender pork, chicken, or beef, crispy pork belly, boiled egg, and gentle spices, served over steamed jasmine rice with spicy chili-vinegar dip.',
    descTh:
      'อาหารพื้นเมืองที่สืบทอดมาช้านาน น้ำซุปข้นหอมเครื่องเทศรสละมุน ตุ๋นเนื้อหมูหรือไก่จนเปื่อยนุ่ม เสิร์ฟคู่หมูกรอบ ไข่ต้ม ข้าวสวยร้อนๆ และน้ำส้มพริกดองรสตัดเลี่ยน',
    whereToTryEn: 'Traditional eateries on Nang Ngam Road',
    whereToTryTh: 'ร้านเก่าแก่บนถนนนางงาม',
    tasteProfileEn: 'Rich · Aromatic · Comforting',
    tasteProfileTh: 'เข้มข้น · หอมเครื่องเทศ · นุ่มละมุน',
    narrationEn:
      'Khao Stu is a beloved Songkhla comfort dish passed down through generations. Slow-cooked tender meat in a silky, lightly spiced broth is served with warm rice and tangy chili vinegar.',
    accentTone: 'bronze',
    image: '/src/assets/images/food_khao_stu_real.jpg',
  },
  {
    id: 'tao-kua',
    nameTh: 'เต้าคั่ว',
    nameEn: 'Tao Kua (Songkhla Noodle Salad)',
    subtitleEn: 'Crisp tofu, shrimp fritters & sweet palm sauce',
    subtitleTh: 'เส้นหมี่ เต้าหู้ กุ้งทอด ราดน้ำเชื่อมรสเปรี้ยวหวาน',
    descEn:
      'A classic street-side favorite mixing thin rice noodles, fried tofu, crispy shrimp crackers, morning glory, cucumber, and hard-boiled duck egg under a sweet, tangy palm-sugar tamarind dressing.',
    descTh:
      'เอกลักษณ์เฉพาะตัวของเมืองสงขลา รวมเส้นหมี่ขาว ผักบุ้ง แตงกวา เต้าหู้ทอด กุ้งชุบแป้งทอด และไข่เป็ดต้ม ราดด้วยน้ำเชื่อมน้ำตาลโตนดเคี่ยวรสเปรี้ยวหวานกำลังดี',
    whereToTryEn: 'Street carts around Old Town & Songkhla Market',
    whereToTryTh: 'ร้านรถเข็นรอบย่านเมืองเก่าและตลาดทรัพย์สินฯ',
    tasteProfileEn: 'Tangy · Crunchy · Sweet',
    tasteProfileTh: 'เปรี้ยวหวาน · กรุบกรอบ · สดชื่น',
    narrationEn:
      'Tao Kua is a unique Songkhla salad you rarely find elsewhere. It blends crisp shrimp fritters, fried tofu, fresh vegetables, and rice noodles with a sweet and sour palm sugar sauce.',
    accentTone: 'sand',
    image: '/src/assets/images/food_tao_kua_real.jpg',
  },
  {
    id: 'khai-krop',
    nameTh: 'ไข่ครอบสงขลา',
    nameEn: 'Khai Krop (Songkhla Cured Egg Yolks)',
    subtitleEn: 'Iconic lakeside delicacy from Hua Khao community',
    subtitleTh: 'ภูมิปัญญาถนอมอาหารพื้นบ้านลุ่มน้ำทะเลสาบสงขลา',
    descEn:
      'Two rich salted duck egg yolks nestled carefully inside a single eggshell, lightly cured and steamed until glossy and custard-like. Traditionally enjoyed alongside spicy southern sour curry.',
    descTh:
      'ภูมิปัญญาชาวประมงหัวเขา นำไข่แดงของไข่เป็ด 2 ฟองมาครอบรวมในเปลือกไข่เดียว หมักเกลือเล็กน้อยแล้วนึ่งจนมันเยิ้ม นิยมกินคู่กับแกงส้มหรือข้าวต้มร้อนๆ',
    whereToTryEn: 'Local souvenir shops & Songkhla fresh markets',
    whereToTryTh: 'ร้านของฝากและตลาดสดเมืองสงขลา',
    tasteProfileEn: 'Creamy · Lightly Salted · Savory',
    tasteProfileTh: 'มันนุ่ม · เค็มกำลังดี · กลมกล่อม',
    narrationEn:
      'Khai Krop is Songkhla’s famous cured duck egg delicacy. Artisans place two rich egg yolks inside one shell and steam them gently, creating a creamy bite paired perfectly with southern curry.',
    accentTone: 'bronze',
    image: '/src/assets/images/food_khai_krop_real.jpg',
  },
  {
    id: 'kanom-boak',
    nameTh: 'ขนมบอก',
    nameEn: 'Khanom Boak (Steamed Palm-Sugar Cake)',
    subtitleEn: 'Steamed in bamboo tubes over fragrant wood fire',
    subtitleTh: 'ขนมหวานพื้นบ้านนึ่งในกระบอกไม้ไผ่หอมกรุ่น',
    descEn:
      'A nostalgic Songkhla sweet made from fragrant jasmine rice flour, rich palm sugar, and fresh coconut milk, steamed in slim bamboo tubes until tender and lightly smoky.',
    descTh:
      'ขนมพื้นเมืองหาทานยากของสงขลา ทำจากแป้งข้าวเจ้า น้ำตาลโตนด และกะทิสด บรรจุในกระบอกไม้ไผ่แล้วนำไปนึ่งจนสุกนุ่ม มีกลิ่นหอมละมุนจากธรรมชาติ',
    whereToTryEn: 'Old Town heritage lanes & weekend walking streets',
    whereToTryTh: 'ถนนคนเดินและร้านขนมโบราณย่านเมืองเก่า',
    tasteProfileEn: 'Fragrant · Soft · Gently Sweet',
    tasteProfileTh: 'หอมนุ่ม · หวานละมุน · ธรรมชาติ',
    narrationEn:
      'Khanom Boak is a charming traditional dessert steamed inside bamboo tubes. Blending rice flour, coconut milk, and local palm sugar, it delivers a soft and fragrant sweet treat.',
    accentTone: 'ocean',
    image: '/src/assets/images/food_kanom_boak_real.jpg',
  },
  {
    id: 'i-tim-ohng',
    nameTh: 'ไอติมโอ่ง & ขนมไข่เตาถ่าน',
    nameEn: 'Traditional Ice Cream & Charcoal Egg Cake',
    subtitleEn: 'Old Town’s favorite afternoon tea pairing',
    subtitleTh: 'ของหวานคู่เมืองเก่า ทานคู่กาแฟโบราณ',
    descEn:
      'Warm butter-filled sponge cakes baked over real charcoal embers paired with classic handmade ice cream served topped with raw egg yolk or roasted peanuts and palm syrup.',
    descTh:
      'ขนมไข่กรอบนอกนุ่มในสอดไส้เนยหอมอบบนเตาถ่าน คู่กับไอติมโอ่งสูตรโบราณที่เสิร์ฟพร้อมไข่แดงแช่แข็งหรือถั่วลิสงคั่ว หอมหวานสดชื่นยามบ่าย',
    whereToTryEn: 'Nang Ngam Road dessert shops',
    whereToTryTh: 'ร้านขนมชื่อดังย่านถนนนางงาม',
    tasteProfileEn: 'Buttery · Warm & Cool · Classic',
    tasteProfileTh: 'หอมเนย · กรอบนอกนุ่มใน · คลาสสิก',
    narrationEn:
      'Strolling through Songkhla Old Town feels complete with warm charcoal-baked butter egg cakes and traditional handmade ice cream, loved by locals and first-time visitors alike.',
    accentTone: 'sand',
    image: '/src/assets/images/food_coconut_icecream_real.jpg',
    secondaryImage: '/src/assets/images/food_khanom_khai_real.jpg',
  },
];

export const CULTURE_ITEMS: CultureItem[] = [
  {
    id: 'lak-phra',
    order: '01',
    titleTh: 'ประเพณีลากพระและตักบาตรเทโว',
    titleEn: 'Lak Phra & Tak Bat Devo Festival',
    themeEn: 'Annual Buddhist Tradition',
    themeTh: 'ประเพณีทางพุทธศาสนาประจำปี',
    image: '/src/assets/images/culture_lak_phra_real.jpg',
    descEn:
      'Held every year at the end of Buddhist Lent around October, local temples decorate ornate wooden Buddha floats (Ruea Phra) and pull them through Songkhla’s streets while communities offer sticky rice parcels (Tom).',
    descTh:
      'จัดขึ้นอย่างยิ่งใหญ่ช่วงออกพรรษาในเดือนตุลาคมของทุกปี ชาวบ้านและวัดต่างๆ จะร่วมแรงกันตกแต่งเรือพระอย่างวิจิตรงดงามแล้วลากไปตามท้องถนน พร้อมประเพณีทำบุญตักบาตรขนมต้มที่เป็นเอกลักษณ์ของภาคใต้',
    seasonEn: 'October (End of Buddhist Lent)',
    seasonTh: 'เดือนตุลาคม (ช่วงออกพรรษา)',
    narrationEn:
      'Every October at the end of Buddhist Lent, Songkhla celebrates the Lak Phra festival. Communities craft magnificent golden floats carrying Buddha images and parade them together in joyful unity.',
    keyElementsEn: ['Decorated Buddha Floats', 'Community Unity', 'Sticky Rice Offerings'],
    keyElementsTh: ['เรือพระตกแต่งวิจิตร', 'ความสามัคคีของชุมชน', 'ขนมต้มเอกลักษณ์ใต้'],
  },
  {
    id: 'multicultural-harmony',
    order: '02',
    titleTh: 'พหุวัฒนธรรมไทย จีน และมลายู',
    titleEn: 'Multicultural Heritage (Thai, Chinese & Malay)',
    themeEn: 'Living History & Architecture',
    themeTh: 'ประวัติศาสตร์และสถาปัตยกรรมร่วมสมัย',
    image: '/src/assets/images/culture_shrine_real.jpg',
    descEn:
      'For centuries, Songkhla served as a vital maritime port connecting cultures across the Gulf of Thailand. Buddhist temples, Chinese shrines, Islamic mosques, and Sino-Portuguese shophouses stand side by side in peaceful harmony.',
    descTh:
      'สงขลาเคยเป็นเมืองท่าการค้าสำคัญมาหลายศตวรรษ ทำให้เกิดการผสมผสานทางวัฒนธรรมอย่างกลมกลืน วัดพุทธ ศาลเจ้าจีน มัสยิด และตึกแถวชิโน-โปรตุกีสจึงตั้งอยู่เคียงข้างกันอย่างสงบงดงาม',
    seasonEn: 'Year-round in Songkhla Old Town',
    seasonTh: 'สัมผัสได้ตลอดปีในย่านเมืองเก่า',
    narrationEn:
      'Songkhla is celebrated for its peaceful multicultural heritage. Buddhist temples, Chinese shrines, and Malay-Thai traditions thrive side by side inside the historic coastal streets.',
    keyElementsEn: ['Sino-Portuguese Facades', 'Chinese Shrines', 'Shared Culinary Roots'],
    keyElementsTh: ['สถาปัตยกรรมชิโน-โปรตุกีส', 'ศาลเจ้าจีนเก่าแก่', 'อาหารผสมผสานสามวัฒนธรรม'],
  },
  {
    id: 'lake-fishing-life',
    order: '03',
    titleTh: 'วิถีชีวิตชาวประมงลุ่มน้ำทะเลสาบสงขลา',
    titleEn: 'Songkhla Lake Fishing Lifestyle',
    themeEn: 'Community & Nature',
    themeTh: 'วิถีชุมชนและธรรมชาติ',
    image: '/src/assets/images/culture_lake_real.jpg',
    descEn:
      'Along Thailand’s largest natural lagoon, generations of coastal families rely on sustainable wooden fish traps (Yo), sea bass farming, and dawn long-tail boat journeys—supplying fresh seafood and artisan Khai Krop.',
    descTh:
      'ริมทะเลสาบน้ำกร่อยธรรมชาติที่ใหญ่ที่สุดในประเทศไทย ชุมชนประมงยังคงใช้เครื่องมือพื้นบ้านอย่างยอและโพงพาง ออกเรือหาปลาในยามเช้า เลี้ยงปลากะพงในกระชัง และสืบสานภูมิปัญญาอาหารทะเลแปรรูป',
    seasonEn: 'Best viewed at sunrise & dusk',
    seasonTh: 'งดงามที่สุดยามเช้าและพลบค่ำ',
    narrationEn:
      'Along Songkhla Lake, Thailand’s largest natural lagoon, local fishermen continue gentle traditions of raising sea bass, casting wooden traps, and preserving coastal ingredients for the whole province.',
    keyElementsEn: ['Wooden Fish Traps', 'Sea Bass Aquaculture', 'Coastal Morning Markets'],
    keyElementsTh: ['เครื่องมือประมงพื้นบ้าน', 'การเลี้ยงปลากะพง', 'ตลาดเช้าอาหารทะเลสด'],
  },
  {
    id: 'nora-shadow-puppet',
    order: '04',
    titleTh: 'ศิลปะการแสดงโนราและหนังตะลุง',
    titleEn: 'Nora Dance & Nang Talung Shadow Puppetry',
    themeEn: 'Intangible Cultural Heritage',
    themeTh: 'ศิลปะการแสดงพื้นบ้านภาคใต้',
    image: '/src/assets/images/culture_nora_real.jpg',
    descEn:
      'Recognized globally by UNESCO, Nora dance features graceful finger movements, sparkling beaded costumes, and lively drums. Alongside it, Nang Talung shadow puppet masters tell humorous stories reflecting local wisdom.',
    descTh:
      'โนราเป็นศิลปะการแสดงอันงดงามที่ได้รับการขึ้นทะเบียนมรดกโลกทางวัฒนธรรม โดดเด่นด้วยชุดลูกปัดสีสดใสและท่ารำอ่อนช้อย คู่กับหนังตะลุงที่เล่าเรื่องราวแฝงแง่คิดและอารมณ์ขันของชาวใต้',
    seasonEn: 'Temple fairs & cultural festivals',
    seasonTh: 'งานวัดและเทศกาลวัฒนธรรมประจำจังหวัด',
    narrationEn:
      'Songkhla preserves the celebrated southern arts of Nora dance and Nang Talung shadow puppetry. Performers wear gleaming beaded costumes and share lively stories backed by traditional drums and flutes.',
    keyElementsEn: ['UNESCO-Listed Nora', 'Beaded Costumes', 'Shadow Puppet Storytelling'],
    keyElementsTh: ['โนรามรดกโลกยูเนสโก', 'ชุดลูกปัดประดับงดงาม', 'เรื่องเล่าจากหนังตะลุง'],
  },
];

export const PROJECT_METHODOLOGY = [
  {
    step: '4.1',
    titleTh: 'ประชาสัมพันธ์เว็บไซต์โครงงาน',
    titleEn: 'Promote Bilingual Tourism Website',
    descTh:
      'ดำเนินการเผยแพร่โครงงานพัฒนาทักษะภาษาอังกฤษด้วยการสร้างสื่อประชาสัมพันธ์ Songkhla for First Time Tourists ในรูปแบบเว็บไซต์และสื่อนำเสนอออนไลน์',
    descEn:
      'Promote the English skill development project through a bilingual tourism website and digital presentation deck showcasing Songkhla.',
  },
  {
    step: '4.2',
    titleTh: 'สแกน QR Code และประเมินผ่าน Google Form',
    titleEn: 'QR Code Access & Google Form Evaluation',
    descTh:
      'ให้ผู้เข้าชมเว็บไซต์สแกน QR Code เพื่อเข้าชมข้อมูลภาษาอังกฤษ แผนที่การเดินทาง และสแกน QR Code เพื่อร่วมตอบแบบประเมินความพึงพอใจผ่าน Google Form',
    descEn:
      'Visitors scan QR codes to explore English descriptions, audio guides, and maps, then scan the feedback QR code to complete the Google Form evaluation.',
  },
  {
    step: '4.3',
    titleTh: 'รวบรวมผลและวิเคราะห์ทางสถิติ',
    titleEn: 'Statistical Feedback Analysis',
    descTh:
      'นำผลการประเมินความคิดเห็นและข้อเสนอแนะจากผู้เข้าชมมารวบรวมผลเพื่อนำข้อมูลไปวิเคราะห์ค่าทางสถิติ (ค่าเฉลี่ย ส่วนเบี่ยงเบนมาตรฐาน) และพัฒนาโครงงานต่อไป',
    descEn:
      'Compile visitor responses and satisfaction ratings from the Google Form to conduct statistical analysis and evaluate English communication effectiveness.',
  },
];
