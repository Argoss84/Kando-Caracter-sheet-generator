import React, { useState } from 'react';
import { Initial, statusLabel } from '../../components/Chronicle';
import { disciplineName } from '../academy/AcademyPanel';
import { jpegPdf, paperSvg, type PaperProps } from './paper';

export function PaperSheet(props: PaperProps) {
  const { model, player, budget, enrollments } = props;
  const { detail, race, arch, skills, spells, powers } = model;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(paperSvg(props));
  const text = [
    detail.name + ' · ' + statusLabel(detail.status),
    ...(detail.academyPlan?.length ? ['Académies en attente de validation'] : []),
    player,
    detail.validation.costPe +
      ' / ' +
      budget +
      ' PE · ' +
      detail.computedStats.pv +
      ' PV · ' +
      detail.computedStats.pa +
      ' PA',
    ...[...race, ...arch, ...skills, ...spells].map(
      (e) => e.label + ' · ' + (e.cost ?? '—') + ' PE',
    ),
    ...powers.map((p) => p.label),
    ...enrollments.map(
      (e) =>
        (e.label || disciplineName(e.disciplineCode)) +
        ' · ' +
        disciplineName(e.rankCode) +
        ' · ' +
        e.arcaneCount +
        ' arcanes' +
        (e.pendingHours ? ' · ' + e.pendingHours + ' h en cours' : ''),
    ),
    ...(detail.awards || []).map(
      (a) =>
        (enrollments.find((e) => e.disciplineCode === a.disciplineCode)?.label ||
          a.disciplineCode) +
        ' · ' +
        a.description +
        (a.choice ? ' (' + model.label(a.choice) + ')' : ''),
    ),
    ...model.errors,
  ].join('\n');
  async function download(format: 'png' | 'pdf') {
    setBusy(true);
    setMessage('');
    try {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 940 * 3;
      c.height = 1330 * 3;
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      const image = await new Promise<Blob>((resolve, reject) =>
        c.toBlob(
          (blob) => (blob ? resolve(blob) : reject()),
          format === 'pdf' ? 'image/jpeg' : 'image/png',
          0.94,
        ),
      );
      const file =
        format === 'pdf'
          ? jpegPdf(new Uint8Array(await image.arrayBuffer()), c.width, c.height)
          : image;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = 'Kandorya-' + detail.name.replace(/[^\w-]/g, '-') + '.' + format;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch {
      setMessage('Impossible de préparer le fichier.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="wide paper">
      <section className="sec">
        <h2>
          <Initial text="Fiche remplie" />
          <small>{statusLabel(detail.status)}</small>
        </h2>
        <p className="lead">
          Deux exemplaires sur une page A4. Le cachet et les notes sont réservés à l’organisation.
        </p>
        {!detail.validation.valid && (
          <p className="error">Cette fiche comporte des choix à corriger.</p>
        )}
        {(arch.length > 5 || skills.length > 13 || spells.length > 8) && (
          <p className="note">
            La fiche papier a un nombre limité de lignes. Utilisez la version texte pour conserver
            tous les choix.
          </p>
        )}
        <div className="orga">
          <img src={src} alt="Aperçu de la fiche Chroniques de Kandorya en deux exemplaires" />
        </div>
        <div className="oacts">
          <button className="btn p" disabled={busy} onClick={() => download('pdf')}>
            Télécharger en PDF
          </button>
          <button className="btn s" disabled={busy} onClick={() => download('png')}>
            Télécharger en PNG
          </button>
          <button
            className="btn s"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setMessage('Fiche copiée.');
              } catch {
                setMessage('Sélectionnez le texte ci-dessous.');
              }
            }}
          >
            Copier en texte
          </button>
        </div>
        <p role="status">{message}</p>
        <details>
          <summary>Version texte</summary>
          <pre>{text}</pre>
        </details>
      </section>
    </main>
  );
}
