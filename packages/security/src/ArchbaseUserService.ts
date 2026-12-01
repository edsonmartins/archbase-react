import { ArchbaseEntityTransformer, ArchbaseRemoteApiClient, ArchbaseRemoteApiService } from "@archbase/data";
import { UserDto } from "./SecurityDomain";
import * as inversify from 'inversify';
import { ARCHBASE_IOC_API_TYPE } from "@archbase/core";
import { ArchbaseTenantManager } from "./ArchbaseTenantManager";

export class ArchbaseUserService extends ArchbaseRemoteApiService<UserDto, string> implements ArchbaseEntityTransformer<UserDto> {
  constructor(client: ArchbaseRemoteApiClient) {
    super(client)
  }

  protected configureHeaders(): Record<string, string> {
    return ArchbaseTenantManager.getInstance().getHeaders();
  }

  public transform(entity: UserDto): UserDto {
    return new UserDto(entity)
  }

  protected getEndpoint(): string {
    return '/api/v1/user'
  }

  public getId(entity: UserDto): string {
    return entity.id
  }

  isNewRecord(entity: UserDto): boolean {
    return entity.isNewUser
  }

  public async getUserByEmail(email: string): Promise<UserDto> {
    const response = await this.client.get<UserDto>(
      `${this.getEndpoint()}/byEmail/${email}`,
      this.configureHeaders()
    );
    return this.transform(response);
  }

  /**
   * Troca a senha do usuário logado (`PATCH /api/v1/user`). O servidor responde 400 com a mensagem
   * do motivo — senha atual incorreta, confirmação diferente, política de força ou senha gerenciada
   * por IdP externo; `processErrorMessage(error)` a extrai.
   */
  public async changePassword(request: ArchbaseChangePasswordRequest): Promise<void> {
    await this.client.patchNoConvertId<ArchbaseChangePasswordRequest, void>(
      this.getEndpoint(),
      request,
      this.configureHeaders()
    );
  }
}

export interface ArchbaseChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmationPassword: string
}
inversify.decorate(inversify.inject(ARCHBASE_IOC_API_TYPE.ApiClient), ArchbaseUserService, 0);
inversify.decorate(inversify.injectable(), ArchbaseUserService);
