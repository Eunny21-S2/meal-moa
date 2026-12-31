import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
// 공통 스타일을 먼저 불러와야 화면별 스타일이 그 위에 적용된다.
import './styles/global.css'
import { App } from './app/App'
import { DemoProvider } from './app/DemoContext'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@fontsource/jua'
import '@fontsource/gaegu/300.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <DemoProvider>
        <App />
      </DemoProvider>
    </BrowserRouter>
  </StrictMode>,
)
