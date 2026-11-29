import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DemoRequestDto } from './demo-request.dto';

@Injectable()
export class PipelineService {
  process(input: DemoRequestDto, requestId: string) {
    return {
      requestId,
      greeting: `Hello, ${input.name}!`,
      message: input.message,
      processedAt: new Date().toISOString(),
      reference: randomUUID(),
    };
  }
}
