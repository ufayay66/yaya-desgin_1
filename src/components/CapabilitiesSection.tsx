import { ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { STUDIO_METRICS } from '../data/portfolioData';

interface CollaboratorEntry {
  index: string;
  name: string;
  scope: string;
  year: string;
  note: string;
}

const STUDIO_PARTNERS: CollaboratorEntry[] = [
  {
    index: '01',
    name: '苏黎世平面艺术馆',
    scope: '展览海报与导视',
    year: '2026',
    note: '「从巨幅丝网印海报到展厅空间节奏，克制而充满秩序感。」',
  },
  {
    index: '02',
    name: 'NOIR 香氛实验室',
    scope: '包装与视觉识别',
    year: '2026',
    note: '「曜石系列在巴黎与上海买手店陈列首周，便成为全场焦点。」',
  },
  {
    index: '03',
    name: 'Kunsthalle 艺术空间',
    scope: '双年展画册装帧',
    year: '2026',
    note: '「3,500 册首版精装专著在开幕 11 天内全部售罄。」',
  },
  {
    index: '04',
    name: 'Echoes 声音厂牌',
    scope: '黑胶视觉系统',
    year: '2025',
    note: '「烫银声纹封套与烟熏冰蓝彩胶，让实体发行成为收藏品。」',
  },
  {
    index: '05',
    name: 'Maison Nocturne 时装屋',
    scope: '季度艺术指导',
    year: '2025',
    note: '「以液态丝绸光影重构高定数字型录，沙龙预约提升 84%。」',
  },
  {
    index: '06',
    name: 'Flux 当代美术馆',
    scope: '空间灯箱战役',
    year: '2025',
    note: '「将建筑走廊化作极简光影剧场，刷新开馆季预约纪录。」',
  },
];

interface ParsedMetric {
  index: string;
  label: string;
  rawValue: string;
  target: number;
  suffix: string;
  detail: string;
  barWidth: number;
}

const METRIC_META: Record<string, { detail: string; barWidth: number }> = {
  已交付视觉作品: { detail: '涵盖海报、包装、品牌与数字全案', barWidth: 88 },
  国际设计奖项: { detail: 'TDC · Red Dot · Awwwards 等国际认可', barWidth: 74 },
  客户持续合作率: { detail: '跨季度长期视觉顾问与年度战役合作', barWidth: 98 },
  独立执业年限: { detail: '立足杭州，面向全球文化与先锋品牌', barWidth: 68 },
};

const PARSED_METRICS: ParsedMetric[] = STUDIO_METRICS.map((metric, i) => {
  const match = metric.value.match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : 0;
  const suffix = match ? match[2] : '';
  const extra = METRIC_META[metric.label] ?? { detail: '专注高完成度视觉系统交付', barWidth: 80 };
  return {
    index: String(i + 1).padStart(2, '0'),
    label: metric.label,
    rawValue: metric.value,
    target,
    suffix,
    detail: extra.detail,
    barWidth: extra.barWidth,
  };
});

function StudioMetricCard({
  metric,
  isDimmed,
  isActive,
  hasEntered,
  onActivate,
  onDeactivate,
  onTogglePin,
}: {
  metric: ParsedMetric;
  isDimmed: boolean;
  isActive: boolean;
  hasEntered: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onTogglePin: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [displayNum, setDisplayNum] = useState<number>(metric.target);
  const rafRef = useRef<number>(0);

  const runCounterAnimation = useCallback(
    (fromValue: number, durationMs: number) => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ) {
        setDisplayNum(metric.target);
        return;
      }

      window.cancelAnimationFrame(rafRef.current);
      const start = performance.now();
      const target = metric.target;

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        // Smooth cubic ease-out
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(fromValue + (target - fromValue) * eased);
        setDisplayNum(current);
        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          setDisplayNum(target);
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [metric.target]
  );

  // Count up cleanly when scrolled into view
  useEffect(() => {
    if (!hasEntered) return;
    runCounterAnimation(0, 780);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [hasEntered, runCounterAnimation]);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    handlePointerMove(e);
    onActivate();
    // Subtle kinetic roll from ~65% to target on hover
    const startFrom = Math.max(0, Math.floor(metric.target * 0.6));
    runCounterAnimation(startFrom, 420);
  };

  const handleClick = () => {
    onTogglePin();
    runCounterAnimation(0, 520);
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={onDeactivate}
      onFocus={onActivate}
      onBlur={onDeactivate}
      onClick={handleClick}
      aria-pressed={isActive}
      className={`group relative text-left flex flex-col justify-between min-h-[196px] sm:min-h-[216px] px-6 sm:px-7 py-7 sm:py-8 overflow-hidden bg-[#050505] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#CFD8FE] ${
        isDimmed ? 'opacity-45 hover:opacity-100' : 'opacity-100'
      }`}
    >
      {/* Pointer-tracking ambient spotlight */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isActive ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(280px circle at var(--mx, 50%) var(--my, 35%), rgba(207, 216, 254, 0.14), transparent 70%)',
        }}
      />

      {/* Razor-sharp top active bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#CFD8FE] origin-left transition-transform duration-300 ease-out ${
          isActive ? 'scale-x-100' : 'scale-x-0'
        }`}
      />

      {/* Top Metadata Row */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <span
          className={`font-mono text-[11px] tracking-[0.16em] tabular-nums transition-colors duration-200 ${
            isActive ? 'text-[#CFD8FE]' : 'text-[#646A82]'
          }`}
        >
          {metric.index}
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className={`w-4 h-4 transition-all duration-300 ${
            isActive
              ? 'text-[#CFD8FE] translate-x-0.5 -translate-y-0.5 opacity-100'
              : 'text-[#646A82] opacity-40'
          }`}
        />
      </div>

      {/* Sculptural Kinetic Numeral */}
      <div className="relative z-10 my-6 sm:my-7">
        <p
          className={`font-display text-5xl sm:text-[56px] xl:text-[64px] font-medium tracking-[-0.04em] leading-none tabular-nums transition-all duration-300 ${
            isActive ? 'text-[#CFD8FE] -translate-y-1' : 'text-[#F4F5FA]'
          }`}
        >
          <span>{displayNum}</span>
          {metric.suffix && (
            <span
              className={`font-mono font-normal transition-colors duration-300 ${
                metric.suffix.trim() === '年'
                  ? 'text-xl sm:text-2xl ml-1.5 text-[#CFD8FE]/85'
                  : 'text-3xl sm:text-4xl ml-0.5 text-[#CFD8FE]'
              }`}
            >
              {metric.suffix}
            </span>
          )}
        </p>
      </div>

      {/* Bottom Label + Interactive Scale Bar + Detail Reveal */}
      <div className="relative z-10 space-y-3">
        {/* Micro architectural progress hairline */}
        <div
          aria-hidden="true"
          className="w-full h-[1px] bg-[#CFD8FE]/14 overflow-hidden"
        >
          <div
            className="h-full bg-[#CFD8FE] transition-all duration-500 ease-out"
            style={{
              width: hasEntered ? `${isActive ? 100 : metric.barWidth * 0.45}%` : '0%',
              opacity: isActive ? 1 : 0.45,
            }}
          />
        </div>

        <div className="space-y-1">
          <p
            className={`text-sm font-medium tracking-tight transition-colors duration-200 ${
              isActive ? 'text-[#F4F5FA]' : 'text-[#C6CBE0]'
            }`}
          >
            {metric.label}
          </p>
          <p
            className={`text-xs leading-relaxed transition-all duration-300 ${
              isActive
                ? 'text-[#CFD8FE]/90 translate-y-0 opacity-100'
                : 'text-[#7C829B] translate-y-0.5 opacity-75'
            }`}
          >
            {metric.detail}
          </p>
        </div>
      </div>
    </button>
  );
}

export default function CapabilitiesSection() {
  const [hoveredIdx, setHoveredIdx] = useState<string | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<string | null>(null);
  const [stripEntered, setStripEntered] = useState(false);
  const [activePartnerIdx, setActivePartnerIdx] = useState<string>('01');
  const [hoveredPartnerIdx, setHoveredPartnerIdx] = useState<string | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStripEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeMetricIdx = hoveredIdx ?? pinnedIdx;
  const currentPartnerIdx = hoveredPartnerIdx ?? activePartnerIdx;
  const activePartner =
    STUDIO_PARTNERS.find((item) => item.index === currentPartnerIdx) ?? STUDIO_PARTNERS[0];

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="py-20 lg:py-28 px-6 sm:px-12 lg:px-20 xl:px-28 max-w-[1440px] mx-auto border-t border-[#CFD8FE]/10"
    >
      {/* Full-Width 4-Column Interactive Swiss Architectural Proof Strip */}
      <div
        ref={stripRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#CFD8FE]/12 mb-20 lg:mb-28"
      >
        {PARSED_METRICS.map((metric) => {
          const isActive = activeMetricIdx === metric.index;
          const isDimmed = activeMetricIdx !== null && !isActive;

          return (
            <StudioMetricCard
              key={metric.index}
              metric={metric}
              isActive={isActive}
              isDimmed={isDimmed}
              hasEntered={stripEntered}
              onActivate={() => setHoveredIdx(metric.index)}
              onDeactivate={() => setHoveredIdx((prev) => (prev === metric.index ? null : prev))}
              onTogglePin={() =>
                setPinnedIdx((prev) => (prev === metric.index ? null : metric.index))
              }
            />
          );
        })}
      </div>

      {/* Split Editorial Capabilities & Partner Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-mono text-[#CFD8FE] tracking-wider">
            02. 专业领域与合作
          </p>
          <h2
            id="capabilities-heading"
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F5FA] text-balance"
          >
            当平面秩序与实时前端工程融为一体。
          </h2>
          <p className="text-base text-[#9BA1B8] leading-relaxed">
            每个项目均由 Yaya Design 全程主导，从前期概念探索、着色器动效调校、字体排版架构直至最终生产环境上线。
          </p>
        </div>

        {/* Interactive Collaborator Roster (moved from AboutSection with identical interactions) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-[#7D849E]">
            <span>合作机构</span>
            <span className="text-[#CFD8FE] tabular-nums">
              {activePartner.index} / 06 · {activePartner.scope}
            </span>
          </div>

          <div
            className="divide-y divide-[#CFD8FE]/10 border-y border-[#CFD8FE]/12"
            onMouseLeave={() => setHoveredPartnerIdx(null)}
          >
            {STUDIO_PARTNERS.map((partner) => {
              const isActive = currentPartnerIdx === partner.index;
              const isDimmed = hoveredPartnerIdx !== null && !isActive;

              return (
                <button
                  key={partner.index}
                  type="button"
                  onMouseEnter={() => setHoveredPartnerIdx(partner.index)}
                  onFocus={() => setHoveredPartnerIdx(partner.index)}
                  onClick={() => setActivePartnerIdx(partner.index)}
                  aria-pressed={activePartnerIdx === partner.index}
                  className={`group w-full flex items-center justify-between gap-4 py-3.5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none ${
                    isDimmed ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span
                      className={`font-mono text-[11px] tabular-nums transition-colors duration-150 ${
                        isActive ? 'text-[#CFD8FE]' : 'text-[#646A82]'
                      }`}
                    >
                      {partner.index}
                    </span>
                    <span
                      className={`text-base sm:text-lg font-medium tracking-tight transition-all duration-200 truncate ${
                        isActive
                          ? 'text-[#CFD8FE] translate-x-1.5'
                          : 'text-[#B8C0D9] group-hover:text-[#CFD8FE]'
                      }`}
                    >
                      {partner.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="hidden sm:inline text-xs text-[#7D849E]">
                      {partner.scope}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#7D849E]">
                      {partner.year}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 transition-all duration-200 ${
                        isActive
                          ? 'text-[#CFD8FE] translate-x-0.5 -translate-y-0.5 opacity-100'
                          : 'text-[#646A82] opacity-40'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Single-Line Live Editorial Feedback Quote */}
          <div className="min-h-[3rem] pt-1 flex items-baseline justify-between gap-6">
            <p
              key={activePartner.index}
              className="text-sm text-[#CFD8FE]/90 leading-relaxed transition-opacity duration-200"
            >
              {activePartner.note}
            </p>
            <span className="hidden sm:inline font-mono text-[11px] tracking-[0.12em] text-[#7D849E] whitespace-nowrap shrink-0">
              — {activePartner.name}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
