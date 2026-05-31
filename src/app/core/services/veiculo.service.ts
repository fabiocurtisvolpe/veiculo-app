import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Veiculo,
  VeiculoPage,
  VeiculoFilter,
  RelatorioPorMarca,
} from '../models/veiculo.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VeiculoService {
  private readonly base = `${environment.apiUrl}/veiculos`;

  constructor(private http: HttpClient) {}

  listar(filter: VeiculoFilter): Observable<VeiculoPage> {
    let params = new HttpParams();
    if (filter.marca) params = params.set('marca', filter.marca);
    if (filter.ano) params = params.set('ano', String(filter.ano));
    if (filter.cor) params = params.set('cor', filter.cor);
    if (filter.minPreco != null) params = params.set('minPreco', String(filter.minPreco));
    if (filter.maxPreco != null) params = params.set('maxPreco', String(filter.maxPreco));
    params = params.set('page', String(filter.page ?? 0));
    params = params.set('size', String(filter.size ?? 10));
    if (filter.sort) params = params.set('sort', filter.sort);
    return this.http.get<VeiculoPage>(this.base, { params });
  }

  buscarPorId(id: number): Observable<Veiculo> {
    return this.http.get<Veiculo>(`${this.base}/${id}`);
  }

  criar(veiculo: Veiculo): Observable<Veiculo> {
    return this.http.post<Veiculo>(this.base, veiculo);
  }

  atualizar(id: number, veiculo: Veiculo): Observable<Veiculo> {
    return this.http.put<Veiculo>(`${this.base}/${id}`, veiculo);
  }

  atualizarParcial(id: number, veiculo: Partial<Veiculo>): Observable<Veiculo> {
    return this.http.patch<Veiculo>(`${this.base}/${id}`, veiculo);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  relatorio(): Observable<RelatorioPorMarca[]> {
    return this.http.get<RelatorioPorMarca[]>(`${this.base}/relatorios/por-marca`);
  }
}
