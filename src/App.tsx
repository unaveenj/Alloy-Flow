import React from 'react'
import { ReactFlowProvider } from 'reactflow'
import Header     from './components/ui/Header'
import StatusBar  from './components/ui/StatusBar'
import NodePanel  from './components/NodePanel'
import Canvas     from './components/Canvas'
import ConfigPanel from './components/ConfigPanel'
import BottomPanel from './components/BottomPanel'

const AppLayout: React.FC = () => (
  <div className="flex flex-col h-screen w-screen overflow-hidden bg-af-base">
    <Header />

    <div className="flex flex-1 overflow-hidden">
      {/* Left: component palette */}
      <NodePanel />

      {/* Centre: canvas + bottom config preview */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex-1 relative overflow-hidden bg-af-canvas">
          <Canvas />
        </div>
        <BottomPanel />
      </div>

      {/* Right: config form */}
      <ConfigPanel />
    </div>

    <StatusBar />
  </div>
)

const App: React.FC = () => (
  <ReactFlowProvider>
    <AppLayout />
  </ReactFlowProvider>
)

export default App
