import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import DeviceFrame from './components/DeviceFrame.tsx'
import { connectExerciseStorage } from './data/exerciseStorage'
import './index.css'

const root = createRoot(document.getElementById('root')!)

connectExerciseStorage().then(() => {
  root.render(
    <StrictMode>
      <DeviceFrame>
        <App />
      </DeviceFrame>
    </StrictMode>,
  )
}).catch((error) => {
  console.error(error)
  root.render(<p role="alert" className="p-4">Could not load saved exercises. Reload the page to try again.</p>)
})
