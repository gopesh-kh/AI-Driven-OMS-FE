import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { store } from './redux/store'
import { Setup } from './pages/Setup'
import { Toaster } from './components/ui/toaster'
import './i18n'
import './theme/theme.css'

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <BrowserRouter>
      <Setup />
      <Toaster />
    </BrowserRouter>
  </Provider>,
)
