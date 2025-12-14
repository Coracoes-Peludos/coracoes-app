import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/env';
import { Observable } from 'rxjs';
import { GenericResponse } from './models/GenericResponse';
import { ActiveOng, Address, EnableDisableOng, Ong } from './models/Ong';

@Injectable({
  providedIn: 'root',
})
export class OngsServices {
  private api = `${environment.API_URL}`;

  constructor(private http: HttpClient) {}

  getById(id: string): Observable<GenericResponse<Ong>> {
    return this.http.get<GenericResponse<Ong>>(
      `${this.api}/organizations/${id}`
    );
  }

  createOng(form: any) {
    return this.http.post(`${this.api}/organizations`, form);
  }

  updateOng(form: any) {
    return this.http.put<GenericResponse>(`${this.api}/organizations`, form);
  }

  getAllOngAddresses() {
    return this.http.get(`${this.api}/organizations/addresses`);
  }

  getActiveOngsWithAvailablePets(): Observable<GenericResponse<Ong[]>> {
    return this.http.get<GenericResponse<Ong[]>>(
      `${this.api}/organizations/active-ongs-with-pets`
    );
  }

  getOngAddresses(id: string): Observable<GenericResponse<Address[]>> {
    return this.http.get<GenericResponse<Address[]>>(
      `${this.api}/organizations/addresses/${id}`
    );
  }

  activeOng(obg: ActiveOng) {
    return this.http.patch(`${this.api}/organizations/approval`, obg);
  }

  verifyOng(id: any, codigo: any) {
    return this.http.get<GenericResponse>(
      `${this.api}/organizations/verify-access?id_ong=${id}&codigo=${codigo}`
    );
  }

  definePassword(payload: { ongId: string; password: string; codigo: string }) {
    return this.http.post<GenericResponse>(
      `${this.api}/organizations/define-password`,
      payload
    );
  }

  enableDisableOng(obg: EnableDisableOng) {
    return this.http.patch(`${this.api}/organizations/activation-status`, obg);
  }

  deleteOng(ongId: string) {
    return this.http.delete(`${this.api}/organizations/${ongId}`);
  }

  buildFormData(formValue: any, file?: File | null): FormData {
    const formData = new FormData();

    // --- ONG DATA ---
    const ongData = formValue.ong;
    formData.append('Ong.Id', ongData.id || '');
    formData.append('Ong.Name', ongData.name || '');
    // Garanta que a data esteja em formato ISO ou string compatível
    formData.append('Ong.CreatedDate', ongData.created_date || '');
    formData.append('Ong.Email', ongData.email || '');
    formData.append('Ong.Description', ongData.description || '');
    formData.append('Ong.CompletedCad', String(ongData.completedCad ?? false));
    formData.append('Ong.HasBranches', String(ongData.hasBranches ?? false));
    formData.append('Ong.StepProgress', String(ongData.stepProgress ?? 1));
    formData.append('Ong.Status', String(ongData.status ?? 0)); // Se for Enum, envie o int ou string correspondente
    formData.append('Ong.Tel', ongData.tel || ''); // Faltava mapear o telefone principal se houver campo solto
    formData.append('Ong.IsWhatsapp', String(ongData.isWhatsapp ?? false));

    // Telefones da ONG (Lista)
    if (ongData.phones && ongData.phones.length > 0) {
      ongData.phones.forEach((phone: any, index: number) => {
        formData.append(`Ong.Phones[${index}].Id`, phone.id || '');
        formData.append(`Ong.Phones[${index}].Number`, phone.number || '');
        formData.append(
          `Ong.Phones[${index}].IsWhatsapp`,
          String(phone.isWhatsapp ?? false)
        );
        // formData.append(`Ong.Phones[${index}].Label`, 'Principal'); // Se necessário
      });
    }

    // --- COORDENADOR ---
    const coordData = formValue.coordenador;
    formData.append('Coordenador.Id', coordData.id || '');
    formData.append('Coordenador.Name', coordData.name || '');
    formData.append('Coordenador.Email', coordData.email || '');
    formData.append('Coordenador.Tel', coordData.tel || '');
    formData.append(
      'Coordenador.IsWhatsapp',
      String(coordData.isWhatsapp ?? false)
    );

    // --- ENDEREÇO PRINCIPAL (Address) ---
    const addressData = formValue.address;
    if (addressData) {
      formData.append('Address.Id', addressData.id || '');
      formData.append('Address.Cep', addressData.cep || '');
      formData.append('Address.Logradouro', addressData.logradouro || '');
      formData.append('Address.Numero', addressData.numero || '');
      formData.append(
        'Address.NoNumero',
        String(addressData.no_numero ?? false)
      );
      formData.append('Address.Complemento', addressData.complemento || '');
      formData.append('Address.Bairro', addressData.bairro || '');
      formData.append('Address.Cidade', addressData.cidade || '');
      formData.append('Address.Uf', addressData.uf || '');
      formData.append('Address.Geo', addressData.geo || '');
    }

    // --- REDES SOCIAIS (Lista) ---
    if (formValue.socials && formValue.socials.length > 0) {
      formValue.socials.forEach((social: any, index: number) => {
        formData.append(`Socials[${index}].Id`, social.id || '');
        formData.append(`Socials[${index}].Name`, social.name || '');
        formData.append(`Socials[${index}].Link`, social.link || '');
      });
    }

    // --- BRANCHES (FILIAIS) ---
    if (formValue.branches && formValue.branches.length > 0) {
      formValue.branches.forEach((branch: any, index: number) => {
        // Dados básicos da filial
        formData.append(`Branches[${index}].Id`, branch.id || '');
        formData.append(`Branches[${index}].Name`, branch.name || '');
        formData.append(
          `Branches[${index}].Description`,
          branch.description || ''
        );
        formData.append(
          `Branches[${index}].Active`,
          String(branch.active ?? true)
        );

        // 🔥 CORREÇÃO PRINCIPAL: Endereço da Filial deve ser PLANO (Flat) no C# BranchCommand
        // Não use `Branches[${index}].Address.Cep`, use `Branches[${index}].Cep`
        formData.append(`Branches[${index}].Cep`, branch.cep || '');
        formData.append(
          `Branches[${index}].Logradouro`,
          branch.logradouro || ''
        );
        formData.append(`Branches[${index}].Numero`, branch.numero || '');
        formData.append(
          `Branches[${index}].NoNumero`,
          String(branch.no_numero ?? false)
        );
        formData.append(
          `Branches[${index}].Complemento`,
          branch.complemento || ''
        );
        formData.append(`Branches[${index}].Bairro`, branch.bairro || '');
        formData.append(`Branches[${index}].Cidade`, branch.cidade || '');
        formData.append(`Branches[${index}].Uf`, branch.uf || '');
        formData.append(`Branches[${index}].Geo`, branch.geo || '');

        // Telefones da Filial
        if (branch.phones && branch.phones.length > 0) {
          branch.phones.forEach((phone: any, pIndex: number) => {
            formData.append(
              `Branches[${index}].Phones[${pIndex}].Number`,
              phone.number || ''
            );
            formData.append(
              `Branches[${index}].Phones[${pIndex}].IsWhatsapp`,
              String(phone.isWhatsapp ?? false)
            );
          });
        }

        // Redes Sociais da Filial
        if (branch.socials && branch.socials.length > 0) {
          branch.socials.forEach((social: any, sIndex: number) => {
            formData.append(
              `Branches[${index}].Socials[${sIndex}].Name`,
              social.name || ''
            );
            formData.append(
              `Branches[${index}].Socials[${sIndex}].Link`,
              social.link || ''
            );
          });
        }
      });
    }

    // --- ARQUIVO ---
    if (file) {
      formData.append('ProfilePicture', file);
    }

    return formData;
  }
}
