import { z } from 'zod';

export const orderIdParamSchema = z.object({
  id: z.string().uuid('Invalid order ID'),
});

export type OrderIdParamValues = z.infer<typeof orderIdParamSchema>;
