'use server';
/**
 * @fileOverview This flow analyzes infrastructure damage photos and descriptions to categorize damage types and assign an initial severity score.
 *
 * - aiDamageValidation - A function that handles the AI damage validation process.
 * - AiDamageValidationInput - The input type for the aiDamageValidation function.
 * - AiDamageValidationOutput - The return type for the aiDamageValidation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiDamageValidationInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the infrastructure damage, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  description: z.string().describe("A citizen's description of the infrastructure damage."),
});
export type AiDamageValidationInput = z.infer<typeof AiDamageValidationInputSchema>;

const AiDamageValidationOutputSchema = z.object({
  damageType: z
    .string()
    .describe(
      'The categorized type of infrastructure damage. Examples: "Pothole", "Cracked Road Surface", "Damaged Sidewalk", "Broken Streetlight", "Clogged Drain", "Missing Manhole Cover", "Graffiti", "Damaged Guardrail", "Flooding", "Traffic Sign Damage".'
    ),
  severityScore: z
    .number()
    .int()
    .min(1)
    .max(5)
    .describe('An initial severity score for the damage, ranging from 1 (minor) to 5 (severe).'),
  notes: z.string().optional().describe('Any additional notes or observations about the damage.'),
});
export type AiDamageValidationOutput = z.infer<typeof AiDamageValidationOutputSchema>;

export async function aiDamageValidation(
  input: AiDamageValidationInput
): Promise<AiDamageValidationOutput> {
  return aiDamageValidationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiDamageValidationPrompt',
  input: { schema: AiDamageValidationInputSchema },
  output: { schema: AiDamageValidationOutputSchema },
  prompt: `You are an expert infrastructure damage analyst. Your task is to analyze images and descriptions of infrastructure damage and categorize the damage type, assign an initial severity score, and provide any relevant notes.\n\nBased on the following information:\n\nDescription: {{{description}}}\nPhoto: {{media url=photoDataUri}}\n\nCategorize the damage type and assign a severity score from 1 (minor) to 5 (severe). Provide additional notes if necessary.\nThe damage type should be concise and descriptive. Examples include: "Pothole", "Cracked Road Surface", "Damaged Sidewalk", "Broken Streetlight", "Clogged Drain", "Missing Manhole Cover", "Graffiti", "Damaged Guardrail", "Flooding", "Traffic Sign Damage".`,
});

const aiDamageValidationFlow = ai.defineFlow(
  {
    name: 'aiDamageValidationFlow',
    inputSchema: AiDamageValidationInputSchema,
    outputSchema: AiDamageValidationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('AI damage validation prompt did not return output.');
    }
    return output;
  }
);
