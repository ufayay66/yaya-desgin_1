import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useEffect } from 'react';
import { PORTFOLIO_PROJECTS, type ProjectItem } from '../data/portfolioData';
import LiquidImage from './LiquidImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onInquireScope: (category: string) => void;
}

export default function ProjectModal({
  project,
  onClose,
  onSelectProject,
  onInquireScope,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const currentIndex = PORTFOLIO_PROJECTS.findIndex((p) => p.id === project.id);
  const prevProject =
    PORTFOLIO_PROJECTS[(currentIndex - 1 + PORTFOLIO_PROJECTS.length) % PORTFOLIO_PROJECTS.length];
  const nextProject = PORTFOLIO_PROJECTS[(currentIndex + 1) % PORTFOLIO_PROJECTS.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#050505]/90 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0C0D12] border border-[#CFD8FE]/20 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#0C0D12]/95 backdrop-blur-md border-b border-[#CFD8FE]/10">
          <div className="flex items-center gap-2 text-xs text-[#9BA1B8]">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.client}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
          </div>

          <button
            type="button"
            aria-label="关闭案例详情"
            onClick={onClose}
            className="inline-flex items-center justify-center w-10 h-10 rounded-none border border-[#CFD8FE]/15 text-[#F4F5FA] hover:bg-[#CFD8FE] hover:text-[#050505] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hero Media with Bespoke Shader Interaction */}
        <div className="border-b border-[#CFD8FE]/10">
          <LiquidImage
            key={project.id}
            src={project.image}
            alt={project.imageAlt}
            title={project.title}
            mode={project.interactionMode}
            aspectClass="aspect-[16/9]"
            className="rounded-none"
            showCursorTag={false}
          />
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-10 space-y-8">
          <div>
            <h2
              id="modal-project-title"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F5FA] mb-3"
            >
              {project.title}
            </h2>
            <p className="text-base text-[#9BA1B8] leading-relaxed max-w-2xl">
              {project.summary}
            </p>
          </div>

          {/* 3-Column Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#CFD8FE]/10">
            {project.metrics.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p className="font-mono text-2xl font-semibold text-[#CFD8FE] tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs text-[#9BA1B8]">{metric.label}</p>
              </div>
            ))}
          </div>

          {/* Challenge & Craft Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold text-[#F4F5FA]">
                项目背景与挑战
              </h3>
              <p className="text-sm text-[#9BA1B8] leading-relaxed">{project.challenge}</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold text-[#F4F5FA]">
                设计方向与实现
              </h3>
              <p className="text-sm text-[#9BA1B8] leading-relaxed">{project.solution}</p>
            </div>
          </div>

          {/* Outcome & Deliverables */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#CFD8FE]/10">
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold text-[#F4F5FA]">
                量化成效
              </h3>
              <p className="text-sm text-[#CFD8FE]/90 leading-relaxed">{project.outcome}</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold text-[#F4F5FA]">
                交付清单
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4 text-sm text-[#9BA1B8]">
                {project.deliverables.map((item) => (
                  <li key={item} className="py-0.5 border-b border-[#CFD8FE]/8">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Modal Footer Controls */}
          <div className="pt-6 border-t border-[#CFD8FE]/12 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectProject(prevProject)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#9BA1B8] hover:text-[#F4F5FA] border border-[#CFD8FE]/12 rounded-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>上一个</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectProject(nextProject)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#9BA1B8] hover:text-[#F4F5FA] border border-[#CFD8FE]/12 rounded-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE]"
              >
                <span>下一个</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onInquireScope(project.category)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#CFD8FE] text-[#050505] rounded-none hover:bg-[#E2E8FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE]"
            >
              <span>联系我</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
