import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class DemoTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.header('x-lab-token') !== 'lab9-demo') {
      throw new UnauthorizedException('Send the demo token in the X-Lab-Token header.');
    }
    return true;
  }
}
