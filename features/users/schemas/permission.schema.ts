import { z } from 'zod';

export const permissionSchema = z.object({
  id: z.string().uuid(),
  code: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/, {
      message: 'Format attendu : module.action (ex. incidents.view)',
    }),
  name: z.string().min(1).max(150),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createPermissionSchema = permissionSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const updatePermissionSchema = createPermissionSchema.partial();

export type PermissionSchema = typeof permissionSchema;
