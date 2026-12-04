export interface GovernorateZone {
  code: string;
  nameAr: string;
  nameEn: string;
  zone: "cairo" | "alexandria" | "delta_canal" | "upper_red_sea";
  shippingEgp: number;
  etaAr: string;
  etaEn: string;
  districts: { id: string; nameAr: string; nameEn: string }[];
}

export const EGYPT_GOVERNORATES: GovernorateZone[] = [
  {
    code: 'cairo',
    nameAr: 'القاهرة',
    nameEn: 'Cairo',
    zone: 'cairo',
    shippingEgp: 97,
    etaAr: '1 إلى 2 يوم',
    etaEn: '1 to 2 days',
    districts: [
      { id: 'cairo-zamalek', nameAr: 'الزمالك', nameEn: 'Zamalek' },
      { id: 'cairo-maadi', nameAr: 'المعادي', nameEn: 'Maadi' },
      { id: 'cairo-heliopolis', nameAr: 'مصر الجديدة', nameEn: 'Heliopolis' },
      { id: 'cairo-new-cairo', nameAr: 'القاهرة الجديدة', nameEn: 'New Cairo' },
      { id: 'cairo-old-cairo', nameAr: 'مصر القديمة', nameEn: 'Old Cairo' },
    ],
  },
  {
    code: 'giza',
    nameAr: 'الجيزة',
    nameEn: 'Giza',
    zone: 'cairo',
    shippingEgp: 97,
    etaAr: '1 إلى 2 يوم',
    etaEn: '1 to 2 days',
    districts: [
      { id: 'giza-dokki', nameAr: 'الدقي', nameEn: 'Dokki' },
      { id: 'giza-mohandessin', nameAr: 'المهندسين', nameEn: 'Mohandessin' },
      { id: 'giza-sheikh-zayed', nameAr: 'الشيخ زايد', nameEn: 'Sheikh Zayed' },
      { id: 'giza-6th-of-october', nameAr: 'السادس من أكتوبر', nameEn: '6th of October' },
      { id: 'giza-fayoum-road', nameAr: 'طريق الفيوم', nameEn: 'Fayoum Road' },
    ],
  },
  {
    code: 'alexandria',
    nameAr: 'الإسكندرية',
    nameEn: 'Alexandria',
    zone: 'alexandria',
    shippingEgp: 102,
    etaAr: '2 إلى 3 أيام',
    etaEn: '2 to 3 days',
    districts: [
      { id: 'alexandria-smouha', nameAr: 'سموحة', nameEn: 'Smouha' },
      { id: 'alexandria-stanley', nameAr: 'ستانلي', nameEn: 'Stanley' },
      { id: 'alexandria-gleem', nameAr: 'جليم', nameEn: 'Gleem' },
      { id: 'alexandria-miami', nameAr: 'ميامي', nameEn: 'Miami' },
    ],
  },
  {
    code: 'fayoum',
    nameAr: 'الفيوم',
    nameEn: 'Fayoum',
    zone: 'delta_canal',
    shippingEgp: 110,
    etaAr: '2 إلى 3 أيام',
    etaEn: '2 to 3 days',
    districts: [
      { id: 'fayoum-tunis-village', nameAr: 'قرية تونس', nameEn: 'Tunis Village' },
      { id: 'fayoum-city', nameAr: 'مدينة الفيوم', nameEn: 'Fayoum City' },
    ],
  },
  {
    code: 'dakahlia',
    nameAr: 'الدقهلية',
    nameEn: 'Dakahlia (Mansoura)',
    zone: 'delta_canal',
    shippingEgp: 110,
    etaAr: '2 إلى 4 أيام',
    etaEn: '2 to 4 days',
    districts: [
      { id: 'dakahlia-mansoura', nameAr: 'المنصورة', nameEn: 'Mansoura' },
      { id: 'dakahlia-mit-ghamr', nameAr: 'ميت غمر', nameEn: 'Mit Ghamr' },
    ],
  },
  {
    code: 'gharbia',
    nameAr: 'الغربية',
    nameEn: 'Gharbia (Tanta)',
    zone: 'delta_canal',
    shippingEgp: 110,
    etaAr: '2 إلى 4 أيام',
    etaEn: '2 to 4 days',
    districts: [
      { id: 'gharbia-tanta', nameAr: 'طنطا', nameEn: 'Tanta' },
      { id: 'gharbia-el-mahalla', nameAr: 'المحلة الكبرى', nameEn: 'El Mahalla El Kubra' },
    ],
  },
  {
    code: 'ismailia',
    nameAr: 'الإسماعيلية',
    nameEn: 'Ismailia',
    zone: 'delta_canal',
    shippingEgp: 110,
    etaAr: '2 إلى 4 أيام',
    etaEn: '2 to 4 days',
    districts: [
      { id: 'ismailia-city', nameAr: 'مدينة الإسماعيلية', nameEn: 'Ismailia City' },
      { id: 'ismailia-fayed', nameAr: 'فايد', nameEn: 'Fayed' },
    ],
  },
  {
    code: 'port-said',
    nameAr: 'بورسعيد',
    nameEn: 'Port Said',
    zone: 'delta_canal',
    shippingEgp: 110,
    etaAr: '2 إلى 4 أيام',
    etaEn: '2 to 4 days',
    districts: [
      { id: 'port-said-el-sharq', nameAr: 'الشرق', nameEn: 'El Sharq' },
      { id: 'port-said-el-manakh', nameAr: 'المناخ', nameEn: 'El Manakh' },
    ],
  },
  {
    code: 'suez',
    nameAr: 'السويس',
    nameEn: 'Suez',
    zone: 'delta_canal',
    shippingEgp: 110,
    etaAr: '2 إلى 4 أيام',
    etaEn: '2 to 4 days',
    districts: [
      { id: 'suez-city', nameAr: 'مدينة السويس', nameEn: 'Suez City' },
      { id: 'suez-el-arbaeen', nameAr: 'الأربعين', nameEn: 'El Arbaeen' },
    ],
  },
  {
    code: 'sohag',
    nameAr: 'سوهاج',
    nameEn: 'Sohag',
    zone: 'upper_red_sea',
    shippingEgp: 124,
    etaAr: '3 إلى 5 أيام',
    etaEn: '3 to 5 days',
    districts: [
      { id: 'sohag-city', nameAr: 'مدينة سوهاج', nameEn: 'Sohag City' },
      { id: 'sohag-girga', nameAr: 'جرجا', nameEn: 'Girga' },
    ],
  },
  {
    code: 'assiut',
    nameAr: 'أسيوط',
    nameEn: 'Assiut',
    zone: 'upper_red_sea',
    shippingEgp: 124,
    etaAr: '3 إلى 5 أيام',
    etaEn: '3 to 5 days',
    districts: [
      { id: 'assiut-city', nameAr: 'مدينة أسيوط', nameEn: 'Assiut City' },
      { id: 'assiut-abnoub', nameAr: 'أبنوب', nameEn: 'Abnoub' },
    ],
  },
  {
    code: 'luxor',
    nameAr: 'الأقصر',
    nameEn: 'Luxor',
    zone: 'upper_red_sea',
    shippingEgp: 124,
    etaAr: '3 إلى 5 أيام',
    etaEn: '3 to 5 days',
    districts: [
      { id: 'luxor-city', nameAr: 'مدينة الأقصر', nameEn: 'Luxor City' },
      { id: 'luxor-esna', nameAr: 'إسنا', nameEn: 'Esna' },
    ],
  },
  {
    code: 'aswan',
    nameAr: 'أسوان',
    nameEn: 'Aswan',
    zone: 'upper_red_sea',
    shippingEgp: 124,
    etaAr: '3 إلى 5 أيام',
    etaEn: '3 to 5 days',
    districts: [
      { id: 'aswan-city', nameAr: 'مدينة أسوان', nameEn: 'Aswan City' },
      { id: 'aswan-kom-ombo', nameAr: 'كوم أمبو', nameEn: 'Kom Ombo' },
    ],
  },
  {
    code: 'red-sea',
    nameAr: 'البحر الأحمر',
    nameEn: 'Red Sea (Hurghada)',
    zone: 'upper_red_sea',
    shippingEgp: 124,
    etaAr: '3 إلى 5 أيام',
    etaEn: '3 to 5 days',
    districts: [
      { id: 'red-sea-hurghada', nameAr: 'الغردقة', nameEn: 'Hurghada' },
      { id: 'red-sea-safaga', nameAr: 'سفاجا', nameEn: 'Safaga' },
    ],
  },
];

export function findGovernorateByCode(code: string): GovernorateZone | undefined {
  const normalized = code.trim().toLowerCase();
  return EGYPT_GOVERNORATES.find((governorate) => governorate.code === normalized);
}
