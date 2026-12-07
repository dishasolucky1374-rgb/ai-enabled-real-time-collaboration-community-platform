import {
  Injectable,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';

export interface ModerationSuggestion {
  action: 'allow' | 'review' | 'remove';
  confidence: number;
  rationale: string;
}

@Injectable()
export class ModerationService {
  async suggest(content: string): Promise<ModerationSuggestion> {
    const url = process.env.MODERATION_API_URL;
    const apiKey = process.env.MODERATION_API_KEY;
    const model = process.env.MODERATION_MODEL;

    if (!url || !apiKey || !model) {
      throw new ServiceUnavailableException(
        'Moderation provider is not configured.',
      );
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Review community content for abuse, harassment, threats, and spam. Return only JSON with action (allow, review, or remove), confidence (0 to 1), and a brief rationale. This is a suggestion for a human moderator, not an automatic decision.',
          },
          { role: 'user', content },
        ],
      }),
    });

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `Moderation provider returned HTTP ${response.status}.`,
      );
    }

    const payload: unknown = await response.json();
    const message = this.readMessage(payload);
    let suggestion: unknown;
    try {
      suggestion = JSON.parse(message);
    } catch {
      throw new UnprocessableEntityException(
        'Moderation provider returned invalid JSON.',
      );
    }

    return this.validateSuggestion(suggestion);
  }

  private readMessage(payload: unknown): string {
    if (
      typeof payload === 'object' &&
      payload !== null &&
      'choices' in payload &&
      Array.isArray(payload.choices)
    ) {
      const firstChoice: unknown = payload.choices[0];
      if (
        typeof firstChoice === 'object' &&
        firstChoice !== null &&
        'message' in firstChoice &&
        typeof firstChoice.message === 'object' &&
        firstChoice.message !== null &&
        'content' in firstChoice.message &&
        typeof firstChoice.message.content === 'string'
      ) {
        return firstChoice.message.content;
      }
    }
    throw new UnprocessableEntityException(
      'Moderation provider returned an unsupported response.',
    );
  }

  private validateSuggestion(value: unknown): ModerationSuggestion {
    if (typeof value !== 'object' || value === null) {
      throw new UnprocessableEntityException(
        'Moderation provider returned an invalid suggestion.',
      );
    }

    const candidate = value as Record<string, unknown>;
    if (
      (candidate.action !== 'allow' &&
        candidate.action !== 'review' &&
        candidate.action !== 'remove') ||
      typeof candidate.confidence !== 'number' ||
      candidate.confidence < 0 ||
      candidate.confidence > 1 ||
      typeof candidate.rationale !== 'string'
    ) {
      throw new UnprocessableEntityException(
        'Moderation provider returned an invalid suggestion.',
      );
    }
    return {
      action: candidate.action,
      confidence: candidate.confidence,
      rationale: candidate.rationale.slice(0, 1000),
    };
  }
}
