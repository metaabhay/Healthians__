import { Module } from '@nestjs/common';
import { ClinicalOrdersController } from './clinical-orders.controller';
import { ClinicalOrdersService } from './clinical-orders.service';

@Module({
  controllers: [ClinicalOrdersController],
  providers: [ClinicalOrdersService],
  exports: [ClinicalOrdersService],
})
export class ClinicalOrdersModule {}