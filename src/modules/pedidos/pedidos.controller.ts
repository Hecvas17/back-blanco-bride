import { BadRequestException, Body, Controller, Delete, Get, Header, Param, ParseUUIDPipe, Patch, Post, Query, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateAdicionalDto, CreatePedidoDto, CreateProductoDto, EstatusPedidoDto, EstatusProveedorDto, PedidosQueryDto, UpdateAdicionalDto, UpdatePedidoDto } from './pedidos.dto';
import { PedidosService } from './pedidos.service';
import { MAX_REFERENCIA_BYTES, REFERENCIA_MIME_TYPES, ReferenceUploadFile } from './pedidos-referencias-storage.service';

@Controller('pedidos')
export class PedidosController {
  constructor(private readonly service: PedidosService) {}
  @Get() listar(@Query() q: PedidosQueryDto) { return this.service.listar(q); }
  @Get(':id') uno(@Param('id', ParseUUIDPipe) id: string) { return this.service.uno(id); }
  @Post() crear(@Body() dto: CreatePedidoDto) { return this.service.crear(dto); }
  @Patch(':id') actualizar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePedidoDto) { return this.service.actualizar(id, dto); }
  @Patch(':id/estatus') estatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: EstatusPedidoDto) { return this.service.estatus(id, dto); }

  @Post(':pedidoId/productos') agregarProducto(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Body() dto: CreateProductoDto) { return this.service.agregarProducto(pedidoId, dto); }
  @Patch(':pedidoId/productos/:productoId') actualizarProducto(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('productoId', ParseUUIDPipe) productoId: string, @Body() dto: CreateProductoDto) { return this.service.actualizarProducto(pedidoId, productoId, dto); }
  @Delete(':pedidoId/productos/:productoId') eliminarProducto(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('productoId', ParseUUIDPipe) productoId: string) { return this.service.eliminarProducto(pedidoId, productoId); }
  @Patch(':pedidoId/productos/:productoId/estatus-proveedor') estatusProveedor(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('productoId', ParseUUIDPipe) productoId: string, @Body() dto: EstatusProveedorDto) { return this.service.estatusProveedor(pedidoId, productoId, dto.estatusProveedor); }

  @Get(':pedidoId/adicionales') adicionales(@Param('pedidoId', ParseUUIDPipe) pedidoId: string) { return this.service.adicionales(pedidoId); }
  @Get(':pedidoId/adicionales/:adicionalId') adicional(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('adicionalId', ParseUUIDPipe) adicionalId: string) { return this.service.adicional(pedidoId, adicionalId); }
  @Post(':pedidoId/adicionales') crearAdicional(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Body() dto: CreateAdicionalDto) { return this.service.crearAdicional(pedidoId, dto); }
  @Patch(':pedidoId/adicionales/:adicionalId') actualizarAdicional(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('adicionalId', ParseUUIDPipe) adicionalId: string, @Body() dto: UpdateAdicionalDto) { return this.service.actualizarAdicional(pedidoId, adicionalId, dto); }
  @Delete(':pedidoId/adicionales/:adicionalId') eliminarAdicional(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('adicionalId', ParseUUIDPipe) adicionalId: string) { return this.service.eliminarAdicional(pedidoId, adicionalId); }

  @Post(':pedidoId/referencias')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: MAX_REFERENCIA_BYTES },
    fileFilter: (_request, file, callback) => callback(REFERENCIA_MIME_TYPES.has(file.mimetype) ? null : new BadRequestException('Solo se permiten imágenes JPEG, PNG o WebP'), REFERENCIA_MIME_TYPES.has(file.mimetype)),
  }))
  crearReferencia(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @UploadedFile() file: ReferenceUploadFile) { return this.service.crearReferencia(pedidoId, file); }

  @Get(':pedidoId/referencias') listarReferencias(@Param('pedidoId', ParseUUIDPipe) pedidoId: string) { return this.service.listarReferencias(pedidoId); }

  @Get(':pedidoId/referencias/:referenciaId/archivo')
  async archivoReferencia(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('referenciaId', ParseUUIDPipe) referenciaId: string): Promise<StreamableFile> {
    const file = await this.service.archivoReferencia(pedidoId, referenciaId);
    return new StreamableFile(file.buffer, { type: file.tipoMime, disposition: `inline; filename="${file.nombreArchivo.replace(/[\\"\r\n]/g, '_')}"` });
  }

  @Delete(':pedidoId/referencias/:referenciaId') eliminarReferencia(@Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Param('referenciaId', ParseUUIDPipe) referenciaId: string) { return this.service.eliminarReferencia(pedidoId, referenciaId); }
}
