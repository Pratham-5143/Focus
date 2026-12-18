import { BookOpen, Moon, Settings2, Sun } from 'lucide-react'

export default function Header({ theme, onToggleTheme, onOpenSettings }) {
  return (
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Focus home">
        <span className="brand-mark"><BookOpen size={19} strokeWidth={2.2} /></span>
        <span>focus<span className="brand-period">.</span></span>
      </a>
      <nav className="topbar-actions" aria-label="Main navigation">
        <button className="icon-button" type="button" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <button className="nav-button" type="button" onClick={onOpenSettings}>
          <Settings2 size={17} />
          <span>Settings</span>
        </button>
      </nav>
    </header>
  )
}
