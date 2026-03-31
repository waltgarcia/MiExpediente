import { useState } from 'react'
import jsPDF from 'jspdf'
import { SignaturePadField } from '../components/SignaturePadField'

export function ConsentPage() {
  const [readChecked, setReadChecked] = useState(false)
  const [acceptChecked, setAcceptChecked] = useState(false)
  const [signature, setSignature] = useState<string | null>(null)
  const [status, setStatus] = useState('')

  function generatePdf() {
    if (!signature || !readChecked || !acceptChecked) {
      setStatus('Debes confirmar lectura, aceptacion y firma.')
      return
    }

    const doc = new jsPDF()
    doc.setFontSize(13)
    doc.text('Consentimiento informado', 14, 16)
    doc.setFontSize(11)
    doc.text('Paciente confirma lectura y acepta procedimiento clinico.', 14, 28)
    doc.text(`Fecha/hora: ${new Date().toLocaleString('es-MX')}`, 14, 36)
    doc.addImage(signature, 'PNG', 14, 46, 60, 25)
    doc.text('Firma del paciente/responsable', 14, 76)
    doc.save('consentimiento-informado.pdf')
    setStatus('PDF generado correctamente.')
  }

  return (
    <main className="page-shell">
      <h2>Consentimiento informado</h2>
      <section className="content-card">
        <p>
          He recibido explicacion suficiente del procedimiento, riesgos, beneficios y alternativas. Entiendo la informacion y
          autorizo la atencion.
        </p>

        <label className="check-row">
          <input type="checkbox" checked={readChecked} onChange={(event) => setReadChecked(event.target.checked)} />
          Confirmo que lei el contenido completo
        </label>
        <label className="check-row">
          <input type="checkbox" checked={acceptChecked} onChange={(event) => setAcceptChecked(event.target.checked)} />
          Confirmo mi aceptacion voluntaria
        </label>

        <SignaturePadField onChange={setSignature} />
        <button className="primary-btn" type="button" onClick={generatePdf}>
          Generar PDF con metadatos
        </button>
        {status ? <p>{status}</p> : null}
      </section>
    </main>
  )
}
