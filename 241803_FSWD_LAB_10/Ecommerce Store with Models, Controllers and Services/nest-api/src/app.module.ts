import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { PipelineController } from './pipeline.controller';

@Module({ controllers: [PipelineController], providers: [DatabaseService] })
export class AppModule {}
