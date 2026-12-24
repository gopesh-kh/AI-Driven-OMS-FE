import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { store } from './services/api'
import { Setup } from './pages/Setup'
import './theme/theme.css'
createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <BrowserRouter>
      <Setup />
    </BrowserRouter>
  </Provider>,
)
