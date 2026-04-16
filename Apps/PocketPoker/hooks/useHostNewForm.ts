import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  tableName: z.string().min(1, 'Table name is required').max(32),
  sb: z.number().int().min(1),
  bb: z.number().int().min(2),
  ante: z.number().int().min(0),
  startingStack: z.number().int().min(100),
  maxPlayers: z.number().int().min(2).max(8),
  pin: z.string().max(8).optional(),
}).refine((v) => v.bb > v.sb, { message: 'BB must exceed SB', path: ['bb'] });

export type HostNewFormValues = z.infer<typeof schema>;

export function useHostNewForm() {
  return useForm<HostNewFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tableName: 'Home Game',
      sb: 5,
      bb: 10,
      ante: 0,
      startingStack: 1000,
      maxPlayers: 8,
      pin: '',
    },
  });
}
