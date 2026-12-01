import { ArchbaseEntityTransformer, ArchbaseRemoteApiClient, ArchbaseRemoteApiService } from "@archbase/data";
import { ApiTokenDto } from "./SecurityDomain";
import * as inversify from 'inversify';
import { ARCHBASE_IOC_API_TYPE } from "@archbase/core";
import { ArchbaseTenantManager } from "./ArchbaseTenantManager";

export class ArchbaseApiTokenService extends ArchbaseRemoteApiService<ApiTokenDto, string> implements ArchbaseEntityTransformer<ApiTokenDto> {
  constructor(client: ArchbaseRemoteApiClient) {
    super(client)
  }

  protected configureHeaders(): Record<string, string> {
    return ArchbaseTenantManager.getInstance().getHeaders();
  }

  public transform(entity: ApiTokenDto): ApiTokenDto {
    return new ApiTokenDto(entity)
  }

  protected getEndpoint(): string {
    return '/api/v1/apiToken'
  }

  public getId(entity: ApiTokenDto): string {
    return entity.id
  }

  isNewRecord(entity: ApiTokenDto): boolean {
    return entity.isNovoToken
  }

  /**
   * Cria o token. A resposta é a ÚNICA vez em que o valor do token (`token`) vem do servidor: ele é gravado só
   * como hash, e a listagem devolve `token` vazio. A tela deve mostrá-lo para cópia logo após a criação.
   */
  public async create(email: string, expirationDate: string, name: string, description: string): Promise<ApiTokenDto> {
    const params = new URLSearchParams({
      email: email ?? '',
      expirationDate: expirationDate ?? '',
      name: name ?? '',
      description: description ?? '',
    })
    const response = await this.client.post<undefined,ApiTokenDto>(
      `${this.getEndpoint()}/create?${params.toString()}`,
      undefined,
      this.configureHeaders()
    );
    return this.transform(response);
  }

  /**
   * Revoga o token pelo id (`POST /api/v1/apiToken/{id}/revoke`): 204, ou 404 se não há token com esse id no
   * tenant de quem chama. Exige archbase-security com o endpoint por id.
   */
  public async revokeById(id: string): Promise<void> {
    await this.client.post<undefined, undefined>(
      `${this.getEndpoint()}/${encodeURIComponent(id)}/revoke`,
      undefined,
      this.configureHeaders()
    );
  }

  /**
   * @deprecated Use `revokeById`. Com o token gravado só como hash (padrão do archbase-security), a listagem
   * não devolve o valor do token, e este endpoint responde 200 sem revogar nada quando não o encontra.
   */
  public async revoke(token: string): Promise<undefined> {
    await this.client.post<undefined,undefined>(
      `${this.getEndpoint()}/revoke?token=${encodeURIComponent(token)}`,
      undefined,
      this.configureHeaders()
    );
    return
  }
}
inversify.decorate(inversify.inject(ARCHBASE_IOC_API_TYPE.ApiClient), ArchbaseApiTokenService, 0);
inversify.decorate(inversify.injectable(), ArchbaseApiTokenService);
