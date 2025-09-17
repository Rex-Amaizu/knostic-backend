import mongoose from "mongoose";
import { ClassificationEntry } from "../types";

const classificationSchema = new mongoose.Schema({
  Topic: String,
  SubTopic: String,
  Industry: String,
  Classification: String,
  sessionId: String,
});

export const ClassificationModel = mongoose.model<ClassificationEntry>(
  "ClassificationEntry",
  classificationSchema
);

export class ClassificationRepository {
  async saveMany(entries: ClassificationEntry[]): Promise<void> {
    if (entries.length === 0) {
      throw new Error("No classification entries to save");
    }
    console.log("Saving classification entries:", entries.length);
    try {
      await ClassificationModel.deleteMany({ sessionId: entries[0].sessionId });
      await ClassificationModel.insertMany(entries);
      console.log("Classification entries saved");
    } catch (err: any) {
      console.error("Classification save error:", err);
      throw new Error(
        `Failed to save classification entries: ${
          err.message || "Unknown error"
        }`
      );
    }
  }

  async findBySessionId(sessionId: string): Promise<ClassificationEntry[]> {
    try {
      const entries = await ClassificationModel.find({ sessionId }).exec();
      console.log(
        `Found ${entries.length} classification entries for sessionId: ${sessionId}`
      );
      return entries;
    } catch (err: any) {
      console.error("Find classification entries error:", err);
      throw new Error(
        `Failed to find classification entries: ${
          err.message || "Unknown error"
        }`
      );
    }
  }

  async updateMany(
    sessionId: string,
    entries: ClassificationEntry[]
  ): Promise<void> {
    if (entries.length === 0) {
      throw new Error("No classification entries to update");
    }
    console.log("Updating classification entries:", entries.length);
    try {
      await ClassificationModel.deleteMany({ sessionId });
      await ClassificationModel.insertMany(
        entries.map((entry) => ({ ...entry, sessionId }))
      );
      console.log("Classification entries updated");
    } catch (err: any) {
      console.error("Update classification entries error:", err);
      throw new Error(
        `Failed to update classification entries: ${
          err.message || "Unknown error"
        }`
      );
    }
  }

  async updateOne(
    id: string,
    sessionId: string,
    data: Partial<ClassificationEntry>
  ): Promise<ClassificationEntry | null> {
    try {
      console.log(
        `Updating classification with id: ${id} for sessionId: ${sessionId}`
      );
      const updated = await ClassificationModel.findOneAndUpdate(
        { _id: id, sessionId },
        { $set: data },
        { new: true }
      ).exec();
      if (!updated) {
        console.log(`Classification not found for id: ${id}`);
      }
      return updated;
    } catch (err: any) {
      console.error("Update classification error:", err);
      throw new Error(
        `Failed to update classification: ${err.message || "Unknown error"}`
      );
    }
  }

  async addOne(
    data: Omit<ClassificationEntry, "_id">
  ): Promise<ClassificationEntry> {
    try {
      console.log(`Adding new classification for sessionId: ${data.sessionId}`);
      const newEntry = new ClassificationModel(data);
      const saved = await newEntry.save();
      console.log(`Added classification with id: ${saved._id}`);
      return saved;
    } catch (err: any) {
      console.error("Add classification error:", err);
      throw new Error(
        `Failed to add classification: ${err.message || "Unknown error"}`
      );
    }
  }

  async deleteOne(id: string, sessionId: string): Promise<boolean> {
    try {
      console.log(
        `Deleting classification with id: ${id} for sessionId: ${sessionId}`
      );
      const result = await ClassificationModel.deleteOne({
        _id: id,
        sessionId,
      }).exec();
      const deleted = result.deletedCount > 0;
      console.log(
        `Classification deletion ${deleted ? "successful" : "failed"}`
      );
      return deleted;
    } catch (err: any) {
      console.error("Delete classification error:", err);
      throw new Error(
        `Failed to delete classification: ${err.message || "Unknown error"}`
      );
    }
  }
}
