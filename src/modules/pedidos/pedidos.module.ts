import { Module } from '@nestjs/common';
import { PedidosController } from './pedidos.controller';
import { PedidosService } from './pedidos.service';
import { PedidosReferenciasStorageService } from './pedidos-referencias-storage.service';

@Module({ controllers: [PedidosController], providers: [PedidosService, PedidosReferenciasStorageService], exports: [PedidosService] })
export class PedidosModule {}
