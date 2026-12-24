import {
  Body,
  Controller,
  Get,
  Post,
  ServiceUnavailableException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OfferService } from './offer.service';

class ReloadOfferDto {
  ciclo?: string;
  centro?: string;
}

@Controller('offer')
@UseGuards(AuthGuard('jwt'))
export class OfferController {
  constructor(private readonly offerService: OfferService) {}

  /**
   * GET /offer
   * Oferta académica que usa toda la web, con su calendario y fecha.
   */
  @Get()
  async catalog() {
    const catalog = await this.offerService.getCatalog();
    if (!catalog) {
      throw new ServiceUnavailableException(
        'Todavía no hay una oferta académica descargada.',
      );
    }
    const { ciclo: cicloActual } = await this.offerService.getCicloActual();
    return {
      ciclo: catalog.ciclo,
      cicloActual,
      updatedAt: catalog.updatedAt,
      // Solo lo que muestra la web; las sesiones crudas duplicarian el tamaño.
      materias: catalog.materias.map((item) => ({
        NRC: Number(item.NRC),
        Clave: item.Clave,
        Materia: item.Materia,
        CR: item.CR,
        Hora: item.Hora,
        Dias: item.Dias,
        Edificio: item.Edificio,
        Aula: item.Aula,
        Profesor: item.Profesor,
      })),
    };
  }

  /**
   * POST /offer/reload
   * Dispara un nuevo scraping de la oferta académica en Horarios API.
   * Requiere JWT. Puede tardar varios minutos.
   */
  @Post('reload')
  async reload(@Body() body: ReloadOfferDto) {
    return this.offerService.reloadOffer(body.ciclo, body.centro ?? 'D');
  }

  /**
   * GET /offer/reload/status
   * Retorna si hay un scraping en progreso.
   */
  @Get('reload/status')
  async reloadStatus() {
    return this.offerService.getReloadStatus();
  }

  /**
   * GET /offer/ciclo
   * Retorna el ciclo escolar actual calculado.
   */
  @Get('ciclo')
  async cicloActual() {
    return this.offerService.getCicloActual();
  }
}
