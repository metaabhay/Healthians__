import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class LabApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-lab-api-key'];
    const validKey = process.env.LAB_API_KEY || 'lab-dev-key-change-in-production';

    if (!apiKey || apiKey !== validKey) {
      throw new UnauthorizedException('Invalid or missing lab API key');
    }
    return true;
  }
}