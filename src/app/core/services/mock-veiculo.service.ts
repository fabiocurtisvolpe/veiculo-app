/**
 * MockVeiculoService — use only in development / demos.
 * Returns in-memory data simulating the REST API.
 *
 * To activate, swap the provider in app.config.ts:
 *   { provide: VeiculoService, useClass: MockVeiculoService }
 */
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import {
  Veiculo,
  VeiculoPage,
  VeiculoFilter,
  RelatorioPorMarca,
} from '../models/veiculo.model';

const SEED: Veiculo[] = [
  { id: 1,  placa: 'ABC-1234', marca: 'Toyota',     modelo: 'Corolla',   ano: 2022, cor: 'Prata',    precoEmReais: 145000, precoUsd: 28000, ativo: true  },
  { id: 2,  placa: 'DEF-5678', marca: 'Honda',      modelo: 'Civic',     ano: 2023, cor: 'Preto',    precoEmReais: 165000, precoUsd: 31800, ativo: true  },
  { id: 3,  placa: 'GHI-9012', marca: 'Volkswagen', modelo: 'Polo',      ano: 2021, cor: 'Branco',   precoEmReais: 98000,  precoUsd: 18900, ativo: true  },
  { id: 4,  placa: 'JKL-3456', marca: 'Chevrolet',  modelo: 'Onix',      ano: 2023, cor: 'Vermelho', precoEmReais: 88000,  precoUsd: 16900, ativo: true  },
  { id: 5,  placa: 'MNO-7890', marca: 'Ford',       modelo: 'Territory', ano: 2022, cor: 'Azul',     precoEmReais: 190000, precoUsd: 36600, ativo: true  },
  { id: 6,  placa: 'PQR-1111', marca: 'Toyota',     modelo: 'Hilux',     ano: 2023, cor: 'Prata',    precoEmReais: 310000, precoUsd: 59800, ativo: true  },
  { id: 7,  placa: 'STU-2222', marca: 'Hyundai',    modelo: 'HB20',      ano: 2021, cor: 'Cinza',    precoEmReais: 82000,  precoUsd: 15800, ativo: false },
  { id: 8,  placa: 'VWX-3333', marca: 'Renault',    modelo: 'Kwid',      ano: 2022, cor: 'Laranja',  precoEmReais: 68000,  precoUsd: 13100, ativo: true  },
  { id: 9,  placa: 'YZA-4444', marca: 'Volkswagen', modelo: 'T-Cross',   ano: 2023, cor: 'Branco',   precoEmReais: 178000, precoUsd: 34300, ativo: true  },
  { id: 10, placa: 'BCD-5555', marca: 'Fiat',       modelo: 'Pulse',     ano: 2022, cor: 'Verde',    precoEmReais: 122000, precoUsd: 23500, ativo: true  },
  { id: 11, placa: 'EFG-6666', marca: 'Honda',      modelo: 'HR-V',      ano: 2023, cor: 'Preto',    precoEmReais: 195000, precoUsd: 37600, ativo: true  },
  { id: 12, placa: 'HIJ-7777', marca: 'Fiat',       modelo: 'Strada',    ano: 2021, cor: 'Branco',   precoEmReais: 115000, precoUsd: 22200, ativo: true  },
  { id: 13, placa: 'KLM-8888', marca: 'Chevrolet',  modelo: 'Tracker',   ano: 2023, cor: 'Azul',     precoEmReais: 175000, precoUsd: 33700, ativo: true  },
  { id: 14, placa: 'NOP-9999', marca: 'Jeep',       modelo: 'Renegade',  ano: 2022, cor: 'Cinza',    precoEmReais: 168000, precoUsd: 32400, ativo: false },
  { id: 15, placa: 'QRS-0000', marca: 'Jeep',       modelo: 'Compass',   ano: 2023, cor: 'Prata',    precoEmReais: 230000, precoUsd: 44300, ativo: true  },
];

@Injectable()
export class MockVeiculoService {
  private data: Veiculo[] = [...SEED];
  private nextId = SEED.length + 1;

  listar(filter: VeiculoFilter): Observable<VeiculoPage> {
    let result = this.data.filter((v) => v.ativo !== false || filter.marca === undefined);
    // always show all (including inactive) for admin-like behavior
    result = this.data.slice();

    if (filter.marca) result = result.filter((v) => v.marca.toLowerCase().includes(filter.marca!.toLowerCase()));
    if (filter.ano)   result = result.filter((v) => v.ano === filter.ano);
    if (filter.cor)   result = result.filter((v) => v.cor === filter.cor);
    if (filter.minPreco != null) result = result.filter((v) => (v.precoEmReais ?? 0) >= filter.minPreco!);
    if (filter.maxPreco != null) result = result.filter((v) => (v.precoEmReais ?? 0) <= filter.maxPreco!);

    const page   = filter.page  ?? 0;
    const size   = filter.size  ?? 10;
    const total  = result.length;
    const sliced = result.slice(page * size, page * size + size);

    return of({ content: sliced, totalElements: total, totalPages: Math.ceil(total / size), size, number: page }).pipe(delay(400));
  }

  buscarPorId(id: number): Observable<Veiculo> {
    const v = this.data.find((x) => x.id === id);
    return v ? of(v).pipe(delay(200)) : throwError(() => ({ status: 404 }));
  }

  criar(veiculo: Veiculo): Observable<Veiculo> {
    if (this.data.some((v) => v.placa === veiculo.placa)) {
      return throwError(() => ({ status: 409, error: { message: 'Placa já cadastrada.' } }));
    }
    const novo: Veiculo = { ...veiculo, id: this.nextId++, ativo: true };
    this.data.push(novo);
    return of(novo).pipe(delay(500));
  }

  atualizar(id: number, veiculo: Veiculo): Observable<Veiculo> {
    const idx = this.data.findIndex((v) => v.id === id);
    if (idx === -1) return throwError(() => ({ status: 404 }));
    this.data[idx] = { ...veiculo, id };
    return of(this.data[idx]).pipe(delay(400));
  }

  atualizarParcial(id: number, veiculo: Partial<Veiculo>): Observable<Veiculo> {
    const idx = this.data.findIndex((v) => v.id === id);
    if (idx === -1) return throwError(() => ({ status: 404 }));
    this.data[idx] = { ...this.data[idx], ...veiculo };
    return of(this.data[idx]).pipe(delay(400));
  }

  remover(id: number): Observable<void> {
    const idx = this.data.findIndex((v) => v.id === id);
    if (idx === -1) return throwError(() => ({ status: 404 }));
    this.data[idx] = { ...this.data[idx], ativo: false };
    return of(undefined).pipe(delay(300));
  }

  relatorio(): Observable<RelatorioPorMarca[]> {
    const map = new Map<string, number>();
    this.data.filter((v) => v.ativo !== false).forEach((v) => {
      map.set(v.marca, (map.get(v.marca) ?? 0) + 1);
    });
    const result: RelatorioPorMarca[] = Array.from(map.entries())
      .map(([marca, quantidade]) => ({ marca, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade);
    return of(result).pipe(delay(600));
  }
}
