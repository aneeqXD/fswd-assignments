import { Request } from 'express';
import { DemoRequestDto } from './demo-request.dto';
import { PipelineService } from './pipeline.service';
export declare class PipelineController {
    private readonly pipelineService;
    constructor(pipelineService: PipelineService);
    health(request: Request & {
        requestId?: string;
    }): {
        status: string;
        project: string;
        requestId: string | undefined;
    };
    demonstrate(input: DemoRequestDto, request: Request & {
        requestId?: string;
    }): {
        requestId: string;
        greeting: string;
        message: string;
        processedAt: string;
        reference: `${string}-${string}-${string}-${string}-${string}`;
    };
}
