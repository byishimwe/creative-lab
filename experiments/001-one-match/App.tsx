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
      ? <p className="stage-error" role="alert">ONE MATCH needs WebGL. Enable hardware acceleration and reload to enter.</p>
      : this.props.children
  }
}

export default function App() {
  const stage = useRef<HTMLDivElement>(null)

  return (
    <main className="one-match">
      <div className="study-stage" ref={stage} tabIndex={0} role="region"
        aria-label="Table with matchbox and botanical journal" aria-describedby="study-instructions">
        <p className="stage-interrupted" role="alert">
          The scene was interrupted. ONE MATCH will resume when rendering returns.
        </p>
        <StageBoundary>
          <Canvas orthographic frameloop="demand" shadows="soft" dpr={[1, 1.5]}
            camera={{ position: [0, 0, 7], near: 0.1, far: 30 }}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
            fallback={<p className="stage-error">WebGL is required to open ONE MATCH.</p>}>
            <Suspense fallback={null}>
              <Scene stage={stage} />
            </Suspense>
          </Canvas>
        </StageBoundary>
      </div>
      <div className="study-vignette" aria-hidden="true" />
      <OverlayUI stage={stage} />
    </main>
  )
}
