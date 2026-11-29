import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { PipelineController } from './pipeline/pipeline.controller';
import { PipelineService } from './pipeline/pipeline.service';
import { RequestIdMiddleware } from './pipeline/request-id.middleware';

@Module({
  controllers: [PipelineController],
  providers: [PipelineService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestIdMiddleware)
      .forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}
