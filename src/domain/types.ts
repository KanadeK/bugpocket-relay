import { z } from 'zod';

export const rectangleSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  width: z.number().int().positive(),
  height: z.number().int().positive()
});

export const deviceMetadataSchema = z.object({
  platform: z.enum(['ios', 'android', 'web', 'unknown']),
  osVersion: z.string().min(1),
  appVersion: z.string().min(1),
  screenWidth: z.number().int().positive(),
  screenHeight: z.number().int().positive(),
  timezone: z.string().min(1),
  locale: z.string().min(2)
});

export const noteSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['text', 'voice']),
  body: z.string().min(1),
  createdAt: z.string().datetime()
});

export const attachmentSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['screenshot', 'video', 'audio']),
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  bytes: z.custom<Uint8Array<ArrayBufferLike>>((value) => value instanceof Uint8Array, {
    message: 'Attachment bytes must be a Uint8Array'
  }),
  redactions: z.array(rectangleSchema).default([])
});

export const organizedReportSchema = z.object({
  summary: z.string().min(1),
  stepsToReproduce: z.array(z.string().min(1)).min(1),
  expectedResult: z.string().min(1),
  actualResult: z.string().min(1),
  environment: z.array(z.string().min(1)).min(1)
});

export const bugSessionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  device: deviceMetadataSchema,
  notes: z.array(noteSchema),
  attachments: z.array(attachmentSchema),
  report: organizedReportSchema.optional()
});

export type Rectangle = z.infer<typeof rectangleSchema>;
export type DeviceMetadata = z.infer<typeof deviceMetadataSchema>;
export type Note = z.infer<typeof noteSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;
export type OrganizedReport = z.infer<typeof organizedReportSchema>;
export type BugSession = z.infer<typeof bugSessionSchema>;

export interface ExportedPackage {
  issueMarkdown: string;
  manifestJson: string;
  zipBytes: Uint8Array<ArrayBufferLike>;
  checksumSha256: string;
}
