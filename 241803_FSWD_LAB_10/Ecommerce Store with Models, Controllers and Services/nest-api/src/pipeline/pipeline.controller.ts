import { Body, Controller, Get, Post, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { Request } from 'express';
import { DemoRequestDto } from './demo-request.dto';
import { DemoTokenGuard } from './demo-token.guard';
import { PipelineService } from './pipeline.service';
import { ResponseTimingInterceptor } from './response-timing.interceptor';

@Controller('pipeline')
export class PipelineController {
  constructor(private readonly pipelineService: PipelineService) {}

  @Get('health')
  health(@Req() request: Request & { requestId?: string }) {
    return { status: 'ok', project: 'GadgetHub Lab 9', requestId: request.requestId };
  }

  @Post('demo')
  @UseGuards(DemoTokenGuard)
  @UseInterceptors(ResponseTimingInterceptor)
  demonstrate(@Body() input: DemoRequestDto, @Req() request: Request & { requestId?: string }) {
    return this.pipelineService.process(input, request.requestId || 'unknown');
  }
}
