import { IsOptional, IsString } from 'class-validator';

export class UpdatecategoryDto {
  @IsString()
  @IsOptional()
  name?: string;
}
