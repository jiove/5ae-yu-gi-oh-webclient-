import { z } from "zod";

export const DeckSchema = z.array(z.number().int());

export const ActionPacket = z.object({
  response: z.any(),
});

export const JoinQueuePacket = z.object({
  deck: z.string(), // ydke link
});

export type Deck = z.infer<typeof DeckSchema>;
export type ActionPacket = z.infer<typeof ActionPacket>;
export type JoinQueuePacket = z.infer<typeof JoinQueuePacket>; 