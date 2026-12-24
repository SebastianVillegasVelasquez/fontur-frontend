import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { checkOperatorKey } from '@/features/rag-ops/api/client.ts'
import { setOperatorKey, useOperatorKey } from '@/features/rag-ops/api/operator-key.ts'
import { FormError } from '@/features/rag-ops/components/ui.tsx'

const MESSAGE = {
  wrong: 'La clave no es correcta.',
  'not-configured': 'El servidor no tiene una clave configurada (OPS_API_KEY).',
  unreachable: 'No se pudo conectar con el servidor. Inténtalo de nuevo.',
}

/** Shows the console only to who knows the operator key. */
export function OperatorGate({ children }: { children: ReactNode }) {
  const key = useOperatorKey()
  return key ? children : <KeyForm />
}

function KeyForm() {
  const [value, setValue] = useState('')
  const [isChecking, setIsChecking] = useState(false)
  const [problem, setProblem] = useState<keyof typeof MESSAGE | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setIsChecking(true)
    const result = await checkOperatorKey(value.trim())
    setIsChecking(false)
    if (result === 'ok') setOperatorKey(value.trim())
    else setProblem(result)
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas p-6">
      <form
        onSubmit={(event) => void submit(event)}
        className="flex w-full max-w-sm flex-col gap-4 rounded-[10px] border border-line bg-surface p-6"
      >
        <div>
          <h1 className="text-lg font-semibold text-ink">RAG Ops</h1>
          <p className="text-sm text-ink-muted">Consola interna para operar el RAG.</p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          Clave de operador
          <input
            type="password"
            autoComplete="current-password"
            required
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="h-9 rounded-lg border border-line-strong px-3 font-normal"
          />
        </label>
        {problem && <FormError>{MESSAGE[problem]}</FormError>}
        <Button type="submit" size="lg" disabled={isChecking}>
          {isChecking ? 'Comprobando…' : 'Entrar'}
        </Button>
      </form>
    </main>
  )
}
