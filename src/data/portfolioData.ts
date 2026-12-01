import workPosterKinetic from '../assets/images/work_poster_kinetic_1795876102217.jpg';
import workFragrancePackaging from '../assets/images/work_fragrance_packaging_1795876102927.jpg';
import workMonolithType from '../assets/images/work_monolith_type_1794541282500.jpg';
import workVinylSleeve from '../assets/images/work_vinyl_sleeve_1795876104048.jpg';
import workSolsticeFashion from '../assets/images/work_solstice_fashion_1794541285236.jpg';
import workSpatialBillboard from '../assets/images/work_spatial_billboard_1795876103945.jpg';
import galleryChromeRibbon from '../assets/images/gallery_chrome_ribbon_1794541588249.jpg';
import galleryLunarGlass from '../assets/images/gallery_lunar_glass_1794541588943.jpg';

import type { InteractionMode } from '../components/LiquidImage';

export type ProjectCategory =
  | '全部'
  | '品牌识别'
  | '平面与海报'
  | '包装设计'
  | '艺术指导';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  client: string;
  category: Exclude<ProjectCategory, '全部'>;
  year: string;
  summary: string;
  image: string;
  imageAlt: string;
  aspect: 'wide' | 'editorial';
  interactionMode: InteractionMode;
  interactionLabel: string;
  featured?: boolean;
  deliverables: string[];
  challenge: string;
  solution: string;
  outcome: string;
  metrics: { label: string; value: string }[];
}

export interface CapabilityItem {
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
  timeline: string;
}

export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  organization: string;
  impact: string;
}

export const PORTFOLIO_PROJECTS: ProjectItem[] = [
  {
    id: 'poster-kinetic-exhibition',
    index: '01',
    title: '形序之间 · 瑞士动态海报展',
    client: '苏黎世平面艺术馆',
    category: '平面与海报',
    year: '2026',
    summary:
      '以模块化网格、金属拉丝银油墨与冷调冰蓝构建的年度国际动态海报展主视觉及展厅平面系统。',
    image: workPosterKinetic,
    imageAlt: '清水混凝土美术馆展墙上悬挂的巨幅黑银冰蓝瑞士网格平面海报系列',
    aspect: 'wide',
    interactionMode: 'slit-grid',
    interactionLabel: '光栅百叶折射',
    featured: true,
    deliverables: [
      '展览主视觉与系列海报',
      '瑞士网格动态字体系统',
      '美术馆导视与展墙排布',
      '限量丝网印收藏版画',
    ],
    challenge:
      '在保留经典瑞士国际主义排版秩序感的同时，让静态印刷海报在巨幅清水混凝土展厅中呈现出流动的视觉节奏与光影层次。',
    solution:
      '围绕 12 栏精密基线网格设计 16 幅可拼接延展的丝网印海报，利用亚光黑卡纸与金属银、冰蓝专色叠加出随观看角度变化的反光肌理。',
    outcome:
      '开展首月吸引 3.6 万名观众到访，限量 500 套编号丝网印海报于开幕周即全部售罄。',
    metrics: [
      { label: '首月观展人次', value: '3.6 万' },
      { label: '限量丝网印售罄', value: '500 套' },
      { label: '入选国际海报年鉴', value: '3 项' },
    ],
  },
  {
    id: 'noir-04-fragrance-packaging',
    index: '02',
    title: 'NOIR 04 曜石香氛视觉与包装',
    client: 'NOIR 独立香氛实验室',
    category: '包装设计',
    year: '2026',
    summary:
      '从烟熏磨砂玻璃瓶身比例、盲压无涂布黑卡礼盒到全套零售陈列视觉的极简香氛包装设计。',
    image: workFragrancePackaging,
    imageAlt: '深色玄武岩台面上陈列的磨砂黑曜石玻璃香水瓶与盲压硬质黑卡礼盒',
    aspect: 'editorial',
    interactionMode: 'obsidian-lens',
    interactionLabel: '曜石水晶棱镜',
    deliverables: [
      '瓶身结构比例与标贴排版',
      '盲压特种纸外盒包装',
      '静物摄影艺术指导',
      '线下买手店陈列规范',
    ],
    challenge:
      '跳出小众香氛市场常见的做旧牛皮纸与繁复手写体套路，打造一款在实体买手店货架上拥有建筑雕塑般存在感的气味容器。',
    solution:
      '采用冷峻的圆柱黑曜石磨砂玻璃搭配微距盲压硬盒，仅在腰封与内衬保留克制的冰蓝色编号信息，让触感与光影本身成为视觉焦点。',
    outcome:
      '首发季度进驻东京、巴黎与上海 28 家顶级买手店，首批次 4,000 瓶在三周内售空。',
    metrics: [
      { label: '进驻全球买手店', value: '28 家' },
      { label: '首批售罄周期', value: '21 天' },
      { label: '礼盒复购占比', value: '62%' },
    ],
  },
  {
    id: 'monolith-exhibition-press',
    index: '03',
    title: 'MONOLITH 当代字体双年展',
    client: 'Kunsthalle 艺术空间',
    category: '品牌识别',
    year: '2026',
    summary:
      '涵盖展览品牌识别、180 页精装烫印画册装帧与展馆导视系统的当代字体双年展全案。',
    image: workMonolithType,
    imageAlt: '深灰色石材表面陈列的黑色烫银冰蓝展览画册与卷轴海报',
    aspect: 'editorial',
    interactionMode: 'halftone-reveal',
    interactionLabel: '烫银网点显影',
    deliverables: [
      '展览视觉识别与网格规范',
      '180 页精装展览专著',
      '展馆导视与空间应用',
      '线上导览与票务微站',
    ],
    challenge:
      '如何在统一的编辑框架内统筹 24 位参展字体设计师的迥异风格，既尊重每位创作者的个性，又建立极具辨识度的双年展形象。',
    solution:
      '以未涂布黑卡纸配冷调冰蓝金属油墨构建严密网格系统，并将同套排版法则无缝延伸至画册书籍装帧与配套线上档案。',
    outcome:
      '开幕仅 11 天内，首版 3,500 册限量展览专著全部售罄。',
    metrics: [
      { label: '首版画册售罄', value: '3,500 册' },
      { label: '线下观展人次', value: '2.84 万' },
      { label: '售罄周期', value: '11 天' },
    ],
  },
  {
    id: 'echoes-vinyl-archive',
    index: '04',
    title: 'ECHOES 独立厂牌黑胶视觉系统',
    client: 'Echoes 声音厂牌',
    category: '包装设计',
    year: '2025',
    summary:
      '以几何烫银声波线条、重磅黑卡封套与半透明烟熏冰蓝胶片打造的系列黑胶唱片视觉企划。',
    image: workVinylSleeve,
    imageAlt: '厚重黑卡烫银几何线条黑胶唱片封套与半透明烟熏冰蓝色黑胶碟片',
    aspect: 'editorial',
    interactionMode: 'vinyl-vortex',
    interactionLabel: '黑胶声波涡旋',
    deliverables: [
      '厂牌黑胶系列封面模板',
      '烫银压纹封套工艺监制',
      '彩胶材质与内页歌词本',
      '数字发行流媒体封面体系',
    ],
    challenge:
      '为氛围电子与实验音乐厂牌建立一套具备长期收藏价值的实体唱片视觉语言，使不同音乐人的专辑既独立鲜明又具厂牌家族感。',
    solution:
      '设计精密的几何烫银声纹网格系统，将每张专辑的频率特征转译为独特的封套线条，并定制 180g 烟熏冰蓝透明彩胶增强开箱仪式感。',
    outcome:
      '系列首三张实体黑胶在 Bandcamp 上线 72 小时内售罄，带动厂牌周边营收提升 140%。',
    metrics: [
      { label: '首版彩胶售罄', value: '72 小时' },
      { label: '厂牌周边增长', value: '+140%' },
      { label: '收录专辑系列', value: '12 张' },
    ],
  },
  {
    id: 'solstice-fluid-campaign',
    index: '05',
    title: 'SOLSTICE 液态丝绸艺术指导',
    client: 'Maison Nocturne 时装屋',
    category: '艺术指导',
    year: '2025',
    summary:
      '面向秋冬雕塑感胶囊系列的影像艺术指导、纯黑影棚材质实验与动态数字型录策划。',
    image: workSolsticeFashion,
    imageAlt: '纯黑摄影棚背景中悬空流动的银蓝色液态真丝雕塑织物',
    aspect: 'editorial',
    interactionMode: 'liquid-silk',
    interactionLabel: '液态水银丝绸',
    deliverables: [
      '季度战役艺术指导',
      '纯黑影棚静物与织物摄影',
      '动态数字型录编排',
      '秀场大屏动态视觉',
    ],
    challenge:
      '跳出传统服装型录的刻板呈现，在平面与数字媒介中还原金属光泽丝绸的失重垂坠感与高级定制氛围。',
    solution:
      '在纯黑影棚内采用高速快门捕捉织物瞬间悬浮形态，以高反差单色光影与液态银蓝折射串联平面画册与秀场空间视觉。',
    outcome:
      '发布期间获得 42 万次自然传播浏览，线下沙龙预约量同比增长 84%。',
    metrics: [
      { label: '自然曝光浏览', value: '42 万' },
      { label: '沙龙预约提升', value: '+84%' },
      { label: '媒体专题收录', value: '19 篇' },
    ],
  },
  {
    id: 'flux-spatial-campaign',
    index: '06',
    title: 'FLUX 美术馆光影灯箱品牌战役',
    client: 'Flux 当代美术馆',
    category: '艺术指导',
    year: '2025',
    summary:
      '融合建筑尺度背光灯箱、流体几何图形与城市公共空间导视的新季开幕视觉战役。',
    image: workSpatialBillboard,
    imageAlt: '极简深色混凝土美术馆长廊中发光的冰蓝银色流体几何灯箱视觉海报',
    aspect: 'wide',
    interactionMode: 'prism-glitch',
    interactionLabel: '灯箱光学切片',
    deliverables: [
      '美术馆空间灯箱视觉系统',
      '户外大屏与城市海报战役',
      '开幕宣传动态图形短片',
      '衍生品与门票视觉设计',
    ],
    challenge:
      '让新季视觉识别在大尺度的建筑走廊、地下通道与城市户外灯箱中均具备极强的远距辨识度与静谧的美术馆气质。',
    solution:
      '利用大面积留黑与高亮度冷调冰蓝发光几何体形成建筑级光影对话，使灯箱本身化作走廊中的光雕塑装置。',
    outcome:
      '开幕季观展预约人数刷新开馆记录，社交媒体打卡传播量超过 180 万次。',
    metrics: [
      { label: '开幕季预约人数', value: '5.2 万' },
      { label: '社媒自然传播', value: '180 万+' },
      { label: '覆盖城市点位', value: '36 处' },
    ],
  },
  {
    id: 'lunar-glass-exhibition',
    index: '07',
    title: 'LUNAR 极简光柱空间视觉',
    client: '青森当代美术馆',
    category: '品牌识别',
    year: '2025',
    summary:
      '以磨砂冰蓝发光玻璃方柱为核心视觉符号打造的建筑声光装置展识别系统、导视与藏书票。',
    image: galleryLunarGlass,
    imageAlt: '深色石材美术馆展厅中矗立的多根冰蓝色磨砂发光玻璃方柱光影装置',
    aspect: 'editorial',
    interactionMode: 'darkroom-scan',
    interactionLabel: '暗房景深扫描',
    deliverables: [
      '空间光影视觉识别系统',
      '美术馆导视与发光铭牌',
      '限量半透明硫酸纸画册',
      '开幕夜空间动态投影',
    ],
    challenge:
      '如何在几乎纯黑的玄武岩石材展厅中，用最克制的平面元素呼应磨砂玻璃方柱散发的冷调月光氛围，同时保证清晰的空间导览识别度。',
    solution:
      '提炼方柱的纵向比例与微弱漫反射边界，以半透明硫酸纸叠加银灰等宽字体构成展览平面体系，使印刷物本身也带有光影穿透感。',
    outcome:
      '展览获选年度亚洲空间视觉设计年鉴收录，配套限量硫酸纸导览册两周内加印两次。',
    metrics: [
      { label: '入选设计年鉴', value: '2 项' },
      { label: '导览册加印', value: '2 次' },
      { label: '展期观展人次', value: '1.9 万' },
    ],
  },
];

export const STUDIO_METRICS = [
  { label: '已交付视觉作品', value: '42+' },
  { label: '国际设计奖项', value: '14' },
  { label: '客户持续合作率', value: '98%' },
  { label: '独立执业年限', value: '6 年' },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: '品牌识别与视觉系统',
    summary:
      '构建兼具秩序感与辨识度的品牌体系，涵盖字体层级、专属标识、数字设计 Token 与纸质印刷规范。',
    deliverables: ['品牌策略与标志设计', '字体与网格规范', '视觉应用规范手册', '展览与文化机构 VI'],
    timeline: '4–6 周',
  },
  {
    index: '02',
    title: '平面海报与出版装帧',
    summary:
      '专注高完成度的平面构成、丝网印海报系列、精装展览专著与独立音乐黑胶实体视觉企划。',
    deliverables: ['展览海报与平面视觉', '精装画册书籍装帧', '黑胶唱片与实体包装', '特种纸与印艺监制'],
    timeline: '3–6 周',
  },
  {
    index: '03',
    title: '艺术指导与空间视觉',
    summary:
      '为品牌战役、雕塑感材质静物摄影、美术馆灯箱与秀场大屏提供从概念到落地的全链路视觉指导。',
    deliverables: ['品牌战役视觉统筹', '静物与织物摄影指导', '空间灯箱与导视视觉', '动态字体视觉演绎'],
    timeline: '3–6 周',
  },
  {
    index: '04',
    title: '交互网页与数字体验',
    summary:
      '定制 WebGL 流体交互、丝滑数字作品集与新品发布官网，将平面美学精准转译为可触摸的前端体验。',
    deliverables: ['WebGL / 流体交互开发', '创意品牌官网', '微交互动效编排', '首屏与帧率性能优化'],
    timeline: '4–8 周',
  },
];

export const COLLABORATORS = [
  '苏黎世平面艺术馆',
  'NOIR 香氛实验室',
  'Kunsthalle 艺术空间',
  'Echoes 声音厂牌',
  'Maison Nocturne 时装屋',
  'Flux 当代美术馆',
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'Yaya Design 对网格秩序、纸张印艺与数字交互的掌控令人惊叹。从美术馆巨幅丝网印海报到线上动态导览，整场展览的视觉语言高度统一而克制，开幕周限量版画便全部售罄。',
    name: '高桥健二',
    role: '策展总监',
    organization: 'Kunsthalle 艺术空间',
    impact: '首版 3,500 册专著 11 天售罄',
  },
  {
    quote:
      '很少有视觉工作室能同时驾驭实体包装的极致触感与前卫的数字艺术指导。NOIR 04 曜石系列在巴黎和上海买手店陈列的首周，便成为全场问询率最高的单品。',
    name: '艾琳娜·林德奎斯特',
    role: '品牌创始人',
    organization: 'NOIR 香氛实验室',
    impact: '进驻全球 28 家买手店',
  },
];

export interface HeroGallerySlide {
  src: string;
  title: string;
  projectId: string;
}

export const HERO_GALLERY_ITEMS: HeroGallerySlide[] = [
  { src: workPosterKinetic, title: '形序之间 · 瑞士动态海报展', projectId: 'poster-kinetic-exhibition' },
  { src: workFragrancePackaging, title: 'NOIR 04 曜石香氛包装', projectId: 'noir-04-fragrance-packaging' },
  { src: galleryChromeRibbon, title: '液态镀铬曲面视觉研究', projectId: 'solstice-fluid-campaign' },
  { src: workVinylSleeve, title: 'ECHOES 独立厂牌黑胶视觉', projectId: 'echoes-vinyl-archive' },
  { src: workMonolithType, title: 'MONOLITH 当代字体双年展', projectId: 'monolith-exhibition-press' },
  { src: workSpatialBillboard, title: 'FLUX 美术馆光影灯箱战役', projectId: 'flux-spatial-campaign' },
  { src: galleryLunarGlass, title: 'LUNAR 极简光柱空间视觉', projectId: 'lunar-glass-exhibition' },
  { src: workSolsticeFashion, title: 'SOLSTICE 液态丝绸艺术指导', projectId: 'solstice-fluid-campaign' },
];
