'use server';

/**
 * @fileOverview A flow that generates a video session description from a title.
 *
 * - generateDescriptionFromTitle - A function that generates a description.
 * - GenerateDescriptionFromTitleInput - The input type.
 * - GenerateDescriptionFromTitleOutput - The output type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDescriptionFromTitleInputSchema = z.object({
  title: z.string().describe('The title of the video session.'),
});
export type GenerateDescriptionFromTitleInput = z.infer<
  typeof GenerateDescriptionFromTitleInputSchema
>;

const GenerateDescriptionFromTitleOutputSchema = z.object({
  description: z
    .string()
    .describe('The generated description for the video session.'),
});
export type GenerateDescriptionFromTitleOutput = z.infer<
  typeof GenerateDescriptionFromTitleOutputSchema
>;

export async function generateDescriptionFromTitle(
  input: GenerateDescriptionFromTitleInput
): Promise<GenerateDescriptionFromTitleOutput> {
  return generateDescriptionFromTitleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDescriptionFromTitlePrompt',
  input: {schema: GenerateDescriptionFromTitleInputSchema},
  output: {schema: GenerateDescriptionFromTitleOutputSchema},
  prompt: `You are an expert in creative writing for video production. Based on the provided title, generate a concise, one-sentence, and compelling description for a video session.

Title: {{{title}}}
`,
});

const generateDescriptionFromTitleFlow = ai.defineFlow(
  {
    name: 'generateDescriptionFromTitleFlow',
    inputSchema: GenerateDescriptionFromTitleInputSchema,
    outputSchema: GenerateDescriptionFromTitleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
