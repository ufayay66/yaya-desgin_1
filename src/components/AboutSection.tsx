import { Check } from 'lucide-react';
import { type MouseEvent, useRef, useState } from 'react';
import aboutYayaPortrait from '../assets/images/about_yaya_portrait_1794541284532.jpg';
import LiquidImage from './LiquidImage';

interface FocusKeyword {
  id: string;
  index: string;
  keyword: string;
  note: string;
}

const STUDIO_KEYWORDS: FocusKeyword[] = [
  { id: 'identity', index: '品牌识别', keyword: '品牌识别', note: '周期 4–6 周 · 含标志、字体与规范手册' },
  { id: 'poster', index: '展览海报', keyword: '展览海报', note: '周期 2–3 周 · 含主视觉与印前打样' },
  { id: 'packaging', index: '实体包装', keyword: '实体包装', note: '周期 3–5 周 · 含盒型结构与工艺落地' },
  { id: 'interactive', index: '实时交互', keyword: '实时交互', note: '周期 3–6 周 · 含 WebGL 动效与前端交付' },
];

export default function AboutSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [overPortrait, setOverPortrait] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);

  const activeId = hoveredId ?? selectedId;
  const activeItem = activeId
    ? STUDIO_KEYWORDS.find((item) => item.id === activeId) ?? null
    : null;

  const isReadingFocus = hoveredId !== null;
  const showAperture = cursorActive && !overPortrait;

  const handleSectionMove = (event: MouseEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    el.style.setProperty('--ax', `${px.toFixed(1)}px`);
    el.style.setProperty('--ay', `${py.toFixed(1)}px`);
    if (!cursorActive) setCursorActive(true);
  };

  const handleSectionLeave = () => {
    setCursorActive(false);
    setOverPortrait(false);
  };

  const handlePortraitMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = portraitWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setTilt({
      rx: -ny * 5.5,
      ry: nx * 5.5,
    });
    if (!overPortrait) setOverPortrait(true);
  };

  const handlePortraitLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    setOverPortrait(false);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ufayay@gmail.com');
    } catch {
      // Clipboard fallback ignored gracefully
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const renderKeyword = (id: string) => {
    const item = STUDIO_KEYWORDS.find((entry) => entry.id === id);
    if (!item) return null;
    const isCurrent = activeId === id;

    return (
      <button
        type="button"
        onMouseEnter={() => setHoveredId(id)}
        onMouseLeave={() => setHoveredId(null)}
        onFocus={() => setHoveredId(id)}
        onBlur={() => setHoveredId(null)}
        onClick={() => setSelectedId((prev) => (prev === id ? null : id))}
        aria-pressed={selectedId === id}
        className={`relative inline-flex items-baseline mx-0.5 pb-0.5 font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#CFD8FE] rounded-none ${
          isCurrent ? 'text-[#CFD8FE]' : 'text-[#F4F5FA] hover:text-[#CFD8FE]'
        }`}
      >
        <span>{item.keyword}</span>
        <span
          aria-hidden="true"
          className={`absolute left-0 right-0 bottom-0 h-[1px] transition-colors duration-300 ${
            isCurrent ? 'bg-[#CFD8FE]' : 'bg-[#CFD8FE]/30'
          }`}
        />
      </button>
    );
  };

  const renderWatermark = (wireframe: boolean) => (
    <div className="w-full h-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28 flex items-end justify-end pb-32 sm:pb-36 lg:pb-64">
      <div
        className={`font-[family-name:var(--font-brand)] font-bold tracking-[-0.04em] text-[clamp(5rem,12.5vw,12rem)] leading-[0.88] text-left select-none lg:w-[58%] ${
          wireframe ? '' : 'text-[#CFD8FE]/[0.03]'
        }`}
        style={
          wireframe
            ? {
                color: 'transparent',
                WebkitTextStroke: '1px rgba(207, 216, 254, 0.36)',
              }
            : undefined
        }
      >
        <span className="block">Yaya</span>
        <span className="block">Design</span>
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      onMouseMove={handleSectionMove}
      onMouseLeave={handleSectionLeave}
      className="relative overflow-hidden bg-[#050505] py-32 lg:py-48"
    >
      {/* Base architectural ghost watermark positioned in the lower-right editorial space */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {renderWatermark(false)}
      </div>

      {/* Razor-sharp wireframe watermark revealed strictly inside the geometric optical aperture */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden transition-opacity duration-200"
        style={{
          opacity: showAperture ? 1 : 0,
          clipPath:
            'inset(calc(var(--ay, 50%) - 74px) calc(100% - var(--ax, 50%) - 140px) calc(100% - var(--ay, 50%) - 74px) calc(var(--ax, 50%) - 140px))',
        }}
      >
        {renderWatermark(true)}
      </div>

      {/* Crisp 1px Swiss architectural drafting hairlines + sharp corner-tick aperture */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
          showAperture ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Horizontal 1px drafting rule */}
        <div
          className="absolute left-0 right-0 h-px bg-[#CFD8FE]/[0.07]"
          style={{ top: 'var(--ay, 50%)' }}
        />
        {/* Vertical 1px drafting rule */}
        <div
          className="absolute top-0 bottom-0 w-px bg-[#CFD8FE]/[0.07]"
          style={{ left: 'var(--ax, 50%)' }}
        />
        {/* Crisp sharp-edged viewfinder aperture with 4 corner crop ticks (zero glow) */}
        <div
          className="absolute w-[280px] h-[148px] -translate-x-1/2 -translate-y-1/2 border border-[#CFD8FE]/[0.1]"
          style={{ left: 'var(--ax, 50%)', top: 'var(--ay, 50%)' }}
        >
          <span className="absolute -top-px -left-px w-2.5 h-2.5 border-t border-l border-[#CFD8FE]/65" />
          <span className="absolute -top-px -right-px w-2.5 h-2.5 border-t border-r border-[#CFD8FE]/65" />
          <span className="absolute -bottom-px -left-px w-2.5 h-2.5 border-b border-l border-[#CFD8FE]/65" />
          <span className="absolute -bottom-px -right-px w-2.5 h-2.5 border-b border-r border-[#CFD8FE]/65" />
        </div>
      </div>

      {/* Magazine Page Frame */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28">
        {/* Top Magazine Folio Running Head */}
        <div className="border-t border-dotted border-[#CFD8FE]/35 pt-5 mb-20 lg:mb-32 grid grid-cols-2 sm:grid-cols-3 items-center font-mono text-[11px] tracking-[0.18em] text-[#7D849E]">
          <span className="text-[#CFD8FE]">03 / 关于我</span>
          <span className="hidden sm:block text-center text-[#646A82]">
            YAYA DESIGN · MONOGRAPH
          </span>
          <span className="text-right tabular-nums">中国 · 杭州</span>
        </div>

        {/* High-Whitespace Editorial Magazine Spread:
            Cols 1–4: Restrained Portrait Plate
            Cols 5–7: Three full columns of open architectural negative space
            Cols 8–12: Narrow-measure poetic bio aligned flush top & bottom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-16 lg:gap-x-8 items-stretch">
          {/* Left Plate (Cols 1–4) */}
          <div className="lg:col-span-4 lg:col-start-1 flex flex-col justify-between gap-4">
            <div
              ref={portraitWrapRef}
              onMouseEnter={() => setOverPortrait(true)}
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              style={{ perspective: '1100px' }}
              className="relative"
            >
              <div
                className="group relative transition-transform duration-300 ease-out will-change-transform"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <LiquidImage
                  src={aboutYayaPortrait}
                  alt="Yaya Design 创意总监在极简暗调建筑设计工作室中的纪实肖像"
                  title="Yaya Design"
                  mode="darkroom-scan"
                  aspectClass="aspect-[3/4]"
                  cursorLabel="2.5D 暗房景深 · 点击快门"
                />

                {/* Minimal corner crop ticks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1.5 -left-1.5 w-2.5 h-2.5 border-t border-l border-[#CFD8FE]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 border-b border-r border-[#CFD8FE]/55"
                />
              </div>
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-[#7D849E] pt-1">
              <span>FIG. 01 — 工作室肖像</span>
              <span className="tabular-nums">EST. 2020</span>
            </div>
          </div>

          {/* Right Narrow Magazine Essay Column (Cols 8–12, leaving Cols 5–7 purely open!) */}
          <div className="lg:col-span-5 lg:col-start-8 flex flex-col justify-between gap-16">
            {/* Airy Pull-Headline + Single Poetic Editorial Paragraph */}
            <div className="space-y-12 lg:space-y-14">
              <div className="space-y-3">
                <h2
                  id="about-heading"
                  className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.1] text-[#F4F5FA]"
                >
                  你好，我是 <span className="text-[#CFD8FE]">Yaya</span>。
                </h2>
                <p className="font-mono text-xs tracking-[0.16em] text-[#7D849E]">
                  独立视觉设计师 · 创意指导
                </p>
              </div>

              <p className="text-lg sm:text-[20px] font-display font-normal leading-[2.05] tracking-[-0.005em] text-[#C8CEE3]">
                <span
                  className={`transition-opacity duration-300 ${
                    isReadingFocus ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  现居杭州，六年独立设计实践。长期专注
                </span>
                {renderKeyword('identity')}
                <span
                  className={`transition-opacity duration-300 ${
                    isReadingFocus ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  、
                </span>
                {renderKeyword('poster')}
                <span
                  className={`transition-opacity duration-300 ${
                    isReadingFocus ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  、
                </span>
                {renderKeyword('packaging')}
                <span
                  className={`transition-opacity duration-300 ${
                    isReadingFocus ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  与
                </span>
                {renderKeyword('interactive')}
                <span
                  className={`transition-opacity duration-300 ${
                    isReadingFocus ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  ，在克制的秩序与留白里，雕刻历久弥新的视觉表达。
                </span>
              </p>
            </div>

            {/* Quiet Magazine Colophon Footnote (flush with left photo caption baseline) */}
            <div className="pt-6 border-t border-dotted border-[#CFD8FE]/30 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3 font-mono text-xs">
                <span className="text-[#CFD8FE] shrink-0">
                  {activeItem ? activeItem.index : '合作方式'}
                </span>
                <span className="text-[#9BA1B8]">
                  {activeItem ? activeItem.note : '支持远程及驻场 · 邮件 24h 内回复'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="group inline-flex items-center gap-1.5 text-xs font-mono tracking-wider text-[#B8C0D9] hover:text-[#CFD8FE] transition-colors cursor-pointer self-start sm:self-auto focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#CFD8FE] rounded-none"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#CFD8FE]" aria-hidden="true" />
                    <span className="text-[#CFD8FE]">已复制邮箱</span>
                  </>
                ) : (
                  <span className="border-b border-dotted border-[#CFD8FE]/35 group-hover:border-[#CFD8FE]">
                    ufayay@gmail.com
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
