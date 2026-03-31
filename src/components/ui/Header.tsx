import React, { useState } from 'react'
import ImportModal from '../ImportModal'

const LogoMark: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
    <rect x="2" y="7" width="8" height="12" rx="2.5" fill="#4ECA8B" fillOpacity="0.85" />
    <rect x="16" y="7" width="8" height="12" rx="2.5" fill="#5B8DEF" fillOpacity="0.85" />
    <path d="M10 13 L16 13" stroke="#FF8C42" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="13" cy="13" r="2" fill="#FF8C42" />
  </svg>
)

const Header: React.FC = () => {
  const [showImport, setShowImport] = useState(false)

  return (
    <>
      <header className="h-12 flex items-center justify-between px-5 border-b border-af-border bg-af-surface flex-shrink-0 z-20 select-none">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <LogoMark />
          <div className="flex items-baseline gap-2.5">
            <span className="font-display font-bold text-af-text text-base tracking-tight leading-none">
              AlloyFlow
            </span>
            <span className="font-mono text-af-text-3 text-[10px] leading-none">v0.1</span>
          </div>
          <div className="w-px h-4 bg-af-border mx-0.5" />
          <span className="text-af-text-3 text-xs font-sans">Pipeline Builder</span>
        </div>

        {/* Pipeline label */}
        <div className="flex items-center gap-2">
          <span className="text-af-text-3 text-xs font-mono">Untitled Pipeline</span>
          <div className="w-1.5 h-1.5 rounded-full bg-af-border-bright" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImport(true)}
            className="h-7 px-3 rounded-md text-xs font-sans text-af-text-2 border border-af-border hover:border-af-border-bright hover:text-af-text bg-transparent transition-all duration-150"
            title="Import an Alloy River config"
          >
            Import
          </button>
          <button className="h-7 px-3 rounded-md text-xs font-sans text-af-text-2 border border-af-border hover:border-af-border-bright hover:text-af-text bg-transparent transition-all duration-150">
            Export
          </button>
          <div className="w-px h-4 bg-af-border" />
          <button
            className="h-7 px-4 rounded-md text-xs font-sans font-semibold text-white transition-all duration-150 hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #FF8C42, #FF6B1A)' }}
          >
            Generate Config
          </button>
        </div>
      </header>

      {/* Import modal — rendered via portal, above everything */}
      {showImport && (
        <ImportModal onClose={() => setShowImport(false)} />
      )}
    </>
  )
}

export default Header
