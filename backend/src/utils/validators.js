const { z } = require("zod");

const roomSchema = z.object({
  roomId: z.string().trim().min(4).max(64),
  username: z.string().trim().min(2).max(32),
  language: z.string().trim().min(2).max(24).optional()
});

const codeChangeSchema = z.object({
  roomId: z.string().trim().min(4).max(64),
  code: z.string(),
  language: z.string().trim().min(2).max(24).optional(),
  baseVersion: z.number().int().min(0).default(0)
});

module.exports = { roomSchema, codeChangeSchema };
