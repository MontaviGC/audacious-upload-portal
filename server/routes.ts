import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { uploadFormSchema } from "@shared/schema";
import { processUpload, sendLinkToTeamMember } from "./upload-service";
import { z } from "zod";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/upload", upload.array("files", 10), async (req, res) => {
    try {
      const formDataResult = uploadFormSchema.safeParse(req.body);
      
      if (!formDataResult.success) {
        return res.status(400).json({ 
          error: "Invalid form data", 
          details: formDataResult.error.errors 
        });
      }

      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const result = await processUpload(formDataResult.data, files);

      return res.json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error("Upload error:", error);
      return res.status(500).json({ 
        error: "Upload failed", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  const shareWithTeamSchema = z.object({
    teamMemberEmail: z.string().email(),
    businessName: z.string(),
    folderUrl: z.string().url()
  });

  app.post("/api/share-with-team", async (req, res) => {
    try {
      const result = shareWithTeamSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid request", 
          details: result.error.errors 
        });
      }

      await sendLinkToTeamMember(
        result.data.teamMemberEmail,
        result.data.businessName,
        result.data.folderUrl
      );

      return res.json({ success: true });
    } catch (error) {
      console.error("Share error:", error);
      return res.status(500).json({ 
        error: "Failed to send email", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  return httpServer;
}
