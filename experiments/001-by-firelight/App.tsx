import { Component, Suspense, useRef, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'
import OverlayUI from './components/OverlayUI'

class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed
      ? <p className="stage-error" role="alert">By Firelight Needs WebGL. Enable Hardware Acceleration and Reload to Enter.</p>
      : this.props.children
  }
}

export default function App() {
  const stage = useRef<HTMLDivElement>(null)

  return (
    <main className="by-firelight">
      <div className="study-stage" ref={stage} tabIndex={0} role="region"
        aria-label="Table with matchbox and paper shadow theatre" aria-describedby="study-instructions">
        <p className="stage-interrupted" role="alert">
          The Scene Was Interrupted. By Firelight Will Resume When Rendering Returns.
        </p>
        <StageBoundary>
          <Canvas orthographic frameloop="demand" dpr={[1, 1.5]}
            camera={{ position: [0, 0, 7], near: 0.1, far: 30 }}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
            fallback={<p className="stage-error">WebGL Is Required to Open By Firelight.</p>}>
            <Suspense fallback={null}>
              <Scene stage={stage} />
            </Suspense>
          </Canvas>
        </StageBoundary>
      </div>
      <OverlayUI stage={stage} />
    </main>
  )
}
