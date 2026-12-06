import { Module } from '@nestjs/common';
import { CoverLetterController, CoverLetterService } from './cover-letter';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';

@Module({
  controllers: [ApplicationsController, CoverLetterController],
  providers: [ApplicationsService, CoverLetterService],
})
export class ApplicationsModule {}
