import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { PORTFOLIO_PROJECTS, type ProjectCategory, type ProjectItem } from '../data/portfolioData';
import LiquidImage from './LiquidImage';

interface WorkBentoProps {
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: ProjectCategory[] = [
  '全部',
  '平面与海报',
  '包装设计',
  '品牌识别',
  '艺术指导',
];

function ProjectPlate({
  project,
  aspectClass,
  onSelectProject,
}: {
  project: ProjectItem;
  aspectClass: string;
  onSelectProject: (project: ProjectItem) => void;
}) {
  return (
    <article className="group">
      <button
        type="button"
        onClick={() => onSelectProject(project)}
        className="w-full text-left block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505] rounded-none"
      >
        <LiquidImage
          src={project.image}
          alt={project.imageAlt}
          title={project.title}
          mode={project.interactionMode}
          cursorLabel={`${project.interactionLabel} · 查看案例`}
          aspectClass={aspectClass}
        />

        <div className="pt-3.5 space-y-1">
          <p className="font-mono text-[11px] tracking-[0.06em] text-[#7D849E] tabular-nums">
            {project.category} · {project.year}
          </p>
          <h3 className="font-display text-base sm:text-[17px] font-medium tracking-tight leading-snug text-[#F4F5FA] group-hover:text-[#CFD8FE] transition-colors duration-200">
            {project.title}
          </h3>
        </div>
      </button>
    </article>
  );
}

export default function WorkBento({ onSelectProject }: WorkBentoProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('全部');

  const isAllView = activeCategory === '全部';
  const filteredProjects = isAllView
    ? PORTFOLIO_PROJECTS
    : PORTFOLIO_PROJECTS.filter((project) => project.category === activeCategory);

  const countLabel = String(filteredProjects.length).padStart(2, '0');

  // Map the 7 curated visual works to the exact 4-column magazine spread slots:
  // Row 1: Col 1 compact (NOIR 04) | Col 2 empty | Col 3-4 wide (形序之间 16:9)
  // Row 2: Col 1 portrait (MONOLITH) | Col 2 taller portrait (ECHOES) | Col 3 open space | Col 4 compact (SOLSTICE)
  // Row 3: Col 1 petite miniature (LUNAR) | Col 2 empty | Col 3-4 wide closing plate (FLUX 16:9)
  const posterWide = PORTFOLIO_PROJECTS[0];
  const fragranceCompact = PORTFOLIO_PROJECTS[1];
  const monolithPortrait = PORTFOLIO_PROJECTS[2];
  const vinylTall = PORTFOLIO_PROJECTS[3];
  const solsticeCompact = PORTFOLIO_PROJECTS[4];
  const fluxWide = PORTFOLIO_PROJECTS[5];
  const lunarMini = PORTFOLIO_PROJECTS[6];

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="pt-24 lg:pt-36 pb-36 lg:pb-52 px-6 sm:px-12 lg:px-20 xl:px-28 max-w-[1440px] mx-auto"
    >
      {/* Minimal Architectural Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 mb-16 lg:mb-24 border-b border-[#CFD8FE]/14">
        <div className="flex items-baseline gap-3 sm:gap-5 flex-wrap">
          <h2
            id="work-heading"
            className="font-display text-4xl sm:text-6xl lg:text-[64px] font-semibold tracking-[-0.03em] leading-[1.02] text-[#F4F5FA]"
          >
            精选作品
          </h2>
          <span
            aria-label={`共 ${filteredProjects.length} 组作品`}
            className="font-mono text-2xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[#CFD8FE] tabular-nums"
          >
            ({countLabel})
          </span>
        </div>

        {/* Clean Discipline Filter Tabs */}
        <div
          role="tablist"
          aria-label="按视觉领域筛选作品"
          className="flex flex-wrap items-center gap-x-6 gap-y-2.5"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative pb-1.5 text-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none ${
                  isActive
                    ? 'text-[#F4F5FA] font-medium'
                    : 'text-[#9BA1B8] hover:text-[#CFD8FE]'
                }`}
              >
                <span>{category}</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#CFD8FE] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Magazine Editorial 4-Column Asymmetric Matrix (matching reference rhythm & open negative space) */}
      <div>
        {isAllView ? (
          <div className="space-y-20 lg:space-y-28">
            {/* Row 1: Col 1 Compact Landscape | Col 2 Empty Whitespace | Cols 3–4 Wide Feature */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-7 gap-y-16 items-start">
              <div className="lg:col-span-1 lg:col-start-1">
                <ProjectPlate
                  project={fragranceCompact}
                  aspectClass="aspect-[4/3]"
                  onSelectProject={onSelectProject}
                />
              </div>

              <div className="md:col-span-2 lg:col-span-2 lg:col-start-3">
                <ProjectPlate
                  project={posterWide}
                  aspectClass="aspect-[16/9]"
                  onSelectProject={onSelectProject}
                />
              </div>
            </div>

            {/* Row 2: Col 1 Portrait | Col 2 Taller Portrait | Col 3 Open Space + Floating CTA | Col 4 Compact Landscape */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-7 gap-y-16 items-start">
              <div className="lg:col-span-1 lg:col-start-1">
                <ProjectPlate
                  project={monolithPortrait}
                  aspectClass="aspect-[4/5]"
                  onSelectProject={onSelectProject}
                />
              </div>

              <div className="lg:col-span-1 lg:col-start-2">
                <ProjectPlate
                  project={vinylTall}
                  aspectClass="aspect-[4/5]"
                  onSelectProject={onSelectProject}
                />
              </div>

              <div className="lg:col-span-1 lg:col-start-4">
                <ProjectPlate
                  project={solsticeCompact}
                  aspectClass="aspect-[4/3]"
                  onSelectProject={onSelectProject}
                />
              </div>
            </div>

            {/* Row 3: Col 1 Petite Miniature Plate | Col 2 Empty Whitespace | Cols 3–4 Wide Right Plate */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-7 gap-y-16 items-start">
              <div className="lg:col-span-1 lg:col-start-1 max-w-[210px] sm:max-w-[230px] lg:max-w-[72%]">
                <ProjectPlate
                  project={lunarMini}
                  aspectClass="aspect-[4/3]"
                  onSelectProject={onSelectProject}
                />
              </div>

              <div className="md:col-span-2 lg:col-span-2 lg:col-start-3">
                <ProjectPlate
                  project={fluxWide}
                  aspectClass="aspect-[16/9]"
                  onSelectProject={onSelectProject}
                />
              </div>
            </div>
          </div>
        ) : (
          /* Filtered View: Clean 4-column magazine spread with open negative space & reset trigger */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-7 gap-y-16 items-start">
            {filteredProjects.map((project, idx) => (
              <div
                key={project.id}
                className={
                  project.aspect === 'wide'
                    ? 'sm:col-span-2 lg:col-span-2'
                    : idx === 1
                    ? 'lg:col-span-1 lg:col-start-3'
                    : 'lg:col-span-1'
                }
              >
                <ProjectPlate
                  project={project}
                  aspectClass={project.aspect === 'wide' ? 'aspect-[16/9]' : 'aspect-[4/5]'}
                  onSelectProject={onSelectProject}
                />
              </div>
            ))}

            <div className="lg:col-span-1 flex items-center lg:justify-center lg:pt-24">
              <button
                type="button"
                onClick={() => setActiveCategory('全部')}
                className="group inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.18em] text-[#B8C0D9] hover:text-[#CFD8FE] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#CFD8FE] rounded-none"
              >
                <span>返回全部</span>
                <ArrowRight
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[#CFD8FE] transition-transform duration-200 group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
