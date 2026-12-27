import { Link } from 'react-router'
import { Icon } from '../../components/ui'
import { CHEF_PAGES, type ChefPage } from './chefPages'
import css from './Chef.module.css'

export function ChefOutlinePage({ page }: { page: ChefPage }) {
  return (
    <div className="stack">
      <h1>{page.title}</h1>
      <p className="notice">화면 구성 안내입니다. 실제 조작 화면은 2차에서 만듭니다.</p>
      <div className={css.cards}>
        {page.sections.map((s) => (
          <section key={s.title} className={`card ${css.outline}`}>
            <h2>{s.title}</h2>
            <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
    </div>
  )
}

export function ChefMorePage() {
  return (
    <div className="stack">
      <h1>더보기</h1>
      <nav className={`card ${css.more}`} aria-label="추가 관리 메뉴">
        {CHEF_PAGES.filter((p) => !p.primary).map((p) => <Link key={p.path} to={p.path}><Icon name={p.icon} />{p.title}</Link>)}
      </nav>
    </div>
  )
}
