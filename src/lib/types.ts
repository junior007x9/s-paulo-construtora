export type ProjectCategory = "residencial" | "projeto" | "reforma" | "obra";
export type ProjectTier =
  | "Ouro"
  | "Confort"
  | "Diamante"
  | "Contemporânea"
  | "Sob Medida";
export type ProjectStatus = "entregue" | "em_obra" | "projeto";
export type Model3DId = "diamante-250" | "terrea-200" | "ouro-100" | "none";

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  tier: ProjectTier;
  status: ProjectStatus;
  location: string;
  area_m2: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  floors: number;
  has_pool: boolean;
  has_double_height: boolean;
  financing_eligible: boolean;
  image_url: string;
  is_illustrative: boolean;
  model_3d: Model3DId;
  description: string;
  highlights: string[];
  featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type ServiceType =
  | "terreno_construcao_caixa"
  | "construcao_terreno_proprio"
  | "projeto_arquitetonico_estrutural"
  | "administracao_obra"
  | "reforma"
  | "consultoria";

export type LandStatus = "sim_quitado" | "sim_financiado" | "nao_procurando";
export type StandardChoice = "ouro" | "confort" | "diamante" | "sob_medida";
export type LeadStatus =
  | "novo"
  | "em_contato"
  | "proposta_enviada"
  | "fechado"
  | "arquivado";

export interface Lead {
  id: string;
  protocol: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  service_type: ServiceType;
  has_land: LandStatus;
  estimated_area_m2: number | null;
  standard: StandardChoice;
  budget_range: string;
  message: string;
  source: "site_orcamento" | "simulador_caixa";
  status: LeadStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface QuotePrefill {
  service_type?: ServiceType;
  has_land?: LandStatus;
  estimated_area_m2?: number;
  standard?: StandardChoice;
  budget_range?: string;
  message?: string;
  source?: "site_orcamento" | "simulador_caixa";
}

export const SERVICE_LABELS: Record<ServiceType, string> = {
  terreno_construcao_caixa: "Terreno + Construção (Caixa)",
  construcao_terreno_proprio: "Construção em Terreno Próprio",
  projeto_arquitetonico_estrutural: "Projeto Arquitetônico & Estrutural",
  administracao_obra: "Gestão & Administração de Obra",
  reforma: "Reforma & Levantamento Técnico",
  consultoria: "Consultoria / Estimativa On-line",
};

export const LAND_LABELS: Record<LandStatus, string> = {
  sim_quitado: "Já tenho terreno quitado",
  sim_financiado: "Tenho terreno financiado (loteadora)",
  nao_procurando: "Ainda não tenho / quero adquirir junto",
};

export const ACTIVE_STANDARD_CHOICES: StandardChoice[] = [
  "ouro",
  "confort",
  "diamante",
];

export const STANDARD_LABELS: Record<StandardChoice, string> = {
  ouro: "Padrão Ouro",
  confort: "Padrão Confort",
  diamante: "Padrão Diamante",
  sob_medida: "Sob Medida",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  entregue: "Entregue",
  em_obra: "Em obra",
  projeto: "Projeto / Referência",
};

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  residencial: "Residencial",
  projeto: "Projeto",
  obra: "Em Obra",
  reforma: "Reforma & Interiores",
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  novo: "Novo",
  em_contato: "Em contato",
  proposta_enviada: "Proposta enviada",
  fechado: "Fechado",
  arquivado: "Arquivado",
};

export type AdminRole = "owner" | "admin" | "editor";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  created_by: string;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminSessionUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isEnvMaster: boolean;
}

export type AuditEntityType = "auth" | "project" | "lead" | "user" | "media";

export interface AuditLogEntry {
  id: string;
  seq: number;
  created_at: string;
  actor_id: string;
  actor_name: string;
  actor_email: string;
  actor_role: AdminRole;
  action: string;
  entity_type: AuditEntityType;
  entity_id: string;
  entity_label: string;
  before_json: string;
  after_json: string;
  ip_address: string;
  user_agent: string;
  prev_hash: string;
  entry_hash: string;
}

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  owner: "Proprietário",
  admin: "Gestor",
  editor: "Editor",
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  "auth.login.success": "Login realizado",
  "auth.login.failed": "Tentativa de login falhou",
  "auth.logout": "Logout realizado",
  "auth.password.changed": "Senha própria alterada",
  "project.create": "Projeto criado",
  "project.update": "Projeto editado",
  "project.delete": "Projeto excluído",
  "lead.update": "Orçamento atualizado",
  "lead.delete": "Orçamento excluído",
  "user.create": "Usuário criado",
  "user.update": "Usuário atualizado",
  "user.password_reset": "Senha de usuário redefinida",
  "user.deactivate": "Usuário desativado",
  "user.reactivate": "Usuário reativado",
  "media.upload": "Foto enviada pelo painel",
};

