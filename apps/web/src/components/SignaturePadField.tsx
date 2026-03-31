import { useEffect, useRef } from 'react'
import SignaturePad from 'signature_pad'

type SignaturePadFieldProps = {
  onChange: (value: string | null) => void
}

export function SignaturePadField({ onChange }: SignaturePadFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const padRef = useRef<SignaturePad | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ratio = Math.max(window.devicePixelRatio || 1, 1)
    canvas.width = canvas.offsetWidth * ratio
    canvas.height = canvas.offsetHeight * ratio
    canvas.getContext('2d')?.scale(ratio, ratio)

    const pad = new SignaturePad(canvas, {
      minWidth: 0.9,
      maxWidth: 2.4,
      penColor: '#1f2937'
    })

    const onEndStroke = () => {
      onChange(pad.isEmpty() ? null : pad.toDataURL('image/png'))
    }
    pad.addEventListener('endStroke', onEndStroke)

    padRef.current = pad

    return () => {
      pad.removeEventListener('endStroke', onEndStroke)
      pad.off()
      padRef.current = null
    }
  }, [onChange])

  return (
    <div className="signature-box">
      <canvas ref={canvasRef} className="signature-canvas" />
      <button
        className="secondary-btn"
        type="button"
        onClick={() => {
          padRef.current?.clear()
          onChange(null)
        }}
      >
        Limpiar firma
      </button>
    </div>
  )
}
