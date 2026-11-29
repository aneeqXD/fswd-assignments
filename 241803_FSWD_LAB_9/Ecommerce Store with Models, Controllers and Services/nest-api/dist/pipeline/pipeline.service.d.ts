import { DemoRequestDto } from './demo-request.dto';
export declare class PipelineService {
    process(input: DemoRequestDto, requestId: string): {
        requestId: string;
        greeting: string;
        message: string;
        processedAt: string;
        reference: `${string}-${string}-${string}-${string}-${string}`;
    };
}
