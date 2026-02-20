import { DEFAULT_CONFIG } from './engine/types'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useShadowGenerator } from './hooks/useShadowGenerator'
import { ControlPanel } from './components/controls/ControlPanel'
import { PreviewPanel } from './components/preview/PreviewPanel'
import { ExportPanel } from './components/export/ExportPanel'

export function App() {
  const [config, setConfig] = useLocalStorage('shadow-config', DEFAULT_CONFIG)
  const scale = useShadowGenerator(config)

  return (
    <div className="app">
      <header className="app-header">
        <h1>Shadow Scale Generator</h1>
        <button
          className="btn btn-secondary"
          onClick={() => setConfig(DEFAULT_CONFIG)}
          style={{ fontSize: 12 }}
        >
          Reset
        </button>
      </header>
      <div className="app-body">
        <ControlPanel config={config} onChange={setConfig} />
        <PreviewPanel scale={scale} />
        <ExportPanel scale={scale} />
      </div>
    </div>
  )
}
