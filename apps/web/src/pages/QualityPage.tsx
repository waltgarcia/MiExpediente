import { useMemo, useState } from 'react'

const checks = [
  'Identificacion completa del paciente',
  'Fecha y hora documentadas',
  'Firma y cedula del profesional',
  'Diagnostico y tratamiento completos',
  'Notas cronologicas sin omisiones'
]

export function QualityPage() {
  const [selected, setSelected] = useState<string[]>([])

  const score = useMemo(() => Math.round((selected.length / checks.length) * 100), [selected])
  const status = score >= 80 ? 'cumple' : score >= 50 ? 'parcial' : 'no cumple'

  return (
    <main className="page-shell">
      <h2>Autoevaluacion NOM (Apendice A)</h2>
      <section className="content-card">
        {checks.map((item) => {
          const checked = selected.includes(item)
          return (
            <label key={item} className="check-row">
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => {
                  setSelected((current) => {
                    if (event.target.checked) return [...current, item]
                    return current.filter((entry) => entry !== item)
                  })
                }}
              />
              {item}
            </label>
          )
        })}

        <div className={`traffic-light ${status.replace(' ', '-')}`}>
          Cumplimiento: {score}% ({status})
        </div>
      </section>
    </main>
  )
}
