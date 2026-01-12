'use server';

/**
 * @fileOverview A flow that generates a video shot description from a title,
 * with context from the video session.
 *
 * - generateShotDescription - A function that generates a description.
 * - GenerateShotDescriptionInput - The input type.
 * - GenerateShotDescriptionOutput - The output type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateShotDescriptionInputSchema = z.object({
  title: z.string().describe('The title of the video shot.'),
  sessionTitle: z.string().describe('The title of the video session.'),
  sessionDescription: z
    .string()
    .describe('The description of the video session.'),
});
export type GenerateShotDescriptionInput = z.infer<
  typeof GenerateShotDescriptionInputSchema
>;

const GenerateShotDescriptionOutputSchema = z.object({
  description: z
    .string()
    .describe('The generated description for the video shot.'),
});
export type GenerateShotDescriptionOutput = z.infer<
  typeof GenerateShotDescriptionOutputSchema
>;

export async function generateShotDescription(
  input: GenerateShotDescriptionInput
): Promise<GenerateShotDescriptionOutput> {
  return generateShotDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateShotDescriptionPrompt',
  input: {schema: GenerateShotDescriptionInputSchema},
  output: {schema: GenerateShotDescriptionOutputSchema},
  prompt: `You are an expert in cinematography and script writing. Based on the provided shot title and the overall video session context, generate a concise and compelling description for the video shot.

Video Session Title: {{{sessionTitle}}}
Video Session Description: {{{sessionDescription}}}

Shot Title: {{{title}}}
`,
});

const generateShotDescriptionFlow = ai.defineFlow(
  {
    name: 'generateShotDescriptionFlow',
    inputSchema: GenerateShotDescriptionInputSchema,
    outputSchema: GenerateShotDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
