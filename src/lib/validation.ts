import { z } from "zod";

const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Informe uma URL ou caminho de imagem.")
  .max(500)
  .refine(
    (val) =>
      val.startsWith("/images/") ||
      val.startsWith("/api/media/") ||
      /^https:\/\/[^\s]+$/i.test(val),
    "Use um caminho /images/..., /api/media/... ou uma URL https:// válida.",
  );

export const projectInputSchema = z.object({
  title: z.string().trim().min(3, "Título muito curto.").max(120),
  subtitle: z.string().trim().max(180).default(""),
  category: z.enum(["residencial", "projeto", "reforma", "obra"]),
  tier: z.enum(["Ouro", "Confort", "Diamante", "Contemporânea", "Sob Medida"]),
  status: z.enum(["entregue", "em_obra", "projeto"]),
  location: z.string().trim().min(2, "Informe a localização.").max(120),
  area_m2: z.coerce.number().int().min(10).max(10000),
  bedrooms: z.coerce.number().int().min(0).max(30).default(0),
  suites: z.coerce.number().int().min(0).max(20).default(0),
  bathrooms: z.coerce.number().int().min(0).max(30).default(0),
  parking: z.coerce.number().int().min(0).max(20).default(0),
  floors: z.coerce.number().int().min(1).max(20).default(1),
  has_pool: z.boolean().default(false),
  has_double_height: z.boolean().default(false),
  financing_eligible: z.boolean().default(true),
  image_url: safeImageUrlSchema,
  is_illustrative: z.boolean().default(false),
  model_3d: z
    .enum(["diamante-250", "terrea-200", "ouro-100", "none"])
    .default("none"),
  description: z.string().trim().min(10, "Descrição muito curta.").max(2000),
  highlights: z
    .array(z.string().trim().min(1).max(120))
    .max(12)
    .default([]),
  featured: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(9999).default(100),
});

export const projectUpdateSchema = projectInputSchema.partial();

export const leadCreateSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  phone: z
    .string()
    .trim()
    .min(8, "Informe um telefone ou WhatsApp válido.")
    .max(30),
  email: z
    .string()
    .trim()
    .email("E-mail inválido.")
    .max(120)
    .optional()
    .or(z.literal("")),
  city: z.string().trim().min(2).max(100).default("Teresina - PI"),
  service_type: z.enum([
    "terreno_construcao_caixa",
    "construcao_terreno_proprio",
    "projeto_arquitetonico_estrutural",
    "administracao_obra",
    "reforma",
    "consultoria",
  ]),
  has_land: z.enum(["sim_quitado", "sim_financiado", "nao_procurando"]),
  estimated_area_m2: z.coerce
    .number()
    .int()
    .min(20)
    .max(5000)
    .nullable()
    .optional(),
  standard: z
    .enum(["ouro", "confort", "diamante", "sob_medida"])
    .default("confort"),
  budget_range: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(1500).optional().default(""),
  source: z
    .enum(["site_orcamento", "simulador_caixa"])
    .default("site_orcamento"),
  website: z.string().max(200).optional().default(""), // honeypot
});

export const leadUpdateSchema = z.object({
  status: z
    .enum(["novo", "em_contato", "proposta_enviada", "fechado", "arquivado"])
    .optional(),
  notes: z.string().max(2000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido.").max(120).optional().or(z.literal("")),
  password: z.string().min(1, "Informe a senha."),
  mode: z.enum(["user", "master"]).default("user"),
});

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome (mín. 2 caracteres).").max(100),
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(120),
  role: z.enum(["owner", "admin", "editor"]),
  password: z
    .string()
    .min(8, "A senha deve ter no mínimo 8 caracteres.")
    .max(128),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["owner", "admin", "editor"]).optional(),
  active: z.boolean().optional(),
  password: z
    .string()
    .min(8, "A nova senha deve ter no mínimo 8 caracteres.")
    .max(128)
    .optional(),
});

export const changeOwnPasswordSchema = z.object({
  currentPassword: z.string().min(1, "Informe sua senha atual."),
  newPassword: z
    .string()
    .min(8, "A nova senha deve ter no mínimo 8 caracteres.")
    .max(128),
});

