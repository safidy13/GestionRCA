import fs from 'fs';
import path from 'path';
import { pool } from '../config/db';
import { exec } from 'child_process';

export class RcaService {
  async insertRCAData(data: any): Promise<void> {
    const sql = `
      INSERT INTO suiviRCA (idIncident, statutRCA, emailDemandeurRCA, approbateurRCA, dateEnvoiRCA)
      VALUES (?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE statutRCA = VALUES(statutRCA)`;
    await pool.query(sql, [
      data.idIncident,
      data.rcaStatus || 'EN_ATTENTE',
      data.rcaRequestedBy,
      data.rcaApprovedBy
    ]);
  }

  async updateRCAData(idIncident: string, data: any): Promise<void> {
    // Ici on peut mettre à jour description, cause, action…
    const sql = `UPDATE suiviRCA SET statutRCA=?, dateEnvoiRCA=NOW() WHERE idIncident=?`;
    await pool.query(sql, [data.rcaStatus || 'EN_ATTENTE', idIncident]);
  }

  async approveRCA(idIncident: string, status: 'OK'|'NON_OK', comment?: string): Promise<void> {
    const statutRCA = status === 'OK' ? 'APPROUVÉ' : 'REJETÉ';
    const sql = `
      UPDATE suiviRCA SET statutRCA=?, dateApprobation=NOW() WHERE idIncident=?`;
    await pool.query(sql, [statutRCA, idIncident]);
    // ici tu peux stocker le commentaire dans une autre table si besoin
  }

  /*async fillHtmlTemplate(data: any): Promise<string> {
    const templatePath = path.join(__dirname, '../templates/rca-demandeur.html');
    let html = fs.readFileSync(templatePath, 'utf-8');

    for (const [key, value] of Object.entries(data)) {
      if (value && !Array.isArray(value)) {
        const regex = new RegExp(`{{${key}}}`, 'g');
        html = html.replace(regex, String(value));
      }
    }



    const outPath = `/opt/lampp/htdocs/rca-demandeur-${data.idIncident}.html`;
    console.log('Writing HTML to:', outPath);
    fs.writeFileSync(outPath, html);
    return outPath;
  }*/
  /**
   * Lit le template HTML et insère les valeurs du JSON dedans
   * @param data objet contenant les valeurs à injecter
   * @returns HTML complet sous forme de string
   */
  async fillHtmlTemplate(data: any): Promise<string> {
    const templatePath = path.join(__dirname, '../templates/rca-demandeur.html');
    let html = fs.readFileSync(templatePath, 'utf-8');

    for (const [key, rawVal] of Object.entries(data)) {
      const val = rawVal ?? '';

      // Remplir <input>
      const inputRegex = new RegExp(`(id="${key}"[^>]*value=")([^"]*)(")`, 'g');
      html = html.replace(
        inputRegex,
        (_, start, oldVal, end) =>
          `${start}${val}${end}${val ? ' disabled' : ''}`
      );

      // Remplir <textarea>
      const textareaRegex = new RegExp(
        `(<textarea[^>]*id="${key}"[^>]*>)([\\s\\S]*?)(</textarea>)`,
        'g'
      );
      html = html.replace(
        textareaRegex,
        (_, start, oldContent, end) => `${start}${val}${end}`
      );
      if (val) {
        const textareaDisableRegex = new RegExp(
          `(<textarea[^>]*id="${key}"[^>]*)>`,
          'g'
        );
        html = html.replace(textareaDisableRegex, `$1 disabled>`);
      }

      // Cocher radio / checkbox id="${clé}${valeur}"
      if (typeof val === 'string' || typeof val === 'number') {
        const checkRegex = new RegExp(
          `(<input[^>]*id="${key}${val}"[^>]*)>`,
          'g'
        );
        html = html.replace(checkRegex, `$1 checked disabled>`);
      }
    }

    return html;
  }

    

  async sendMail(to: string, subject: string, body: string): Promise<void> {
    const cmd = `echo "${body}" | mailx -s "${subject}" ${to}`;
    exec(cmd, (error) => {
      if (error) console.error('Erreur envoi mail:', error);
    });
  }
}
