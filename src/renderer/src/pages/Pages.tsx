import { BookOpen, Bookmark, ChartColumn, CircleX, House, ListTree, NotebookPen, Settings, Timer, type LucideIcon } from 'lucide-react'
import { go, useStore, type View } from '../store'
import { Contests } from './Contests'
import { Curriculum } from './Curriculum'
import { Home } from './Home'
import { Lessons } from './Lessons'
import { Notes, Saved, Wrong } from './Lists'
import { SettingsPage } from './SettingsPage'
import { Setup } from './Setup'
import { StatsPage } from './StatsPage'

export const PAGES: { id: View; name: string; icon: LucideIcon; page: () => React.ReactNode }[] = [
  { id: 'home', name: 'Ana sayfa', icon: House, page: Home },
  { id: 'curriculum', name: 'Müfredat', icon: ListTree, page: Curriculum },
  { id: 'lessons', name: 'Konu anlatımları', icon: BookOpen, page: Lessons },
  { id: 'saved', name: 'Kaydedilen sorular', icon: Bookmark, page: Saved },
  { id: 'wrong', name: 'Yanlış yapılan sorular', icon: CircleX, page: Wrong },
  { id: 'notes', name: 'Notlarım', icon: NotebookPen, page: Notes },
  { id: 'stats', name: 'İstatistikler', icon: ChartColumn, page: StatsPage },
  { id: 'contest', name: 'Yarışma modu', icon: Timer, page: Contests },
  { id: 'settings', name: 'Ayarlar', icon: Settings, page: SettingsPage }
]

export function Pages() {
  // the setup page only appears while there is no engine, so it is not in the list on the left
  const view = useStore(s => s.view), Page = PAGES.find(p => p.id === view)?.page ?? Setup
  return (
    <main className="pages">
      <nav className="side" aria-label="Sayfalar">{PAGES.map(p => <button type="button" key={p.id} aria-current={p.id === view ? 'page' : undefined} onClick={() => go(p.id)}><p.icon size={17} strokeWidth={1.8} />{p.name}</button>)}</nav>
      <div className="page" key={view}><div className="page-in"><Page /></div></div>
    </main>
  )
}
