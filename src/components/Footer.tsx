import { ArrowUp, Check, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import WarpMarquee from './WarpMarquee';

interface FooterProps {
  preselectedScope?: string;
}

const NAV_ITEMS = [
  { label: '首页', href: '#top' },
  { label: '精选作品', href: '#work' },
  { label: '专业能力', href: '#capabilities' },
  { label: '关于工作室', href: '#about' },
];

const SOCIAL_ITEMS = [
  { label: '微信工作室号', handle: 'YayaDesign_Studio' },
  { label: '小红书', handle: '@YayaDesign' },
  { label: 'Behance', handle: 'behance.net/yayadesign' },
  { label: 'Instagram', handle: '@yaya.design' },
];

interface CareSymbol {
  id: string;
  label: string;
}

const CARE_SYMBOLS: CareSymbol[] = [
  { id: 'orig', label: '原创品牌架构' },
  { id: 'notpl', label: '拒绝模板套用' },
  { id: 'fps', label: '60fps 丝滑交互' },
  { id: 'pixel', label: '像素级精细排版' },
  { id: 'bespoke', label: '定制视觉与代码' },
  { id: 'care', label: '全流程亲自打磨' },
];

function CareSymbolIcon({ id }: { id: string }) {
  switch (id) {
    case 'orig':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="14" cy="14" r="10.5" />
          <path d="M10.5 18.5L14 9.5L17.5 18.5M11.6 15.8H16.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'notpl':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="14" cy="14" r="9.5" />
          <path d="M5 6.5L23 21.5M23 6.5L5 21.5" strokeLinecap="round" />
        </svg>
      );
    case 'fps':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4.5 9.5L6.8 21.5H21.2L23.5 9.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 12C7.5 10.6 9.5 13.4 11.5 12C13.5 10.6 15.5 13.4 17.5 12C19.5 10.6 21 12.8 22.5 12" strokeLinecap="round" />
          <text
            x="14"
            y="19.3"
            textAnchor="middle"
            fill="currentColor"
            stroke="none"
            fontSize="7.2"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            60
          </text>
        </svg>
      );
    case 'pixel':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M8 10.5H20.5L22.5 21.5H5.5C5.8 16.5 9.2 14.5 14 14.5H21" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="13.5" cy="18" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'bespoke':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path
            d="M10.5 6.5L6 9.2L7.8 13.2L10 12.2V21.5H18V12.2L20.2 13.2L22 9.2L17.5 6.5C16.5 8 11.5 8 10.5 6.5Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="14" cy="14" r="10.5" />
          <path d="M10.5 10L14 14.5L17.5 10M14 14.5V19" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

function getShanghaiTime(): string {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Shanghai',
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export default function Footer({ preselectedScope }: FooterProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reversed, setReversed] = useState(false);
  const [hoveredCare, setHoveredCare] = useState<string | null>(null);
  const [localTime, setLocalTime] = useState(() => getShanghaiTime());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(getShanghaiTime());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCopy = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback ignored gracefully
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const mailtoSubject = preselectedScope
    ? `项目合作咨询 — ${preselectedScope}`
    : '项目合作咨询 — Yaya Design';

  const activeCareNote =
    CARE_SYMBOLS.find((item) => item.id === hoveredCare)?.label ?? null;

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-[#050505] text-[#CFD8FE] pt-10 pb-8 border-t border-[#CFD8FE]/10"
    >
      <div className="relative z-10">
        {/* Top Thick Solid Accent Bar */}
        <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28">
          <div className="w-full h-5 sm:h-6 bg-[#CFD8FE]/75" aria-hidden="true" />
        </div>

        {/* Upper 3-Column Links / Connect / Contact Matrix */}
        <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28 pt-8 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Column 1: Links */}
            <div className="lg:col-span-4 space-y-3">
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#7D849E]">
                导航
              </p>
              <nav aria-label="页脚导航" className="flex flex-col items-start gap-2">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="group relative inline-flex items-center text-sm sm:text-base font-medium text-[#B8C0D9] hover:text-[#CFD8FE] transition-all duration-150 hover:translate-x-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none"
                  >
                    <span>{item.label}</span>
                  </a>
                ))}
              </nav>
            </div>

            {/* Column 2: Connect */}
            <div className="lg:col-span-5 space-y-3">
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#7D849E]">
                社交
              </p>
              <div className="flex flex-col items-start gap-2">
                {SOCIAL_ITEMS.map((item) => {
                  const isCopied = copiedId === item.label;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleCopy(item.handle, item.label)}
                      className="group inline-flex items-center gap-3 text-sm sm:text-base font-medium text-[#B8C0D9] hover:text-[#CFD8FE] transition-all duration-150 hover:translate-x-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none"
                    >
                      <span>{item.label}</span>
                      <span
                        className={`text-xs font-mono transition-opacity duration-150 ${
                          isCopied
                            ? 'opacity-100 text-[#CFD8FE]'
                            : 'opacity-0 group-hover:opacity-70 text-[#7D849E]'
                        }`}
                      >
                        {isCopied ? '已复制' : item.handle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 3: Bottom-Aligned Contact (exact reference alignment) */}
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col justify-end lg:items-end space-y-2.5">
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#7D849E]">
                联系{preselectedScope ? ` · ${preselectedScope}` : ''}
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  id="contact-email"
                  type="button"
                  onClick={() => handleCopy('ufayay@gmail.com', 'email')}
                  className="text-lg sm:text-xl font-medium text-[#CFD8FE]/90 hover:text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none scroll-mt-24"
                >
                  {copiedId === 'email' ? (
                    <span className="inline-flex items-center gap-1.5 text-[#CFD8FE]">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      邮箱已复制
                    </span>
                  ) : (
                    'ufayay@gmail.com'
                  )}
                </button>
                <a
                  href={`mailto:ufayay@gmail.com?subject=${encodeURIComponent(mailtoSubject)}`}
                  aria-label="发送合作邮件"
                  title="发送合作邮件"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-none text-[#9BA1B8] hover:text-[#050505] hover:bg-[#CFD8FE] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE]"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Crisp Dotted Hairline Divider */}
        <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28">
          <div className="w-full border-t border-dotted border-[#CFD8FE]/35" aria-hidden="true" />
        </div>

        {/* Oversized Full-Bleed Infinite Wordmark Marquee with Hero WarpText glass-lens hover effect */}
        <WarpMarquee
          text="Yaya Design"
          sup="®"
          color="#CFD8FE"
          reversed={reversed}
          onToggleReverse={() => setReversed((prev) => !prev)}
          className="h-[175px] sm:h-[235px] lg:h-[275px]"
        />

        {/* Centered Garment Care-Label Style Studio Stamp */}
        <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28 pt-2 pb-16 sm:pb-20 flex flex-col items-center text-center">
          <div className="space-y-1 text-base sm:text-lg font-medium tracking-wide text-[#B8C0D9]/90 leading-snug">
            <p>匠心手作</p>
            <p className="font-mono tracking-[0.08em] text-[#CFD8FE]">100% 专注细节</p>
          </div>

          {/* Interactive 6-Icon Swiss Care-Label Row */}
          <div
            className="flex items-center justify-center gap-3 sm:gap-3.5 my-4 text-[#B8C0D9]/85"
            onMouseLeave={() => setHoveredCare(null)}
          >
            {CARE_SYMBOLS.map((symbol) => {
              const isActive = hoveredCare === symbol.id;
              return (
                <button
                  key={symbol.id}
                  type="button"
                  aria-label={symbol.label}
                  onMouseEnter={() => setHoveredCare(symbol.id)}
                  onFocus={() => setHoveredCare(symbol.id)}
                  onBlur={() => setHoveredCare(null)}
                  className={`p-1 rounded-none transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] ${
                    isActive
                      ? 'text-[#CFD8FE] scale-115'
                      : 'text-[#B8C0D9]/80 hover:text-[#CFD8FE]'
                  }`}
                >
                  <CareSymbolIcon id={symbol.id} />
                </button>
              );
            })}
          </div>

          {/* Reserved single-line micro feedback when hovering care icons */}
          <p className="h-5 text-xs font-mono tracking-wider text-[#CFD8FE] transition-opacity duration-150 mb-1">
            {activeCareNote ?? ''}
          </p>

          <div className="space-y-1 text-base sm:text-lg font-medium tracking-wide text-[#B8C0D9]/90 leading-snug">
            <p>设计与工程出品</p>
            <p>独立创作于</p>
            <p className="text-[#CFD8FE]">中国 · 杭州</p>
          </div>
        </div>

        {/* Bottom 3-Zone Utility Bar (exact reference structure) */}
        <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 text-xs text-[#7D849E]">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span>中国 · 杭州</span>
              <span aria-hidden="true">·</span>
              <span>{localTime}</span>
            </div>

            <div className="sm:text-center">
              ©2026 Yaya Design 版权所有
            </div>

            <div className="sm:flex sm:justify-end">
              <button
                type="button"
                onClick={handleBackToTop}
                className="group inline-flex items-center gap-2 text-xs font-medium text-[#CFD8FE] hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none"
              >
                <span>回到顶部</span>
                <ArrowUp
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
