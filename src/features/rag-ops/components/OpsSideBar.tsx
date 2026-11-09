import { NavLink } from 'react-router'
import sections from '@/features/rag-ops/config/sections.ts'

const OpsSideBar = () => {
  return (
    <aside className="flex w-52 shrink-0 flex-col border-r border-line bg-surface">
      <div className="flex items-center gap-2.5 px-5 py-4">
        <div
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-ink text-sm font-semibold text-surface"
        >
          R
        </div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-ink">RAG Ops</p>
          <p className="truncate text-xs text-ink-muted">PCTUR · Componente 4</p>
        </div>
      </div>

      <nav aria-label="Navegación de RAG Ops" className="flex-1 overflow-y-auto px-3 pb-4">
        {sections.map(({ id, title, links }) => (
          <section key={id} aria-labelledby={`nav-${id}`} className="mt-4">
            <h2
              id={`nav-${id}`}
              className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-ink-muted"
            >
              {title}
            </h2>
            <ul className="flex flex-col gap-0.5">
              {links.map(({ to, label, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center rounded-lg px-2.5 py-2 text-sm transition-colors ${
                        isActive
                          ? 'bg-ink font-medium text-surface'
                          : 'text-ink-secondary hover:bg-surface-hover'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </aside>
  )
}

export default OpsSideBar
