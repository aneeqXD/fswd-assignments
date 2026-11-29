import { NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
export declare class RequestIdMiddleware implements NestMiddleware {
    use(request: Request & {
        requestId?: string;
    }, response: Response, next: NextFunction): void;
}
