import React from 'react';
import { IonText } from '@ionic/react';
import { GatedOptionRow, type Blocker } from './GatedOptionRow';

type Spell = {
  code: string;
  label: string;
  baseCostPe: number;
  useRequirements?: Array<{ type: string; value?: string }>;
};

type Availability = { code: string; selectable: boolean; blockers: Blocker[] };

export function SpellPicker({
  spells,
  selected,
  availability,
  onToggle,
}: {
  spells: Spell[];
  selected: string[];
  availability: Availability[];
  onToggle: (code: string) => void;
}) {
  const availMap = new Map(availability.map((a) => [a.code, a]));

  return (
    <div>
      <h3 className="ion-padding-start">Sorts</h3>
      <IonText color="medium">
        <p className="ion-padding-start" style={{ fontSize: 13 }}>
          Achat : Magicien + Livre de Sorts (+ chaînes). Les conditions d&apos;utilisation sont
          informatives.
        </p>
      </IonText>
      {spells.map((s) => {
        const av = availMap.get(s.code) || { selectable: false, blockers: [] };
        const checked = selected.includes(s.code);
        const useLine = (s.useRequirements || [])
          .map((u) => u.value || u.type)
          .filter(Boolean)
          .join(' · ');
        return (
          <div key={s.code}>
            <GatedOptionRow
              label={`${s.label} (${s.baseCostPe} PE)`}
              detail={useLine || undefined}
              checked={checked}
              selectable={av.selectable}
              blockers={av.blockers || []}
              onToggle={() => onToggle(s.code)}
            />
          </div>
        );
      })}
    </div>
  );
}
