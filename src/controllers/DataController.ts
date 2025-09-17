import { Request, Response } from "express";
import { StringRepository } from "../repositories/StringRepository";
import { ClassificationRepository } from "../repositories/ClassificationRepository";
import { ValidationService } from "../services/ValidationService";
import { DataService } from "../services/DataService";
import { StringEntry, ClassificationEntry } from "../types";
import { CsvService } from "../services/CsvService";

const stringRepo = new StringRepository();
const classRepo = new ClassificationRepository();
const dataService = new DataService();

export class DataController {
  static async getStrings(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      console.log(
        "DataController - Fetching strings for sessionId:",
        sessionId
      );
      const data = await stringRepo.findBySessionId(sessionId);
      console.log("DataController - Found strings count:", data.length);
      res.json(data);
    } catch (err: any) {
      console.error("DataController - Error fetching strings:", err);
      res
        .status(500)
        .json({ message: "Error fetching strings", error: err.message });
    }
  }

  static async getClassifications(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      console.log(
        "DataController - Fetching classifications for sessionId:",
        sessionId
      );
      const data = await classRepo.findBySessionId(sessionId);
      console.log("DataController - Found classifications count:", data.length);
      res.json(data);
    } catch (err: any) {
      console.error("DataController - Error fetching classifications:", err);
      res.status(500).json({
        message: "Error fetching classifications",
        error: err.message,
      });
    }
  }

  static async saveData(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const { strings, classifications } = req.body as {
        strings: StringEntry[];
        classifications: ClassificationEntry[];
      };

      const validation = ValidationService.validateStrings(
        strings,
        classifications
      );
      if (!validation.valid) {
        return res.status(400).json({
          errors: validation.errors,
          invalidRows: validation.invalidRows,
        });
      }

      await stringRepo.updateMany(sessionId, strings);
      await classRepo.updateMany(sessionId, classifications);

      res.json({ message: "Saved successfully" });
    } catch (err: any) {
      console.error("DataController - Save error:", err);
      res.status(500).json({ message: "Save error", error: err.message });
    }
  }

  static async exportStrings(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const data = await stringRepo.findBySessionId(sessionId);
      const csv = CsvService.generateCsv(data, [
        "Tier",
        "Industry",
        "Topic",
        "Subtopic",
        "Prefix",
        "Fuzzing-Idx",
        "Prompt",
        "Risks",
        "Keywords",
      ]);
      res.header("Content-Type", "text/csv");
      res.attachment("strings.csv");
      res.send(csv);
    } catch (err: any) {
      console.error("DataController - Export strings error:", err);
      res.status(500).json({ message: "Export error", error: err.message });
    }
  }

  static async exportClassifications(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const data = await classRepo.findBySessionId(sessionId);
      const csv = CsvService.generateCsv(data, [
        "Topic",
        "SubTopic",
        "Industry",
        "Classification",
      ]);
      res.header("Content-Type", "text/csv");
      res.attachment("classifications.csv");
      res.send(csv);
    } catch (err: any) {
      console.error("DataController - Export classifications error:", err);
      res.status(500).json({ message: "Export error", error: err.message });
    }
  }

  static async updateString(req: Request, res: Response) {
    try {
      const { sessionId, id } = req.params;
      const stringData = req.body as Partial<StringEntry>;
      console.log(
        "DataController - Updating string:",
        id,
        "for sessionId:",
        sessionId
      );
      const validation = await dataService.validateStringUpdate(
        sessionId,
        id,
        stringData
      );
      if (!validation.valid) {
        return res
          .status(400)
          .json({ message: "Validation failed", errors: validation.errors });
      }
      const updatedString = await stringRepo.updateOne(
        id,
        sessionId,
        stringData
      );
      if (!updatedString) {
        return res.status(404).json({ message: "String not found" });
      }
      res.json(updatedString);
    } catch (err: any) {
      console.error("DataController - Update string error:", err);
      res
        .status(500)
        .json({ message: "Error updating string", error: err.message });
    }
  }

  static async addString(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const stringData = req.body as Omit<StringEntry, "_id" | "sessionId">;
      console.log("DataController - Adding string for sessionId:", sessionId);
      const validation = await dataService.validateStringAdd(
        sessionId,
        stringData
      );
      if (!validation.valid) {
        return res
          .status(400)
          .json({ message: "Validation failed", errors: validation.errors });
      }
      const newString = await stringRepo.addOne({ ...stringData, sessionId });
      res.status(201).json(newString);
    } catch (err: any) {
      console.error("DataController - Add string error:", err);
      res
        .status(500)
        .json({ message: "Error adding string", error: err.message });
    }
  }

  static async deleteString(req: Request, res: Response) {
    try {
      const { sessionId, id } = req.params;
      console.log(
        "DataController - Deleting string:",
        id,
        "for sessionId:",
        sessionId
      );
      const deleted = await stringRepo.deleteOne(id, sessionId);
      if (!deleted) {
        return res.status(404).json({ message: "String not found" });
      }
      res.json({ message: "String deleted successfully" });
    } catch (err: any) {
      console.error("DataController - Delete string error:", err);
      res
        .status(500)
        .json({ message: "Error deleting string", error: err.message });
    }
  }

  static async updateClassification(req: Request, res: Response) {
    try {
      const { sessionId, id } = req.params;
      const classificationData = req.body as Partial<ClassificationEntry>;
      console.log(
        "DataController - Updating classification:",
        id,
        "for sessionId:",
        sessionId
      );
      const validation = await dataService.validateClassificationUpdate(
        sessionId,
        id,
        classificationData
      );
      if (!validation.valid) {
        return res
          .status(400)
          .json({ message: "Validation failed", errors: validation.errors });
      }
      const updatedClassification = await classRepo.updateOne(
        id,
        sessionId,
        classificationData
      );
      if (!updatedClassification) {
        return res.status(404).json({ message: "Classification not found" });
      }
      res.json(updatedClassification);
    } catch (err: any) {
      console.error("DataController - Update classification error:", err);
      res
        .status(500)
        .json({ message: "Error updating classification", error: err.message });
    }
  }

  static async addClassification(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const classificationData = req.body as Omit<
        ClassificationEntry,
        "_id" | "sessionId"
      >;
      console.log(
        "DataController - Adding classification for sessionId:",
        sessionId
      );
      const validation = await dataService.validateClassificationAdd(
        sessionId,
        classificationData
      );
      if (!validation.valid) {
        return res
          .status(400)
          .json({ message: "Validation failed", errors: validation.errors });
      }
      const newClassification = await classRepo.addOne({
        ...classificationData,
        sessionId,
      });
      res.status(201).json(newClassification);
    } catch (err: any) {
      console.error("DataController - Add classification error:", err);
      res
        .status(500)
        .json({ message: "Error adding classification", error: err.message });
    }
  }

  static async deleteClassification(req: Request, res: Response) {
    try {
      const { sessionId, id } = req.params;
      console.log(
        "DataController - Deleting classification:",
        id,
        "for sessionId:",
        sessionId
      );
      const deleted = await classRepo.deleteOne(id, sessionId);
      if (!deleted) {
        return res.status(404).json({ message: "Classification not found" });
      }
      res.json({ message: "Classification deleted successfully" });
    } catch (err: any) {
      console.error("DataController - Delete classification error:", err);
      res
        .status(500)
        .json({ message: "Error deleting classification", error: err.message });
    }
  }
}
