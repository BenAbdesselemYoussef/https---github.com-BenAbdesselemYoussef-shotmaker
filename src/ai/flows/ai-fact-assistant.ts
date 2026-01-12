'use server';

/**
 * @fileOverview A flow that answers factual questions related to the video's subject matter.
 *
 * - aiFactAssistant - A function that answers factual questions related to the video's subject matter.
 * - AiFactAssistantInput - The input type for the aiFactAssistant function.
 * - AiFactAssistantOutput - The return type for the aiFactAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiFactAssistantInputSchema = z.object({
  query: z.string().describe('The factual question to answer.'),
});
export type AiFactAssistantInput = z.infer<typeof AiFactAssistantInputSchema>;

const AiFactAssistantOutputSchema = z.object({
  answer: z.string().describe('The answer to the factual question.'),
});
export type AiFactAssistantOutput = z.infer<typeof AiFactAssistantOutputSchema>;

export async function aiFactAssistant(input: AiFactAssistantInput): Promise<AiFactAssistantOutput> {
  return aiFactAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiFactAssistantPrompt',
  input: {schema: AiFactAssistantInputSchema},
  output: {schema: AiFactAssistantOutputSchema},
  prompt: `You are a factual AI assistant.  Answer the following question as accurately as possible.\n\nQuestion: {{{query}}}`,
});

const aiFactAssistantFlow = ai.defineFlow(
  {
    name: 'aiFactAssistantFlow',
    inputSchema: AiFactAssistantInputSchema,
    outputSchema: AiFactAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
