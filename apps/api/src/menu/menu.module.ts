import { Module } from '@nestjs/common';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  providers: [MenuService],
  controllers: [MenuController],
  imports: [AuthModule],
})
export class MenuModule {}
