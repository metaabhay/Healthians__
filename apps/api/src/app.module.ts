import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { HealthProfileModule } from './modules/health-profile/health-profile.module';
import { PackagesModule } from './modules/packages/packages.module';
import { BookingModule } from './modules/booking/booking.module';
import { LabIntegrationModule } from './modules/lab-integration/lab-integration.module';
import { ClinicalOrdersModule } from './modules/clinical-orders/clinical-orders.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    PrismaModule,
    AuthModule,
    HealthProfileModule,
    PackagesModule,
    BookingModule,
    LabIntegrationModule,
    ClinicalOrdersModule,
  ],
})
export class AppModule {}