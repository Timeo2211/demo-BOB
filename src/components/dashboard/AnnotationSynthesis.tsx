import { useMemo, useState } from 'react'
import { Download, FileText, Trash2 } from 'lucide-react'
import jsPDF from 'jspdf'
import { RATING_CONFIG, useAnnotations } from '../../hooks/useAnnotations'

// Correspondance entre les clés d'annotation et un libellé humain
export const ANNOTATION_LABELS: Record<string, string> = {
  // KPIs bailleurs
  'kpi:prop-contacts': 'Bailleur',
  'kpi:prop-actionCo': 'Action commerciale bailleurs',
  'kpi:prop-estimations': 'Mandat de location',
  'kpi:prop-taux': 'Mandat de gestion',
  'kpi:prop-mandats': 'Mandats signés',
  // KPIs locataires
  'kpi:acq-contacts': 'Locataire',
  'kpi:acq-actionCo': 'Action commerciale locataires',
  'kpi:acq-visites': 'Visites',
  'kpi:acq-taux': 'Taux de transformation locataires',
  'kpi:acq-offres': 'Bail',
  // Funnel
  funnel: 'Pipeline commercial',
  // Recap
  conseiller: 'Récapitulatif conseiller',
  agence: 'Récapitulatif agence',
  reseau: 'Récapitulatif réseau',
}

export default function AnnotationSynthesis() {
  const {
    annotations,
    clearAll,
    setFinalObservation,
    getFinalObservation,
  } = useAnnotations()
  const [finalObs, setFinalObs] = useState(getFinalObservation())
  const entries = useMemo(() => Object.entries(annotations), [annotations])

  if (entries.length === 0) return null

  // Compteurs par rating
  const counts = entries.reduce<Record<string, number>>((acc, [, a]) => {
    acc[a.rating] = (acc[a.rating] || 0) + 1
    return acc
  }, {})

  const generateReport = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginX = 48
    const contentWidth = pageWidth - marginX * 2
    let y = 130

    // Palette
    const COLORS = {
      brand: [37, 99, 235] as [number, number, number],
      brandDark: [30, 64, 175] as [number, number, number],
      text: [15, 23, 42] as [number, number, number],
      muted: [100, 116, 139] as [number, number, number],
      subtle: [148, 163, 184] as [number, number, number],
      panel: [248, 250, 252] as [number, number, number],
      border: [226, 232, 240] as [number, number, number],
    }
    const RATING_COLORS: Record<string, [number, number, number]> = {
      excellent: [217, 119, 6], // amber
      bon: [16, 185, 129], // emerald
      moyen: [234, 88, 12], // orange
      insuffisant: [225, 29, 72], // rose
      preoccupant: [185, 28, 28], // red
    }

    // ==== Regroupement par section d'origine ====
    const SECTIONS = [
      {
        title: 'Bailleur — Exploitation',
        subtitle: 'Section « Bailleur » du tableau de bord',
        keys: [
          'kpi:prop-contacts',
          'kpi:prop-actionCo',
          'kpi:prop-estimations',
          'kpi:prop-taux',
          'kpi:prop-mandats',
        ],
      },
      {
        title: 'Locataire — Exploitation',
        subtitle: 'Section « Locataire » du tableau de bord',
        keys: [
          'kpi:acq-contacts',
          'kpi:acq-actionCo',
          'kpi:acq-visites',
          'kpi:acq-taux',
          'kpi:acq-offres',
        ],
      },
      {
        title: 'Pipeline commercial',
        subtitle: 'Entonnoir de conversion',
        keys: ['funnel'],
      },
      {
        title: 'Récapitulatifs',
        subtitle: 'Comparatif conseiller · agence · réseau',
        keys: ['conseiller', 'agence', 'reseau'],
      },
    ]
    const knownKeys = new Set(SECTIONS.flatMap((s) => s.keys))
    const orphanKeys = entries
      .map(([k]) => k)
      .filter((k) => !knownKeys.has(k))
    if (orphanKeys.length) {
      SECTIONS.push({
        title: 'Autres',
        subtitle: 'Éléments annotés hors sections principales',
        keys: orphanKeys,
      })
    }

    const ensureSpace = (needed: number) => {
      if (y + needed > pageHeight - 60) {
        doc.addPage()
        drawHeaderBand(false)
        y = 100
      }
    }

    // ==== En-tête ====
    function drawHeaderBand(isCover: boolean) {
      const h = isCover ? 130 : 70
      doc.setFillColor(...COLORS.brandDark)
      doc.rect(0, 0, pageWidth, h, 'F')
      doc.setFillColor(...COLORS.brand)
      doc.rect(0, h - 6, pageWidth, 6, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      if (isCover) {
        doc.setFontSize(9)
        doc.text('BOB · TABLEAU DE BORD', marginX, 32)
        doc.setFontSize(24)
        doc.text('Compte-rendu d\'analyse', marginX, 62)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(11)
        doc.text(
          `${entries.length} indicateur${entries.length > 1 ? 's' : ''} annoté${entries.length > 1 ? 's' : ''} · Généré le ${new Date().toLocaleString('fr-FR')}`,
          marginX,
          88,
        )
      } else {
        doc.setFontSize(9)
        doc.text('BOB · TABLEAU DE BORD', marginX, 26)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(10)
        doc.text('Compte-rendu d\'analyse', marginX, 44)
      }
      doc.setTextColor(...COLORS.text)
    }
    drawHeaderBand(true)

    // ==== Panneau « Répartition » ====
    const rrX = marginX
    const rrY = y
    const rrH = 66
    doc.setFillColor(...COLORS.panel)
    doc.setDrawColor(...COLORS.border)
    doc.roundedRect(rrX, rrY, contentWidth, rrH, 8, 8, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...COLORS.muted)
    doc.text('RÉPARTITION DES NIVEAUX', rrX + 16, rrY + 20)

    // Bloc de compteurs
    const ratingOrder = ['excellent', 'bon', 'moyen', 'insuffisant', 'preoccupant']
    const ratingLabels: Record<string, string> = {
      excellent: 'Excellent',
      bon: 'Bon',
      moyen: 'Moyen',
      insuffisant: 'Insuffisant',
      preoccupant: 'Préoccupant',
    }
    const cellW = (contentWidth - 32) / 5
    ratingOrder.forEach((r, i) => {
      const n = counts[r] || 0
      const cx = rrX + 16 + cellW * i
      const rc = RATING_COLORS[r]
      // pastille couleur
      doc.setFillColor(rc[0], rc[1], rc[2])
      doc.circle(cx + 6, rrY + 42, 4, 'F')
      // valeur
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.setTextColor(...COLORS.text)
      doc.text(String(n), cx + 16, rrY + 46)
      // libellé
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(...COLORS.muted)
      doc.text(ratingLabels[r], cx + 16, rrY + 58)
    })

    y = rrY + rrH + 20

    // ==== Sections ====
    for (const section of SECTIONS) {
      const sectionEntries = section.keys
        .map((k) => [k, annotations[k]] as const)
        .filter(([, a]) => Boolean(a))
      if (sectionEntries.length === 0) continue

      ensureSpace(50)

      // Bandeau de section
      doc.setFillColor(...COLORS.brand)
      doc.rect(marginX, y, 3, 30, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(13)
      doc.setTextColor(...COLORS.text)
      doc.text(section.title, marginX + 12, y + 12)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...COLORS.muted)
      doc.text(section.subtitle, marginX + 12, y + 26)

      // Badge du nombre à droite
      const badge = `${sectionEntries.length} annotation${sectionEntries.length > 1 ? 's' : ''}`
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      const bw = doc.getTextWidth(badge) + 16
      doc.setFillColor(...COLORS.brand)
      doc.roundedRect(pageWidth - marginX - bw, y + 8, bw, 16, 8, 8, 'F')
      doc.setTextColor(255, 255, 255)
      doc.text(badge, pageWidth - marginX - bw / 2, y + 19, {
        align: 'center',
      })

      y += 44

      // Cartes de la section
      for (const [key, ann] of sectionEntries) {
        if (!ann) continue
        const label = ANNOTATION_LABELS[key] ?? key
        const cfg = RATING_CONFIG[ann.rating]
        const rc = RATING_COLORS[ann.rating] ?? [148, 163, 184]

        const obs = ann.observation ?? ''
        const wrappedObs = obs
          ? (doc.splitTextToSize(obs, contentWidth - 44) as string[])
          : []

        const cardH =
          38 + (wrappedObs.length ? wrappedObs.length * 12 + 14 : 0) + 14
        ensureSpace(cardH + 10)

        // Carte
        doc.setFillColor(255, 255, 255)
        doc.setDrawColor(...COLORS.border)
        doc.roundedRect(marginX, y, contentWidth, cardH, 8, 8, 'FD')
        // Bande latérale colorée
        doc.setFillColor(rc[0], rc[1], rc[2])
        doc.roundedRect(marginX, y, 5, cardH, 2, 2, 'F')

        // Origine (mini-tag)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(7)
        doc.setTextColor(...COLORS.subtle)
        doc.text(section.title.toUpperCase(), marginX + 16, y + 15)

        // Titre principal
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(12)
        doc.setTextColor(...COLORS.text)
        doc.text(label, marginX + 16, y + 30)

        // Badge du rating (pilule colorée à droite)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(9)
        const badgeLabel = cfg.label.toUpperCase()
        const badgeW = doc.getTextWidth(badgeLabel) + 20
        doc.setFillColor(rc[0], rc[1], rc[2])
        doc.roundedRect(
          pageWidth - marginX - badgeW - 12,
          y + 16,
          badgeW,
          18,
          9,
          9,
          'F',
        )
        doc.setTextColor(255, 255, 255)
        doc.text(
          badgeLabel,
          pageWidth - marginX - badgeW / 2 - 12,
          y + 28,
          { align: 'center' },
        )

        // Observation
        if (wrappedObs.length) {
          doc.setDrawColor(...COLORS.border)
          doc.line(marginX + 16, y + 42, pageWidth - marginX - 16, y + 42)
          doc.setFont('helvetica', 'italic')
          doc.setFontSize(7)
          doc.setTextColor(...COLORS.subtle)
          doc.text('OBSERVATION', marginX + 16, y + 54)
          doc.setFont('helvetica', 'normal')
          doc.setFontSize(10)
          doc.setTextColor(...COLORS.muted)
          let oy = y + 66
          for (const line of wrappedObs) {
            doc.text(line, marginX + 16, oy)
            oy += 12
          }
        }

        // Date discrète en bas de carte
        try {
          const d = new Date(ann.updatedAt)
          const dLabel = `Annoté le ${d.toLocaleDateString('fr-FR')} à ${d
            .toLocaleTimeString('fr-FR')
            .slice(0, 5)}`
          doc.setFont('helvetica', 'normal')
          doc.setFontSize(7)
          doc.setTextColor(...COLORS.subtle)
          doc.text(dLabel, pageWidth - marginX - 16, y + cardH - 6, {
            align: 'right',
          })
        } catch {
          /* ignore */
        }

        y += cardH + 10
      }

      y += 8
    }

    // ==== Observation finale ====
    if (finalObs.trim()) {
      const wrapped = doc.splitTextToSize(
        finalObs.trim(),
        contentWidth - 32,
      ) as string[]
      const blockH = 48 + wrapped.length * 13
      ensureSpace(blockH + 12)

      doc.setFillColor(239, 246, 255)
      doc.setDrawColor(191, 219, 254)
      doc.roundedRect(marginX, y, contentWidth, blockH, 8, 8, 'FD')

      doc.setFillColor(...COLORS.brand)
      doc.roundedRect(marginX, y, 5, blockH, 2, 2, 'F')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(...COLORS.brandDark)
      doc.text('OBSERVATION FINALE', marginX + 16, y + 18)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(11)
      doc.setTextColor(...COLORS.text)
      let oy = y + 38
      for (const line of wrapped) {
        doc.text(line, marginX + 16, oy)
        oy += 13
      }
      y += blockH + 12
    }

    // ==== Pied de page (paginé) ====
    const total = doc.getNumberOfPages()
    for (let i = 1; i <= total; i++) {
      doc.setPage(i)
      doc.setDrawColor(...COLORS.border)
      doc.line(marginX, pageHeight - 40, pageWidth - marginX, pageHeight - 40)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(...COLORS.muted)
      doc.text('BOB', marginX, pageHeight - 24)
      doc.setFont('helvetica', 'normal')
      doc.text(
        'Compte-rendu de tableau de bord',
        marginX + 24,
        pageHeight - 24,
      )
      doc.setTextColor(...COLORS.subtle)
      doc.text(
        `Page ${i} / ${total}`,
        pageWidth - marginX,
        pageHeight - 24,
        { align: 'right' },
      )
    }

    doc.save(`tableau-de-bord-${new Date().toISOString().slice(0, 10)}.pdf`)
  }

  return (
    <section className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-white shadow-md">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Synthèse des annotations
            </h2>
            <p className="text-xs text-slate-600">
              {entries.length} indicateur{entries.length > 1 ? 's' : ''} annoté
              {entries.length > 1 ? 's' : ''} — compte rendu de la période
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            if (confirm('Effacer toutes les annotations ?')) clearAll()
          }}
          className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-rose-600 shadow-sm transition hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Tout effacer
        </button>
      </div>

      {/* Distribution des ratings */}
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.entries(counts).map(([r, n]) => {
          const c = RATING_CONFIG[r as keyof typeof RATING_CONFIG]
          return (
            <span
              key={r}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${c.bg} ${c.text}`}
            >
              <span>{c.emoji}</span>
              {c.label} · {n}
            </span>
          )
        })}
      </div>

      {/* Liste détaillée */}
      <div className="mb-4 space-y-2">
        {entries.map(([key, ann]) => {
          const c = RATING_CONFIG[ann.rating]
          const label = ANNOTATION_LABELS[key] ?? key
          return (
            <div
              key={key}
              className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base ${c.bg}`}
              >
                {c.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">{label}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.bg} ${c.text}`}
                  >
                    {c.label}
                  </span>
                </div>
                {ann.observation && (
                  <p className="mt-1 text-xs text-slate-600">{ann.observation}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Observation finale */}
      <div className="mb-4">
        <label className="text-[10px] font-bold uppercase tracking-widest text-blue-700">
          Observation finale
        </label>
        <textarea
          value={finalObs}
          onChange={(e) => {
            setFinalObs(e.target.value)
            setFinalObservation(e.target.value)
          }}
          rows={3}
          placeholder="Ajoute une observation finale qui apparaîtra dans le compte-rendu…"
          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-400"
        />
      </div>

      <button
        onClick={generateReport}
        className="flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-blue-500/30 transition hover:scale-105 hover:bg-blue-600"
      >
        <Download className="h-4 w-4" />
        Générer le compte-rendu
      </button>
    </section>
  )
}
