import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onStartProject: () => void;
}

const NAV_LINKS = [
  { label: '作品', href: '#work' },
  { label: '能力', href: '#capabilities' },
  { label: '关于', href: '#about' },
  { label: '联系', href: '#contact' },
];

export default function Header({ onStartProject }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 bg-[#050505]/75 backdrop-blur-md border-b border-[#CFD8FE]/10">
      <div className="max-w-[1440px] mx-auto h-full px-6 sm:px-12 lg:px-20 xl:px-28 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#F4F5FA] hover:text-[#CFD8FE] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none"
        >
          Yaya Design
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#9BA1B8]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-[#F4F5FA] transition-colors duration-150 whitespace-nowrap shrink-0 after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#CFD8FE] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] rounded-none"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartProject}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#CFD8FE] text-[#050505] rounded-none hover:bg-[#E2E8FF] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
          >
            发起合作
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-none border border-[#CFD8FE]/15 text-[#F4F5FA] hover:border-[#CFD8FE]/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFD8FE]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#08090D] border-b border-[#CFD8FE]/12 px-6 py-5 space-y-3">
          <nav aria-label="移动端导航" className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="py-2.5 text-base font-medium text-[#CFD8FE] hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartProject();
            }}
            className="w-full py-3 px-4 text-sm font-semibold bg-[#CFD8FE] text-[#050505] rounded-none hover:bg-[#E2E8FF] transition-colors cursor-pointer"
          >
            发起合作
          </button>
        </div>
      )}
    </header>
  );
}
