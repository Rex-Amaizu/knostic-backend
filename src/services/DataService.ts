import { StringEntry, ClassificationEntry } from "../types";
import { ClassificationRepository } from "../repositories/ClassificationRepository";
import { StringModel } from "../repositories/StringRepository";
import { ClassificationModel } from "../repositories/ClassificationRepository";

const classRepo = new ClassificationRepository();

export class DataService {
  async validateStringUpdate(
    sessionId: string,
    id: string,
    data: Partial<StringEntry>
  ): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Ensure required fields for update
    if (data.Topic || data.Subtopic || data.Industry) {
      const topic =
        data.Topic || (await this.getStringById(id, sessionId))?.Topic;
      const subtopic =
        data.Subtopic || (await this.getStringById(id, sessionId))?.Subtopic;
      const industry =
        data.Industry || (await this.getStringById(id, sessionId))?.Industry;

      if (!topic || !subtopic || !industry) {
        errors.push("Topic, Subtopic, and Industry are required");
      } else {
        const classifications = await classRepo.findBySessionId(sessionId);
        const classMap = new Map<string, boolean>();
        classifications.forEach((c) => {
          classMap.set(`${c.Topic}-${c.SubTopic}-${c.Industry}`, true);
        });
        const key = `${topic}-${subtopic}-${industry}`;
        if (!classMap.has(key)) {
          errors.push(`Invalid combo: ${key} not in classifications`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  async validateStringAdd(
    sessionId: string,
    data: Omit<StringEntry, "_id" | "sessionId">
  ): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Ensure required fields
    if (!data.Topic || !data.Subtopic || !data.Industry) {
      errors.push("Topic, Subtopic, and Industry are required");
    } else {
      const classifications = await classRepo.findBySessionId(sessionId);
      const classMap = new Map<string, boolean>();
      classifications.forEach((c) => {
        classMap.set(`${c.Topic}-${c.SubTopic}-${c.Industry}`, true);
      });
      const key = `${data.Topic}-${data.Subtopic}-${data.Industry}`;
      if (!classMap.has(key)) {
        errors.push(`Invalid combo: ${key} not in classifications`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  async validateClassificationUpdate(
    sessionId: string,
    id: string,
    data: Partial<ClassificationEntry>
  ): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Ensure required fields for update
    if (data.Topic || data.SubTopic || data.Industry || data.Classification) {
      const topic =
        data.Topic || (await this.getClassificationById(id, sessionId))?.Topic;
      const subTopic =
        data.SubTopic ||
        (await this.getClassificationById(id, sessionId))?.SubTopic;
      const industry =
        data.Industry ||
        (await this.getClassificationById(id, sessionId))?.Industry;
      const classification =
        data.Classification ||
        (await this.getClassificationById(id, sessionId))?.Classification;

      if (!topic || !subTopic || !industry || !classification) {
        errors.push(
          "Topic, SubTopic, Industry, and Classification are required"
        );
      }
    }

    return { valid: errors.length === 0, errors };
  }

  async validateClassificationAdd(
    sessionId: string,
    data: Omit<ClassificationEntry, "_id" | "sessionId">
  ): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Ensure required fields
    if (
      !data.Topic ||
      !data.SubTopic ||
      !data.Industry ||
      !data.Classification
    ) {
      errors.push("Topic, SubTopic, Industry, and Classification are required");
    }

    return { valid: errors.length === 0, errors };
  }

  private async getStringById(
    id: string,
    sessionId: string
  ): Promise<StringEntry | null> {
    return await StringModel.findOne({ _id: id, sessionId }).exec();
  }

  private async getClassificationById(
    id: string,
    sessionId: string
  ): Promise<ClassificationEntry | null> {
    return await ClassificationModel.findOne({ _id: id, sessionId }).exec();
  }
}
