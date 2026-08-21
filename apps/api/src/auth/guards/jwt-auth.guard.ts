import type { JwtPayload } from "@food-delivery/types";
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user: JwtPayload }>();

    //? Header format: "Bearer some token..."
    const authHeader = request.headers.authorization;

    if (!authHeader) throw new UnauthorizedException("No token provided");

    const token = authHeader.split(" ")[1];

    if (!token) throw new UnauthorizedException("Invalid token format");

    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const payload = this.jwtService.verify<JwtPayload>(token);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      request.user = payload;

      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }
}
