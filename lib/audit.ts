import { SupabaseClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'

export type AuditAction =
  | 'client.deleted'
  | 'client.restored'
  | 'client.created'
  | 'client.updated'
  | 'plan.created'
  | 'plan.updated'
  | 'plan.deleted'
  | 'subscription.created'
  | 'subscription.status_changed'
  | 'shipment.cancelled'
  | 'config.updated'
  | 'team.member_added'
  | 'team.member_invited'
  | 'team.member_removed'
  | 'team.role_changed'
  | 'super_admin.org_status_changed'
  | 'super_admin.billing_updated'
  | 'super_admin.password_reset'
  | 'super_admin.impersonation.start'

interface LogAuditParams {
  orgId: string | null
  userId: string | null
  userEmail: string | null
  action: AuditAction
  entityType: string
  entityId?: string
  metadata?: Record<string, unknown>
}

export async function logAudit(
  supabase: SupabaseClient,
  params: LogAuditParams
): Promise<void> {
  const { orgId, userId, userEmail, action, entityType, entityId, metadata } = params
  const { error } = await supabase.from('audit_log').insert({
    org_id: orgId,
    user_id: userId,
    user_email: userEmail,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    metadata: metadata ?? null,
  })
  if (error) {
    logger.error('[audit] no se pudo registrar evento de auditoría', { action, entityType, entityId, error: error.message })
  }
}
