import type { Express } from "express";
import { createServer, type Server } from "node:http";
import multer from "multer";
import { PDFDocument } from "pdf-lib";
import AdmZip from "adm-zip";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

async function countPdfPages(buffer: Buffer): Promise<number> {
  try {
    const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    return pdfDoc.getPageCount();
  } catch (e) {
    const content = buffer.toString("latin1");
    const matches = content.match(/\/Type\s*\/Page[^s]/g);
    return matches ? matches.length : 1;
  }
}

function countDocxPages(buffer: Buffer): number {
  try {
    const zip = new AdmZip(buffer);
    const appXml = zip.getEntry("docProps/app.xml");
    if (appXml) {
      const xmlContent = appXml.getData().toString("utf-8");
      const pagesMatch = xmlContent.match(/<Pages>(\d+)<\/Pages>/);
      if (pagesMatch) {
        return parseInt(pagesMatch[1], 10) || 1;
      }
    }

    const docXml = zip.getEntry("word/document.xml");
    if (docXml) {
      const xmlContent = docXml.getData().toString("utf-8");
      const sectionBreaks = (xmlContent.match(/<w:sectPr/g) || []).length;
      const pageBreaks = (xmlContent.match(/<w:br w:type="page"/g) || []).length;
      return Math.max(1, sectionBreaks + pageBreaks);
    }

    return 1;
  } catch {
    return 1;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/count-pages", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Nenhum arquivo enviado" });
      }

      const { originalname, mimetype, buffer } = req.file;
      const fileName = originalname.toLowerCase();
      let pageCount = 1;

      if (mimetype === "application/pdf" || fileName.endsWith(".pdf")) {
        pageCount = await countPdfPages(buffer);
      } else if (
        mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        fileName.endsWith(".docx")
      ) {
        pageCount = countDocxPages(buffer);
      } else if (
        mimetype === "application/msword" ||
        fileName.endsWith(".doc")
      ) {
        const sizeKB = buffer.length / 1024;
        pageCount = Math.max(1, Math.round(sizeKB / 30));
      } else if (mimetype.startsWith("image/")) {
        pageCount = 1;
      }

      return res.json({
        pageCount: Math.max(1, pageCount),
        fileName: originalname,
        fileSize: buffer.length,
        mimeType: mimetype,
      });
    } catch (error) {
      console.error("Error counting pages:", error);
      return res.status(500).json({ error: "Erro ao processar o arquivo" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
