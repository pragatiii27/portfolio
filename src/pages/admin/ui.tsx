import { useEffect, useRef, useState } from 'react'

export function useToast() {
  const [t, setT] = useState<{ msg: string; bad?: boolean } | null>(null)
  useEffect(() => { if (!t) return; const id = setTimeout(() => setT(null), 3200); return () => clearTimeout(id) }, [t])
  const el = t && <div className={`toast${t.bad ? ' bad' : ''}`} role="status">{t.msg}</div>
  return [el, (msg: string, bad = false) => setT({ msg, bad })] as const
}

export function Confirm({ open, title, body, action, onYes, onNo }: { open: boolean; title: string; body: string; action: string; onYes: () => void; onNo: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (open && !d.open) d.showModal(); if (!open && d.open) d.close() }, [open])
  return (
    <dialog ref={ref} className="confirm" onClose={onNo} aria-labelledby="cf-t">
      <h2 id="cf-t">{title}</h2><p>{body}</p>
      <div className="acts"><button className="btn" onClick={onNo} autoFocus>Keep it</button><button className="btn danger" onClick={onYes}>{action}</button></div>
    </dialog>
  )
}
