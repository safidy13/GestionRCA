export interface RcaRecord {
  idIncident: string;
  statutRCA: 'APPROUVÉ' | 'EN_ATTENTE' | 'REJETÉ';
  emailDemandeurRCA: string;
  approbateurRCA: string;
  dateEnvoiRCA?: Date;
  dateApprobation?: Date;
}