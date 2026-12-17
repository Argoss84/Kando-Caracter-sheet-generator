import { z } from 'zod';

const count = z.number().int().nonnegative();
export const fairCountsSchema = z
  .object({
    summer: count,
    interYears: count,
    early2011: count,
    early2012: count,
    early2013: count,
  })
  .strict();

export const characterCreateSchema = z.object({
  name: z.string().min(1).max(120),
  raceCode: z.string().optional(),
  fairCounts: fairCountsSchema.optional(),
});

export const characterPatchSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  raceCode: z.string().nullable().optional(),
  archetypeCodes: z.array(z.string()).optional(),
  skillCodes: z.array(z.string()).optional(),
  spellCodes: z.array(z.string()).optional(),
  academyPlan: z
    .array(
      z
        .object({
          disciplineCode: z.string().min(1).max(120),
          path: z.enum(['STANDARD', 'SQUIRE']),
          choices: z.array(z.string().min(1).max(160).nullable()).max(5),
          pendingHours: z.number().int().nonnegative().optional(),
        })
        .strict(),
    )
    .max(3)
    .optional(),
});

export type CharacterCreateInput = z.infer<typeof characterCreateSchema>;
export type CharacterPatchInput = z.infer<typeof characterPatchSchema>;
