'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a concise and compelling project description
 * for donors based on an approved infrastructure damage report. It helps transform raw report data
 * into donor-centric content.
 *
 * - generateDonorProjectDescription - The wrapper function to call the Genkit flow.
 * - GenerateDonorProjectDescriptionInput - The input type for the flow.
 * - GenerateDonorProjectDescriptionOutput - The output type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateDonorProjectDescriptionInputSchema = z.object({
  damageType: z.string().describe('The categorized type of infrastructure damage (e.g., pothole, street light outage).'),
  severityScore: z.number().min(1).max(10).describe('An AI-determined score indicating the severity of the damage, from 1 (minor) to 10 (critical).'),
  initialDescription: z.string().describe('The original description of the problem provided by the citizen.'),
  locationDescription: z.string().describe('A human-readable description of the damage location.'),
  repairCost: z.number().min(0).describe('The estimated financial cost to repair the damage, determined by administration.'),
  technicalSpecs: z.string().describe('Any specific technical requirements or specifications for the repair, set by administration.'),
});
export type GenerateDonorProjectDescriptionInput = z.infer<typeof GenerateDonorProjectDescriptionInputSchema>;

const GenerateDonorProjectDescriptionOutputSchema = z.object({
  title: z.string().describe('A catchy and engaging title for the donation project.'),
  description: z.string().describe('A compelling, donor-focused description of the problem, its impact, and the proposed solution.'),
  impactStatement: z.string().describe('A concise statement highlighting the positive community impact of the repair.'),
});
export type GenerateDonorProjectDescriptionOutput = z.infer<typeof GenerateDonorProjectDescriptionOutputSchema>;

export async function generateDonorProjectDescription(input: GenerateDonorProjectDescriptionInput): Promise<GenerateDonorProjectDescriptionOutput> {
  return generateDonorProjectDescriptionFlow(input);
}

const generateDonorProjectDescriptionPrompt = ai.definePrompt({
  name: 'generateDonorProjectDescriptionPrompt',
  input: { schema: GenerateDonorProjectDescriptionInputSchema },
  output: { schema: GenerateDonorProjectDescriptionOutputSchema },
  prompt: `You are an expert fundraiser and copywriter for a public infrastructure repair initiative called 'BinaaConnect'.
Your goal is to create a compelling and concise project description to encourage donations from the community.
Focus on the problem, its immediate impact on citizens, and the positive outcome of the repair.

Here are the details of an approved infrastructure damage report:
Damage Type: {{{damageType}}}
Severity Score (1-10): {{{severityScore}}}
Initial Citizen Report: "{{{initialDescription}}}"
Location: {{{locationDescription}}}
Estimated Repair Cost: {{{repairCost}}} SAR
Technical Specifications: {{{technicalSpecs}}}

Craft a project title, a detailed description for donors, and a clear statement of the repair's community impact.

Output MUST be a JSON object with the following structure, adhering to the descriptions provided:
{
  "title": "A catchy and engaging title for the donation project.",
  "description": "A compelling, donor-focused description of the problem, its impact, and the proposed solution. Be persuasive and highlight the benefits to the community.",
  "impactStatement": "A concise statement highlighting the positive community impact of the repair. Emphasize improved safety, quality of life, or accessibility."
}`,
});

const generateDonorProjectDescriptionFlow = ai.defineFlow(
  {
    name: 'generateDonorProjectDescriptionFlow',
    inputSchema: GenerateDonorProjectDescriptionInputSchema,
    outputSchema: GenerateDonorProjectDescriptionOutputSchema,
  },
  async (input) => {
    const { output } = await generateDonorProjectDescriptionPrompt(input);
    return output!;
  }
);
