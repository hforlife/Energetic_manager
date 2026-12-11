import { z } from 'zod';
import { permissionSchema, createPermissionSchema, updatePermissionSchema } from '../schemas/permission.schema';

export type Permission = z.infer<typeof permissionSchema>;
export type CreatePermissionPayload = z.infer<typeof createPermissionSchema>;
export type UpdatePermissionPayload = z.infer<typeof updatePermissionSchema>;
