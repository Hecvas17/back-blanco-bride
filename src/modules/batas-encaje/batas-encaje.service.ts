import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { EstatusBataEncaje, EstatusPedidoEncaje, Prisma, TipoProducto } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { dateToApi, decimalToNumber, enumToApi, handlePrismaError, parseDateOnly } from '../../common/api';
import { UpdateBataEncajeDto } from './batas-encaje.dto';

@Injectable()
export class BatasEncajeService {
  constructor(private readonly prisma: PrismaService) {}
  async listar(q: { buscar?: string; estatus?: EstatusBataEncaje; estatusPedidoEncaje?: string; tipoEncajeId?: string; tallaId?: string; pedidoId?: string }) {
    const rows = await this.prisma.pedidoProducto.findMany({ where: { tipo: TipoProducto.BATA_ENCAJE, estatusBataEncaje: q.estatus, tipoEncajeId: q.tipoEncajeId, tallaId: q.tallaId, pedidoId: q.pedidoId, pedido: { estatusPedidoEncaje: q.estatusPedidoEncaje ? q.estatusPedidoEncaje as EstatusPedidoEncaje : undefined }, OR: q.buscar ? [{ pedido: { folio: { contains: q.buscar, mode: 'insensitive' } } }, { pedido: { clienteNombre: { contains: q.buscar, mode: 'insensitive' } } }, { observaciones: { contains: q.buscar, mode: 'insensitive' } }] : undefined }, include: { pedido: true, adicional: true, tipoEncaje: true, talla: true, color: true, proveedor: true }, orderBy: { creadoEn: 'desc' } });
    return rows.map((p) => ({ productoId: p.id, pedidoId: p.pedidoId, pedidoFolio: p.pedido.folio, adicionalId: p.adicionalId, adicionalFolio: p.adicional?.folio ?? null, clienteNombre: p.pedido.clienteNombre, terminacionTelefono: p.pedido.terminacionContacto, fechaEvento: p.pedido.fechaEvento.toISOString().slice(0, 10), tipoEncajeId: p.tipoEncajeId, tipoEncajeNombre: p.tipoEncaje?.nombre ?? null, estatusBataEncaje: enumToApi(p.estatusBataEncaje), estatusPedidoEncaje: enumToApi(p.pedido.estatusPedidoEncaje), tallaId: p.tallaId, tallaNombre: p.talla?.nombre ?? null, colorId: p.colorId, colorNombre: p.color?.nombre ?? null, precioUnitario: decimalToNumber(p.precioUnitario), proveedorId: p.proveedorId, proveedorNombre: p.proveedor?.nombre ?? null, estatusPedido: enumToApi(p.pedido.estatus), observaciones: p.observaciones }));
  }
  async actualizar(id: string, dto: UpdateBataEncajeDto) {
    const current = await this.prisma.pedidoProducto.findUnique({ where: { id }, select: { id: true, tipo: true, pedidoId: true } });
    if (!current) throw new NotFoundException('Producto no encontrado');
    if (current.tipo !== TipoProducto.BATA_ENCAJE) throw new BadRequestException('El producto indicado no es una bata de encaje');

    if (dto.tallaId) {
      const talla = await this.prisma.talla.findUnique({ where: { id: dto.tallaId }, select: { id: true, nombre: true, activo: true } });
      if (!talla) throw new BadRequestException('Talla no encontrada');
      if (!talla.activo) throw new BadRequestException('Talla está inactiva');
    }

    let fechaEvento: Date | undefined;
    if (dto.fechaEvento !== undefined) {
      try {
        fechaEvento = parseDateOnly(dto.fechaEvento);
      } catch {
        throw new BadRequestException('La fecha debe tener formato YYYY-MM-DD');
      }
    }

    await this.prisma.$transaction(async (tx) => {
      if (dto.terminacionContacto !== undefined || fechaEvento !== undefined) {
        await tx.pedido.update({ where: { id: current.pedidoId }, data: { terminacionContacto: dto.terminacionContacto, fechaEvento } });
      }
      await tx.pedidoProducto.update({ where: { id: current.id }, data: { tallaId: dto.tallaId, precioUnitario: dto.precioUnitario } });
    });

    const row = await this.prisma.pedidoProducto.findUnique({
      where: { id: current.id },
      include: { talla: true, pedido: { select: { fechaEvento: true, terminacionContacto: true } } },
    });
    if (!row) throw new NotFoundException('Producto no encontrado');
    return {
      id: row.id,
      pedidoId: row.pedidoId,
      terminacionContacto: row.pedido.terminacionContacto,
      fechaEvento: dateToApi(row.pedido.fechaEvento),
      tallaId: row.tallaId,
      talla: row.talla ? { id: row.talla.id, nombre: row.talla.nombre } : null,
      precioUnitario: decimalToNumber(row.precioUnitario),
      estatusBataEncaje: enumToApi(row.estatusBataEncaje),
    };
  }
  async estatus(id: string, value: EstatusBataEncaje) { const p = await this.prisma.pedidoProducto.findUnique({ where: { id }, select: { tipo: true } }); if (!p) throw new NotFoundException('Producto no encontrado'); if (p.tipo !== TipoProducto.BATA_ENCAJE) throw new BadRequestException('El producto indicado no es una bata de encaje'); const row = await this.prisma.pedidoProducto.update({ where: { id }, data: { estatusBataEncaje: value }, select: { id: true, estatusBataEncaje: true } }); return { ...row, estatusBataEncaje: enumToApi(row.estatusBataEncaje) }; }
  async tipoEncaje(id: string, tipoEncajeId: string) { const p = await this.prisma.pedidoProducto.findUnique({ where: { id }, select: { tipo: true } }); if (!p) throw new NotFoundException('Producto no encontrado'); if (p.tipo !== TipoProducto.BATA_ENCAJE) throw new BadRequestException('El producto indicado no es una bata de encaje'); const t = await this.prisma.tipoEncaje.findUnique({ where: { id: tipoEncajeId } }); if (!t) throw new BadRequestException('El tipo de encaje no existe'); if (!t.activo) throw new BadRequestException('El tipo de encaje está inactivo'); try { return await this.prisma.pedidoProducto.update({ where: { id }, data: { tipoEncajeId }, select: { id: true, tipoEncajeId: true } }); } catch (e) { return handlePrismaError(e, 'producto'); } }
}
