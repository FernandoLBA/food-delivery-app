import { Module } from '@nestjs/common';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule], //? is imported because in the restaurant controller we use JwtAuthGuard from AuthModule
  controllers: [RestaurantsController],
  providers: [RestaurantsService],
})
export class RestaurantsModule {}
