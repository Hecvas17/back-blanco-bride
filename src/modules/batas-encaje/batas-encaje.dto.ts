import { Transform } from 'class-transformer';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { EstatusBataEncaje, EstatusPedidoEncaje } from '@prisma/client';

export class BatasEncajeQueryDto { @IsOptional() buscar?: string; @Transform(({ value }) => typeof value === 'string' ? value.toUpperCase() : value) @IsOptional() @IsEnum(EstatusBataEncaje) estatus?: EstatusBataEncaje; @Transform(({ value }) => typeof value === 'string' ? value.toUpperCase() : value) @IsOptional() @IsEnum(EstatusPedidoEncaje) estatusPedidoEncaje?: EstatusPedidoEncaje; @IsOptional() @IsUUID() tipoEncajeId?: string; @IsOptional() @IsUUID() tallaId?: string; @IsOptional() @IsUUID() pedidoId?: string; }
export class EstatusBataDto { @Transform(({ value }) => typeof value === 'string' ? value.toUpperCase() : value) @IsEnum(EstatusBataEncaje) estatusBataEncaje!: EstatusBataEncaje; }
export class TipoEncajeDto { @IsUUID() tipoEncajeId!: string; }
export class UpdateBataEncajeDto {
  @IsOptional() @IsString() terminacionContacto?: string;
  @IsOptional() @IsDateString() fechaEvento?: string;
  @IsOptional() @IsUUID() tallaId?: string;
  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) precioUnitario?: number;
}
