import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { employees, unregisteredNames } from '../../mocks/data'
import type { Role } from '../../types'
import css from './AuthPages.module.css'

function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className={css.shell}>
      <p className={css.brand}>구내식당</p>
      <section className={`card stack ${css.panel}`}>
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  )
}

export function LoginPage() {
  const { setRole } = useDemo()
  const navigate = useNavigate()
  const enter = (role: Role) => { setRole(role); navigate(role === 'chef' ? '/chef' : '/home') }
  return (
    <AuthShell title="로그인">
      <label className="field">이름<input disabled placeholder="등록된 이름" /></label>
      <label className="field">비밀번호<input disabled type="password" /></label>
      <button className="btn" type="button" disabled>로그인 (추후 구현)</button>
      <p>처음이신가요? <Link to="/signup">회원가입</Link></p>
      <div className={`stack ${css.demo}`}>
        <p className="small"><b>시연용</b> 로그인 없이 화면을 둘러봅니다.</p>
        <button className="btn primary" type="button" onClick={() => enter('employee')}>직원으로 보기</button>
        <button className="btn" type="button" onClick={() => enter('chef')}>요리사로 보기</button>
      </div>
    </AuthShell>
  )
}

export function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = name.trim()
    if (employees.some((x) => x.name === value)) {
      setError('이미 가입된 이름입니다. 동명이인이라면 요리사에게 구분 이름 등록을 요청하세요.')
    } else if (!unregisteredNames.includes(value)) {
      setError('직원 명단에 없는 이름입니다. 요리사에게 명단 등록을 요청하세요.')
    } else navigate('/pending')
  }
  return (
    <AuthShell title="회원가입">
      <p className="notice small">시연용 화면입니다. 가입 정보는 저장되지 않으며, 비밀번호 입력은 추후 구현합니다.</p>
      <form className="stack" onSubmit={submit}>
        <label className="field">이름
          <input required value={name} aria-describedby="name-help" aria-invalid={error !== ''}
            onChange={(e) => { setName(e.target.value); setError('') }} />
        </label>
        <p id="name-help" className="small soft">요리사가 등록한 이름으로 가입합니다. 시연용 이름: {unregisteredNames.join(', ')}</p>
        {error && <p role="alert" className={css.error}>{error}</p>}
        <label className="field">비밀번호<input disabled type="password" /></label>
        <label className="field">비밀번호 힌트<input disabled /></label>
        <button className="btn primary">가입 신청 흐름 보기</button>
      </form>
      <Link to="/login">로그인으로 돌아가기</Link>
    </AuthShell>
  )
}

export function PendingPage() {
  return (
    <AuthShell title="승인을 기다리고 있어요">
      <p>요리사가 가입을 승인하면 식단 확인과 식사 신청을 이용할 수 있습니다.</p>
      <p className="notice small">시연용 화면입니다. 실제 가입 신청은 접수되지 않았습니다.</p>
      <Link className="btn" to="/login">로그인으로 돌아가기</Link>
    </AuthShell>
  )
}
