import { Report } from "@shared/schema";

export async function generatePDF(report: Report): Promise<Buffer> {
  // In a real implementation, this would use a PDF generation library like puppeteer or wkhtmltopdf
  // For now, we'll create a simple HTML-to-PDF mock
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Rapport d'Adéquation - ${report.title}</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
            h1 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
            h2 { color: #374151; margin-top: 30px; }
            .highlight { background-color: #fef3c7; padding: 2px 4px; border-radius: 3px; }
            .header { text-align: center; margin-bottom: 40px; }
            .footer { margin-top: 40px; font-size: 12px; color: #6b7280; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>${report.title}</h1>
            <p>Généré le ${new Date().toLocaleDateString('fr-FR')}</p>
        </div>
        
        <div class="content">
            ${typeof report.content === 'string' ? report.content : JSON.stringify(report.content)}
        </div>
        
        <div class="footer">
            <p>Ce rapport a été généré automatiquement par Structura</p>
            <p>ID du rapport: ${report.id}</p>
        </div>
    </body>
    </html>
  `;

  // In a real implementation, you would convert HTML to PDF here
  // For demonstration, we return the HTML as a buffer
  return Buffer.from(htmlContent, 'utf-8');
}

export function getMimeType(): string {
  return 'application/pdf';
}

export function getFileName(reportTitle: string): string {
  const sanitized = reportTitle.replace(/[^a-zA-Z0-9\-_]/g, '_');
  const timestamp = new Date().toISOString().split('T')[0];
  return `rapport_${sanitized}_${timestamp}.pdf`;
}
