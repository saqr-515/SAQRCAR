import type { AdminNotification, Repository } from './types';

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6_000);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export async function deliverExternalNotification(
  repository: Repository,
  notification: AdminNotification,
  env: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  const webhookUrl = env.NOTIFICATION_WEBHOOK_URL?.trim();
  const resendKey = env.RESEND_API_KEY?.trim();
  const emailFrom = env.NOTIFICATION_EMAIL_FROM?.trim();
  const emailTo = env.NOTIFICATION_EMAIL_TO?.trim();
  const hasEmail = Boolean(resendKey && emailFrom && emailTo);

  if (!webhookUrl && !hasEmail) {
    await repository.updateNotificationDelivery(notification.id, 'skipped', 'No external notification provider configured');
    return;
  }

  const errors: string[] = [];
  let delivered = false;

  if (webhookUrl) {
    try {
      const headers: Record<string, string> = { 'content-type': 'application/json' };
      if (env.NOTIFICATION_WEBHOOK_SECRET?.trim()) {
        headers.authorization = `Bearer ${env.NOTIFICATION_WEBHOOK_SECRET.trim()}`;
      }
      const response = await fetchWithTimeout(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source: 'SAQRCAR',
          type: notification.type,
          title: notification.title,
          body: notification.body,
          reference: notification.reference,
          entityType: notification.entityType,
          entityId: notification.entityId,
          createdAt: notification.createdAt,
        }),
      });
      if (!response.ok) throw new Error(`Webhook returned ${response.status}`);
      delivered = true;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Webhook delivery failed');
    }
  }

  if (hasEmail) {
    try {
      const response = await fetchWithTimeout('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${resendKey}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [emailTo],
          subject: `[SAQRCAR] ${notification.title} ${notification.reference ?? ''}`.trim(),
          text: `${notification.body}\n\nReference: ${notification.reference ?? '-'}\nOpen the SAQRCAR Dashboard to review the lead.`,
        }),
      });
      if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
      delivered = true;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Email delivery failed');
    }
  }

  await repository.updateNotificationDelivery(
    notification.id,
    delivered ? 'sent' : 'failed',
    errors.length ? errors.join('; ') : null,
  );
}
