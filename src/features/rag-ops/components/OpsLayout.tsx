import { Outlet } from 'react-router'
import { OperatorGate } from '@/features/rag-ops/components/OperatorGate.tsx'
import OpsSideBar from '@/features/rag-ops/components/OpsSideBar.tsx'

const OpsLayout = () => {
  return (
    <OperatorGate>
      <div className="flex h-dvh flex-col md:flex-row">
        <OpsSideBar />
        {/* relative: contains the absolute sr-only texts, which would make the page scroll too */}
        <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto bg-canvas">
          <Outlet />
        </main>
      </div>
    </OperatorGate>
  )
}

export default OpsLayout
