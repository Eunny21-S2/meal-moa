import { Navigate, Route, Routes } from 'react-router'
import { LoginPage, PendingPage, SignupPage } from '../pages/auth/AuthPages'
import { AttendancePage } from '../pages/chef/AttendancePage'
import { ChefDashboard } from '../pages/chef/ChefDashboard'
import { ChefOvertimePage } from '../pages/chef/ChefOvertimePage'
import { ChefMorePage, ChefOutlinePage } from '../pages/chef/ChefOutlinePage'
import { CHEF_PAGES } from '../pages/chef/chefPages'
import { MenusPage } from '../pages/chef/MenusPage'
import { ShoppingPage } from '../pages/chef/ShoppingPage'
import { GuestbookPage } from '../pages/employee/GuestbookPage'
import { HomePage } from '../pages/employee/HomePage'
import { MealsPage } from '../pages/employee/MealsPage'
import { MyPage } from '../pages/employee/MyPage'
import { OvertimePage } from '../pages/employee/OvertimePage'
import { useDemo } from './DemoContext'
import { ChefLayout, EmployeeLayout } from './Layouts'

/**
 * 역할에 맞지 않는 주소로 들어오면 돌려보낸다.
 * 화면 흐름 확인용일 뿐 보안 장치가 아니다. 실제 권한은 서버에서 검증해야 한다.
 */
export function App() {
  const { role } = useDemo()
  const start = role === 'chef' ? '/chef' : role === 'employee' ? '/home' : '/login'

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/pending" element={<PendingPage />} />
      {role === 'employee' && (
        <Route element={<EmployeeLayout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/meals" element={<MealsPage />} />
          <Route path="/overtime" element={<OvertimePage />} />
          <Route path="/guestbook" element={<GuestbookPage />} />
          <Route path="/my" element={<MyPage />} />
        </Route>
      )}
      {role === 'chef' && (
        <Route element={<ChefLayout />}>
          <Route path="/chef" element={<ChefDashboard />} />
          <Route path="/chef/more" element={<ChefMorePage />} />
          <Route path="/chef/attendance" element={<AttendancePage />} />
          <Route path="/chef/shopping" element={<ShoppingPage />} />
          <Route path="/chef/overtime" element={<ChefOvertimePage />} />
          <Route path="/chef/menus" element={<MenusPage />} />
          {CHEF_PAGES.filter((page) => page.sections.length > 0).map((page) => (
            <Route key={page.path} path={page.path} element={<ChefOutlinePage page={page} />} />
          ))}
        </Route>
      )}
      <Route path="*" element={<Navigate to={start} replace />} />
    </Routes>
  )
}
