import { z } from 'zod';

export const characterCreateSchema = z.object({
  name: z.string().min(1).max(120),
  raceCode: z.string().optional(),
});

export const characterPatchSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  raceCode: z.string().nullable().optional(),
  archetypeCodes: z.array(z.string()).optional(),
  skillCodes: z.array(z.string()).optional(),
  spellCodes: z.array(z.string()).optional(),
});

export type CharacterCreateInput = z.infer<typeof characterCreateSchema>;
export type CharacterPatchInput = z.infer<typeof characterPatchSchema>;
