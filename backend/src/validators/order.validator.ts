import { z } from 'zod';

export const orderIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid order ID'),
  }),
};
