import { BadRequestException } from '@nestjs/common';

const MAX_MESSAGE_LENGTH = 5000;

export function validateMessageContent(content: unknown): string {
  if (typeof content !== 'string') {
    throw new BadRequestException('Message content must be a string');
  }

  const trimmed = content.trim();

  if (trimmed.length === 0) {
    throw new BadRequestException('Message content cannot be empty');
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    throw new BadRequestException(
      `Message is too long (max ${MAX_MESSAGE_LENGTH} characters)`,
    );
  }

  return trimmed;
}

export function validateMessageId(messageId: unknown): string {
  if (typeof messageId !== 'string' || messageId.trim().length === 0) {
    throw new BadRequestException('Invalid message ID');
  }
  return messageId.trim();
}
