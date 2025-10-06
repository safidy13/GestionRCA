import { Request, Response } from 'express';
import { RcaService } from '../services/rca.service';

const service = new RcaService();

export const createRCA = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    await service.insertRCAData(data);
    const filePath = await service.fillHtmlTemplate(data);

    /*if (data.rca_recipients_emails) {
      for (const email of data.rca_recipients_emails) {
        await service.sendMail(
          email,
          `Fiche RCA - ${data.idIncident}`,
          `Veuillez consulter le lien : ${filePath}`
        );
      }
    }*/
    res.json({ message: 'Fiche RCA générée', file: filePath });
  } catch (error) {
    res.status(500).json({ message: 'Erreur création RCA', error });
  }
};

export const updateRCA = async (req: Request, res: Response) => {
  try {
    const { idIncident } = req.params;
    await service.updateRCAData(idIncident, req.body);
    res.json({ message: 'Fiche RCA mise à jour' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour RCA', error });
  }
};

export const approveRCA = async (req: Request, res: Response) => {
  try {
    const { idIncident } = req.params;
    const { status, comment } = req.body; // status = 'OK' ou 'NON_OK'
    await service.approveRCA(idIncident, status, comment);
    res.json({ message: `Fiche RCA ${status === 'OK' ? 'approuvée' : 'rejetée'}` });
  } catch (error) {
    res.status(500).json({ message: 'Erreur approbation RCA', error });
  }
};
