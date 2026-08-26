import React, { useEffect, useState } from 'react';
import { IonButton, IonItem, IonLabel, IonList, IonSelect, IonSelectOption, IonText } from '@ionic/react';
import { api } from '../../api/client';
import { HoursValidation } from './HoursValidation';

type Enrollment = { id: string; disciplineCode: string; rankCode: string; arcaneCount: number };
type Discipline = { code: string; academyCode: string };

export function AcademyPanel({ characterId }: { characterId: string }) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [selected, setSelected] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [e, d] = await Promise.all([
      api<Enrollment[]>(`/academy/characters/${characterId}/enrollments`),
      api<Discipline[]>('/academy/disciplines'),
    ]);
    setEnrollments(e);
    setDisciplines(d);
    if (d[0]) setSelected(d[0].code);
  };

  useEffect(() => {
    load().catch(console.error);
  }, [characterId]);

  const enroll = async () => {
    try {
      await api(`/academy/characters/${characterId}/enrollments`, {
        method: 'POST',
        body: JSON.stringify({ disciplineCode: selected }),
      });
      setMsg('Inscrit');
      await load();
    } catch {
      setMsg('Inscription refusée (plafond disciplines)');
    }
  };

  const addHour = async (disciplineCode: string) => {
    try {
      await api(`/academy/characters/${characterId}/hours`, {
        method: 'POST',
        body: JSON.stringify({ disciplineCode, hours: 1 }),
      });
      setMsg('Heure / Arcane ajouté');
      await load();
    } catch {
      setMsg('Échec (plafond Arcanes?)');
    }
  };

  return (
    <div className="ion-padding">
      <h3>Académies</h3>
      <IonItem>
        <IonLabel>Discipline</IonLabel>
        <IonSelect value={selected} onIonChange={(e) => setSelected(String(e.detail.value))}>
          {disciplines.map((d) => (
            <IonSelectOption key={d.code} value={d.code}>
              {d.academyCode} / {d.code}
            </IonSelectOption>
          ))}
        </IonSelect>
      </IonItem>
      <IonButton size="small" onClick={enroll}>
        S’inscrire
      </IonButton>
      <IonList>
        {enrollments.map((e) => (
          <IonItem key={e.id}>
            <IonLabel>
              <h2>
                {e.disciplineCode} — {e.rankCode}
              </h2>
              <p>Arcanes: {e.arcaneCount}</p>
              <IonButton size="small" onClick={() => addHour(e.disciplineCode)}>
                +1 heure / Arcane
              </IonButton>
              <HoursValidation characterId={characterId} disciplineCode={e.disciplineCode} />
            </IonLabel>
          </IonItem>
        ))}
      </IonList>
      {msg && (
        <IonText>
          <p>{msg}</p>
        </IonText>
      )}
    </div>
  );
}
