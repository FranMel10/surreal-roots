import { z } from "zod";

const optionSchema = z.object({
  name: z.string().trim().min(1).max(40),
  values: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
});

const variantSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().max(64).nullable().optional(),
  options: z.record(z.string(), z.string()),
  priceOverride: z.number().nonnegative().nullable().optional(),
  stockQuantity: z.number().int().nonnegative().max(100000),
  isActive: z.boolean(),
});

export const merchProductSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: z.string().trim().max(4000).nullable().optional(),
    price: z.number().nonnegative(),
    compareAtPrice: z.number().nonnegative().nullable().optional(),
    categoryId: z.string().uuid().nullable().optional(),
    status: z.enum(["draft", "active", "archived"]),
    isFeatured: z.boolean(),
    isLimitedEdition: z.boolean(),
    badge: z.string().trim().max(40).nullable().optional(),
    sku: z.string().trim().max(64).nullable().optional(),
    hasVariants: z.boolean(),
    stockQuantity: z.number().int().nonnegative().max(100000),
    optionDefinitions: z.array(optionSchema).max(4),
    variants: z.array(variantSchema).max(80),
  })
  .superRefine((value, ctx) => {
    if (!value.hasVariants) return;
    if (value.variants.length === 0) {
      ctx.addIssue({ code: "custom", message: "Agregá al menos una variante", path: ["variants"] });
    }
    const names = value.optionDefinitions.map((option) => option.name);
    value.variants.forEach((variant, index) => {
      for (const name of names) {
        if (!variant.options[name]) {
          ctx.addIssue({
            code: "custom",
            message: `Falta ${name}`,
            path: ["variants", index, "options"],
          });
        }
      }
    });
  });

export type MerchProductInput = z.infer<typeof merchProductSchema>;

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().nullable(),
        quantity: z.number().int().positive().max(10),
      })
    )
    .min(1)
    .max(20),
  contactPhone: z.string(),
  shipping: z.object({
    name: z.string().trim().min(2).max(80),
    line1: z.string().trim().min(4).max(160),
    municipality: z.string().trim().min(2).max(80),
    department: z.string().trim().min(2).max(40),
    notes: z.string().trim().max(240).optional().default(""),
  }),
  acceptTerms: z.literal(true),
});
