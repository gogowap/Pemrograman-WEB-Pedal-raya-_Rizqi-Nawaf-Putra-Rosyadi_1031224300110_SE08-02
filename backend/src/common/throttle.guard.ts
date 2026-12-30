import {
    Injectable,
    Inject,
    HttpException,
    HttpStatus,
    SetMetadata,
    type CanActivate,
    type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export interface ThrottleRule {
    limit: number;
    ttl: number; // dalam milidetik
}

interface Bucket {
    count: number;
    resetAt: number;
}

interface RequestLike {
    headers?: Record<string, string | string[] | undefined>;
    ip?: string;
    socket?: { remoteAddress?: string };
}

interface ResponseLike {
    setHeader?: (name: string, value: string) => void;
}

export const THROTTLE_KEY = 'pedalraya:throttle';
const DEFAULT_THROTTLE: ThrottleRule = { limit: 100, ttl: 60_000 };
const MAX_BUCKETS = 1_000;

export const Throttle = (rule: ThrottleRule) =>
    SetMetadata(THROTTLE_KEY, rule);

function extractClientIp(req: RequestLike): string {
    const forwarded = req.headers?.['x-forwarded-for'];
    const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
    if (typeof raw === 'string' && raw.trim().length > 0) {
        const firstIp = raw.split(',')[0]?.trim();
        if (firstIp) return firstIp;
    }
    return req.ip || req.socket?.remoteAddress || 'unknown';
}

@Injectable()
export class RateLimitGuard implements CanActivate {
    private readonly buckets = new Map<string, Bucket>();

    constructor(@Inject(Reflector) private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const rule =
            this.reflector.getAllAndOverride<ThrottleRule>(THROTTLE_KEY, [
                context.getHandler(),
                context.getClass(),
            ]) ?? DEFAULT_THROTTLE;

        const req = context.switchToHttp().getRequest<RequestLike>();
        const res = context.switchToHttp().getResponse<ResponseLike>();
        const now = Date.now();

        if (this.buckets.size >= MAX_BUCKETS) {
            for (const [k, v] of this.buckets) {
                if (v.resetAt <= now) {
                    this.buckets.delete(k);
                }
            }
        }

        const key = `${extractClientIp(req)}:${context.getClass().name}:${context.getHandler().name}`;
        const existing = this.buckets.get(key);

        if (!existing || existing.resetAt <= now) {
            this.buckets.set(key, { count: 1, resetAt: now + rule.ttl });
            return true;
        }

        if (existing.count >= rule.limit) {
            const retryAfterSec = Math.max(
                1,
                Math.ceil((existing.resetAt - now) / 1000),
            );
            res?.setHeader?.('Retry-After', String(retryAfterSec));
            throw new HttpException(
                {
                    statusCode: HttpStatus.TOO_MANY_REQUESTS,
                    message: 'Terlalu banyak permintaan. Coba lagi beberapa saat.',
                    error: 'Too Many Requests',
                },
                HttpStatus.TOO_MANY_REQUESTS,
            );
        }

        existing.count += 1;
        return true;
    }
}