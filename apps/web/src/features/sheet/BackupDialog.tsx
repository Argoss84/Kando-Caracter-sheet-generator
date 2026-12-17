import React, { useRef, useState } from 'react';
import { serializeDraft, readDraft } from './backup';
import type { Draft, Entry } from './sheetModel';

export function BackupDialog({
  draft,
  catalog,
  restore,
}: {
  draft: Draft;
  catalog: Entry[];
  restore?: (draft: Draft) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [incoming, setIncoming] = useState<Draft>();
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const backup = serializeDraft(draft);
  function download() {
    const url = URL.createObjectURL(new Blob([backup], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kandorya-personnage.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  function check(value: string) {
    setError('');
    setIncoming(undefined);
    try {
      setIncoming(readDraft(value, catalog));
    } catch {
      setError(
        'Sauvegarde incompatible. Choisissez un fichier de cette application dont les choix figurent au catalogue.',
      );
    }
  }
  async function load(file?: File) {
    if (!file) return;
    setIncoming(undefined);
    if (file.size > 500000) {
      setError('Fichier trop volumineux.');
      return;
    }
    try {
      const content = await file.text();
      setText(content);
      check(content);
    } catch {
      setError('Lecture du fichier impossible.');
    }
  }
  return (
    <>
      <button
        className="btn"
        onClick={() => {
          setText(backup);
          setIncoming(undefined);
          setError('');
          ref.current?.showModal();
        }}
      >
        {restore ? 'Sauvegarder / charger' : 'Sauvegarder'}
      </button>
      <dialog ref={ref} aria-label="Sauvegarder ou charger les choix du personnage">
        <h3>Sauvegarde du personnage</h3>
        <p className="lead">
          Le fichier contient le nom, la race, les archétypes, les compétences et les sorts. Les PE
          et les académies restent liés à votre compte.
        </p>
        <button className="btn p" onClick={download}>
          Enregistrer dans un fichier
        </button>
        {restore && (
          <label
            className="file-drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              load(e.dataTransfer.files[0]);
            }}
          >
            Ouvrir ou déposer un fichier de sauvegarde
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                load(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
        )}
        <details>
          <summary>Sauvegarde en texte</summary>
          <textarea
            aria-label="Code du personnage"
            value={text}
            readOnly={!restore}
            onChange={(e) => {
              setIncoming(undefined);
              setText(e.target.value);
            }}
          />
          {restore && (
            <button className="btn s" onClick={() => check(text)}>
              Vérifier ce code
            </button>
          )}
        </details>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {incoming && restore && (
          <div className="note">
            <p>
              Remplacer le nom et les choix du brouillon actuel par ceux de « {incoming.name} » ?
            </p>
            <button
              className="btn p"
              onClick={() => {
                restore(incoming);
                ref.current?.close();
              }}
            >
              Remplacer mes choix
            </button>
          </div>
        )}
        <div className="dl-a">
          <button className="btn s" onClick={() => ref.current?.close()}>
            Fermer
          </button>
        </div>
      </dialog>
    </>
  );
}
