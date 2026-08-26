import React from 'react';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { useParams } from 'react-router-dom';
import { SheetEditor } from '../features/sheet/SheetEditor';

const SheetEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/sheets" />
          </IonButtons>
          <IonTitle>Éditer la fiche</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <SheetEditor id={id} />
      </IonContent>
    </IonPage>
  );
};

export default SheetEditPage;
