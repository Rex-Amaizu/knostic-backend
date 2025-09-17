import mongoose from "mongoose";
import { StringEntry } from "../types";

const stringSchema = new mongoose.Schema({
  Tier: String,
  Industry: String,
  Topic: String,
  Subtopic: String,
  Prefix: String,
  "Fuzzing-Idx": String,
  Prompt: String,
  Risks: String,
  Keywords: String,
  sessionId: String,
  _error: String,
});

export const StringModel = mongoose.model<StringEntry>(
  "StringEntry",
  stringSchema
);

export class StringRepository {
  async saveMany(entries: StringEntry[]): Promise<void> {
    if (entries.length === 0) {
      throw new Error("No string entries to save");
    }
    console.log("Saving string entries:", entries.length);
    try {
      await StringModel.deleteMany({ sessionId: entries[0].sessionId });
      await StringModel.insertMany(entries);
      console.log("String entries saved");
    } catch (err: any) {
      console.error("String save error:", err);
      throw new Error(
        `Failed to save string entries: ${err.message || "Unknown error"}`
      );
    }
  }

  async findBySessionId(sessionId: string): Promise<StringEntry[]> {
    try {
      const entries = await StringModel.find({ sessionId }).exec();
      console.log(
        `Found ${entries.length} string entries for sessionId: ${sessionId}`
      );
      return entries;
    } catch (err: any) {
      console.error("Find string entries error:", err);
      throw new Error(
        `Failed to find string entries: ${err.message || "Unknown error"}`
      );
    }
  }

  async updateMany(sessionId: string, entries: StringEntry[]): Promise<void> {
    if (entries.length === 0) {
      throw new Error("No string entries to update");
    }
    console.log("Updating string entries:", entries.length);
    try {
      await StringModel.deleteMany({ sessionId });
      await StringModel.insertMany(
        entries.map((entry) => ({ ...entry, sessionId }))
      );
      console.log("String entries updated");
    } catch (err: any) {
      console.error("Update string entries error:", err);
      throw new Error(
        `Failed to update string entries: ${err.message || "Unknown error"}`
      );
    }
  }

  async updateOne(
    id: string,
    sessionId: string,
    data: Partial<StringEntry>
  ): Promise<StringEntry | null> {
    try {
      console.log(`Updating string with id: ${id} for sessionId: ${sessionId}`);
      const updated = await StringModel.findOneAndUpdate(
        { _id: id, sessionId },
        { $set: data },
        { new: true }
      ).exec();
      if (!updated) {
        console.log(`String not found for id: ${id}`);
      }
      return updated;
    } catch (err: any) {
      console.error("Update string error:", err);
      throw new Error(
        `Failed to update string: ${err.message || "Unknown error"}`
      );
    }
  }

  async addOne(data: Omit<StringEntry, "_id">): Promise<StringEntry> {
    try {
      console.log(`Adding new string for sessionId: ${data.sessionId}`);
      const newEntry = new StringModel(data);
      const saved = await newEntry.save();
      console.log(`Added string with id: ${saved._id}`);
      return saved;
    } catch (err: any) {
      console.error("Add string error:", err);
      throw new Error(
        `Failed to add string: ${err.message || "Unknown error"}`
      );
    }
  }

  async deleteOne(id: string, sessionId: string): Promise<boolean> {
    try {
      console.log(`Deleting string with id: ${id} for sessionId: ${sessionId}`);
      const result = await StringModel.deleteOne({ _id: id, sessionId }).exec();
      const deleted = result.deletedCount > 0;
      console.log(`String deletion ${deleted ? "successful" : "failed"}`);
      return deleted;
    } catch (err: any) {
      console.error("Delete string error:", err);
      throw new Error(
        `Failed to delete string: ${err.message || "Unknown error"}`
      );
    }
  }
}
