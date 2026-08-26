import { Injectable } from '@nestjs/common';
import { AcademyService } from './academy.service';

/** Death revoke path (T065) — thin wrapper for lifecycle hook. */
@Injectable()
export class AcademyRevokeService {
  constructor(private readonly academy: AcademyService) {}

  revokeOnDeath(actorId: string, characterId: string) {
    return this.academy.revokeOnDeath(actorId, characterId);
  }
}
