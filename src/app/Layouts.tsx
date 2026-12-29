import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Avatar, ChefAvatar } from '../components/Avatar'
import { Icon, type IconName } from '../components/ui'
import { longDate } from '../lib/date'
import { DEMO_TIMES } from '../mocks/data'
import { CHEF_PAGES } from '../pages/chef/chefPages'
import { AttendanceBell } from './AttendanceBell'
import { useDemo } from './DemoContext'
import css from './Layouts.module.css'

/** 시연용 도구. 실제 개발 단계에서 제거한다. */
function DemoBar() {
  const { now, time, setTime, setRole } = useDemo()
  const navigate = useNavigate()
  return (
    <div className={css.demo}>
      <span className={css.demoText}><b>시연용 데이터</b> 새로고침하면 초기화</span>
      <label>
        <span className={css.demoDate}>{longDate(now.date)} </span>
        <select aria-label="시연용 시각" value={time} onChange={(e) => setTime(e.target.value)}>
          {DEMO_TIMES.map((t) => <option key={t.time} value={t.time}>{t.label}</option>)}
        </select>
      </label>
      <button type="button" onClick={() => { setRole(null); navigate('/login') }}>역할 바꾸기</button>
    </div>
  )
}

function useScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
}

const EMPLOYEE_NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/home', label: '메인', icon: 'home' },
  { to: '/meals', label: '식단·신청', icon: 'meal' },
  { to: '/overtime', label: '시간 외', icon: 'clock' },
  { to: '/guestbook', label: '방명록', icon: 'note' },
  { to: '/my', label: '마이페이지', icon: 'user' },
]

export function EmployeeLayout() {
  const { me } = useDemo()
  useScrollTop()
  return (
    <>
      <DemoBar />
      <header className={css.header}>
        <div className={css.headerInner}>
          <strong className={css.brand}>구내식당</strong>
          <nav className={css.employeeNav} aria-label="주요 메뉴">
            {EMPLOYEE_NAV.map((n) => <NavLink key={n.to} to={n.to}><Icon name={n.icon} />{n.label}</NavLink>)}
          </nav>
          <span className={css.me}><Avatar id={me.profileId} size={30} />{me.name}</span>
        </div>
      </header>
      <main className={css.employeeMain}><Outlet /></main>
    </>
  )
}

export function ChefLayout() {
  const { pathname } = useLocation()
  useScrollTop()
  const inMore = CHEF_PAGES.some((p) => !p.primary && p.path === pathname)
  return (
    <>
      <DemoBar />
      <div className={css.chefShell}>
        <header className={css.chefSide}>
          <div className={css.chefBrand}><ChefAvatar color="#1d5c46" size={34} /><strong>요리사 관리</strong><AttendanceBell /></div>
          <nav className={css.chefNav} aria-label="관리 메뉴">
            <NavLink to="/chef" end className={css.primary}><Icon name="home" />대시보드</NavLink>
            {CHEF_PAGES.map((p) => (
              <NavLink key={p.path} to={p.path} className={p.primary ? css.primary : css.secondary}>
                <Icon name={p.icon} /><span className={css.long}>{p.title}</span><span className={css.short}>{p.short}</span>
              </NavLink>
            ))}
            <NavLink to="/chef/more" className={`${css.moreLink} ${inMore ? 'active' : ''}`}><Icon name="more" />더보기</NavLink>
          </nav>
        </header>
        <main className={css.chefMain}><Outlet /></main>
      </div>
    </>
  )
}
