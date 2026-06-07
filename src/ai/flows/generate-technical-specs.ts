'use server';
/**
 * @fileOverview A Genkit flow for generating preliminary technical specifications for infrastructure repair.
 *
 * - generateTechnicalSpecs - A function that handles the generation of technical specifications.
 * - GenerateTechnicalSpecsInput - The input type for the generateTechnicalSpecs function.
 * - GenerateTechnicalSpecsOutput - The return type for the generateTechnicalSpecs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTechnicalSpecsInputSchema = z.object({
  damageType: z
    .string()
    .describe('The type of infrastructure damage (e.g., pothole, cracked pavement, broken light).'),
  severity: z
    .enum(['low', 'medium', 'high', 'critical'])
    .describe('The severity level of the damage.'),
  description: z.string().describe('A detailed description of the damage.'),
  photoDataUri: z
    .string()
    .optional()
    .describe(
      "An optional photo of the damage, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  locationDescription: z
    .string()
    .optional()
    .describe('A description of the location where the damage occurred.'),
});
export type GenerateTechnicalSpecsInput = z.infer<
  typeof GenerateTechnicalSpecsInputSchema
>;

const GenerateTechnicalSpecsOutputSchema = z.object({
  recommendedMaterial: z
    .string()
    .describe('The recommended material for the repair (e.g., asphalt, concrete, LED bulb).'),
  repairDepthOrSize: z
    .string()
    .describe('The suggested depth or size of the repair (e.g., 5cm, 2sqm, specific bulb wattage).'),
  estimatedTimeHours: z.number().describe('Estimated time in hours for the repair to be completed.'),
  additionalNotes: z
    .string()
    .describe('Any additional technical notes or considerations for the repair.'),
});
export type GenerateTechnicalSpecsOutput = z.infer<
  typeof GenerateTechnicalSpecsOutputSchema
>;

export async function generateTechnicalSpecs(
  input: GenerateTechnicalSpecsInput
): Promise<GenerateTechnicalSpecsOutput> {
  return generateTechnicalSpecsFlow(input);
}

const generateTechnicalSpecsPrompt = ai.definePrompt({
  name: 'generateTechnicalSpecsPrompt',
  input: {schema: GenerateTechnicalSpecsInputSchema},
  output: {schema: GenerateTechnicalSpecsOutputSchema},
  prompt: `You are an expert civil engineer and infrastructure repair specialist. Your task is to analyze a damage report and suggest preliminary technical specifications for its repair.

Based on the following damage details, provide recommended material, repair depth or size, estimated time in hours, and any additional technical notes.

Damage Type: {{{damageType}}}
Severity: {{{severity}}}
Description: {{{description}}}
Location: {{{locationDescription}}}

{{#if photoDataUri}}Photo of Damage: {{media url=photoDataUri}}{{/if}}

Please respond with concise and practical technical specifications.
`,
});

const generateTechnicalSpecsFlow = ai.defineFlow(
  {
    name: 'generateTechnicalSpecsFlow',
    inputSchema: GenerateTechnicalSpecsInputSchema,
    outputSchema: GenerateTechnicalSpecsOutputSchema,
  },
  async input => {
    const {output} = await generateTechnicalSpecsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate technical specifications.');
    }
    return output;
  }
);
