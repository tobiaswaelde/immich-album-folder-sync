import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PACKAGE_INFO } from '../../config/package-info';
import { HealthStatusDto } from './types/health-status.dto';
import { HealthStatus } from './types/health-status';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get('/')
  @ApiOperation({ summary: 'Get health status' })
  @ApiOkResponse({ description: 'Health status' })
  async getHealthStatus() {
    return new HealthStatusDto({
      status: HealthStatus.Online,
      name: PACKAGE_INFO.name,
      version: PACKAGE_INFO.version,
      description: PACKAGE_INFO.description,
      author: PACKAGE_INFO.author,
    });
  }
}
