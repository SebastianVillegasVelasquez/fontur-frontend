import { Outlet } from 'react-router'
import OpsSideBar from '@/features/rag-ops/components/OpsSideBar.tsx'

const OpsLayout = () => {
  return (
    <div className="flex h-dvh">
      <OpsSideBar />
      <main className="min-w-0 flex-1 overflow-y-auto bg-canvas">
        <Outlet />
      </main>
    </div>
  )
}

export default OpsLayout
