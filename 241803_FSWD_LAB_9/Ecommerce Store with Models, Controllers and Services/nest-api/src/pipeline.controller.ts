import { Body, Controller, Get, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from './database.service';
import { PipelineDto } from './pipeline.dto';

@Controller('pipeline')
export class PipelineController {
  constructor(private readonly db: DatabaseService) {}
  @Get('health') health() { return { status: 'ok', project: 'GadgetHub Lab 9' }; }
  @Post('demo') async demo(@Body() input: PipelineDto, @Headers('x-lab-token') token: string) {
    if (token !== 'lab9-demo') throw new UnauthorizedException('Invalid X-Lab-Token');
    const requestId = randomUUID();
    const saved = await this.db.save(input.name, input.message, requestId);
    return { ...saved, greeting: `Hello, ${saved.name}!` };
  }
}
