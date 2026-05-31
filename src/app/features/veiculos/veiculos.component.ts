import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { PanelModule } from 'primeng/panel';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { ChartModule } from 'primeng/chart';
import { SkeletonModule } from 'primeng/skeleton';
import { BadgeModule } from 'primeng/badge';

import { ConfirmationService, MessageService } from 'primeng/api';

import { VeiculoService } from '../../core/services/veiculo.service';
import { AuthService } from '../../core/services/auth.service';
import { Veiculo, VeiculoFilter, RelatorioPorMarca } from '../../core/models/veiculo.model';

@Component({
  selector: 'app-veiculos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    Select,
    DialogModule,
    ConfirmDialogModule,
    ToastModule,
    TagModule,
    TooltipModule,
    PanelModule,
    DividerModule,
    InputNumberModule,
    ChartModule,
    SkeletonModule,
    BadgeModule,
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './veiculos.component.html',
  styleUrl: './veiculos.component.scss',
})
export class VeiculosComponent implements OnInit {
  veiculos: Veiculo[] = [];
  totalRecords = 0;
  loading = false;
  loadingRelatorio = false;

  // Filtros
  filter: VeiculoFilter = { page: 0, size: 10 };
  filterMarca = '';
  filterAno: number | null = null;
  filterCor = '';
  filterMinPreco: number | null = null;
  filterMaxPreco: number | null = null;

  // Dialog form
  showDialog = false;
  editMode = false;
  savingVeiculo = false;
  veiculoForm: Veiculo = this.emptyVeiculo();

  // Relatório
  showRelatorio = false;
  relatorioData: RelatorioPorMarca[] = [];
  chartData: any = null;
  chartOptions: any = null;

  readonly anos = Array.from({ length: 40 }, (_, i) => ({
    label: String(new Date().getFullYear() - i),
    value: new Date().getFullYear() - i,
  }));

  readonly cores = [
    { label: 'Branco', value: 'Branco' },
    { label: 'Preto', value: 'Preto' },
    { label: 'Prata', value: 'Prata' },
    { label: 'Cinza', value: 'Cinza' },
    { label: 'Vermelho', value: 'Vermelho' },
    { label: 'Azul', value: 'Azul' },
    { label: 'Verde', value: 'Verde' },
    { label: 'Amarelo', value: 'Amarelo' },
    { label: 'Laranja', value: 'Laranja' },
    { label: 'Marrom', value: 'Marrom' },
  ];

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }
  get email(): string {
    return this.auth.getemail();
  }
  get userRole(): string {
    return this.auth.getRole();
  }

  constructor(
    private veiculoService: VeiculoService,
    private auth: AuthService,
    private router: Router,
    private confirmService: ConfirmationService,
    private toast: MessageService
  ) {}

  ngOnInit(): void {
    this.carregarVeiculos();
  }

  carregarVeiculos(): void {
    this.loading = true;
    const f: VeiculoFilter = {
      ...this.filter,
      marca: this.filterMarca || undefined,
      ano: this.filterAno ?? undefined,
      cor: this.filterCor || undefined,
      minPreco: this.filterMinPreco ?? undefined,
      maxPreco: this.filterMaxPreco ?? undefined,
    };
    this.veiculoService.listar(f).subscribe({
      next: (page) => {
        this.veiculos = page.content;
        this.totalRecords = page.totalElements;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toast.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar veículos.' });
      },
    });
  }

  onPageChange(event: any): void {
    this.filter.page = event.first / event.rows;
    this.filter.size = event.rows;
    this.carregarVeiculos();
  }

  onSort(event: any): void {
    this.filter.sort = `${event.field},${event.order === 1 ? 'asc' : 'desc'}`;
    this.carregarVeiculos();
  }

  aplicarFiltros(): void {
    this.filter.page = 0;
    this.carregarVeiculos();
  }

  limparFiltros(): void {
    this.filterMarca = '';
    this.filterAno = null;
    this.filterCor = '';
    this.filterMinPreco = null;
    this.filterMaxPreco = null;
    this.filter.page = 0;
    this.carregarVeiculos();
  }

  novoVeiculo(): void {
    this.editMode = false;
    this.veiculoForm = this.emptyVeiculo();
    this.showDialog = true;
  }

  editarVeiculo(v: Veiculo): void {
    this.editMode = true;
    this.veiculoForm = { ...v };
    this.showDialog = true;
  }

  salvarVeiculo(): void {
    if (!this.veiculoForm.placa || !this.veiculoForm.marca || !this.veiculoForm.modelo) {
      this.toast.add({ severity: 'warn', summary: 'Atenção', detail: 'Preencha todos os campos obrigatórios.' });
      return;
    }
    this.savingVeiculo = true;
    const op = this.editMode
      ? this.veiculoService.atualizar(this.veiculoForm.id!, this.veiculoForm)
      : this.veiculoService.criar(this.veiculoForm);

    op.subscribe({
      next: () => {
        this.savingVeiculo = false;
        this.showDialog = false;
        this.toast.add({ severity: 'success', summary: 'Sucesso', detail: `Veículo ${this.editMode ? 'atualizado' : 'cadastrado'} com sucesso.` });
        this.carregarVeiculos();
      },
      error: (err) => {
        this.savingVeiculo = false;
        const detail = err.error?.message ?? 'Erro ao salvar veículo.';
        this.toast.add({ severity: 'error', summary: 'Erro', detail });
      },
    });
  }

  confirmarRemocao(v: Veiculo): void {
    this.confirmService.confirm({
      message: `Deseja remover o veículo <strong>${v.marca} ${v.modelo}</strong> (${v.placa})?`,
      header: 'Confirmar Remoção',
      icon: 'pi pi-trash',
      acceptLabel: 'Remover',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.removerVeiculo(v.id!),
    });
  }

  removerVeiculo(id: number): void {
    this.veiculoService.remover(id).subscribe({
      next: () => {
        this.toast.add({ severity: 'success', summary: 'Removido', detail: 'Veículo removido com sucesso.' });
        this.carregarVeiculos();
      },
      error: () => this.toast.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao remover veículo.' }),
    });
  }

  abrirRelatorio(): void {
    this.showRelatorio = true;
    this.loadingRelatorio = true;
    this.veiculoService.relatorio().subscribe({
      next: (data) => {
        this.relatorioData = data;
        this.buildChart(data);
        this.loadingRelatorio = false;
      },
      error: () => {
        this.loadingRelatorio = false;
        this.toast.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar relatório.' });
      },
    });
  }

  private buildChart(data: RelatorioPorMarca[]): void {
    const palette = [
      '#1a3a5c', '#2563a8', '#3b82c4', '#5ba3dc', '#7eb8f7',
      '#0d2340', '#4a7fb5', '#6495cd', '#82aece', '#a3c4e0',
    ];
    this.chartData = {
      labels: data.map((d) => d.marca),
      datasets: [
        {
          label: 'Quantidade',
          data: data.map((d) => d.quantidade),
          backgroundColor: data.map((_, i) => palette[i % palette.length]),
          borderColor: '#fff',
          borderWidth: 2,
        },
      ],
    };
    this.chartOptions = {
      plugins: {
        legend: { position: 'right' },
        title: { display: false },
      },
      responsive: true,
      maintainAspectRatio: false,
    };
  }

  logout(): void {
    this.auth.logout();
  }

  private emptyVeiculo(): Veiculo {
    return { placa: '', marca: '', modelo: '', ano: new Date().getFullYear(), cor: '', precoEmReais: undefined };
  }

  corTag(ativo?: boolean): 'success' | 'danger' {
    return ativo === false ? 'danger' : 'success';
  }

  formatCurrency(val?: number): string {
    if (val == null) return '-';
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  corHex(cor: string): string {
    const map: Record<string, string> = {
      Branco: "#f9fafb", Preto: "#111827", Prata: "#9ca3af",
      Cinza: "#6b7280", Vermelho: "#ef4444", Azul: "#3b82f6",
      Verde: "#22c55e", Amarelo: "#eab308", Laranja: "#f97316", Marrom: "#92400e"
    };
    return map[cor] ?? "#d1d5db";
  }

  totalPorMarca(): number {
    return this.relatorioData.reduce((s, r) => s + r.quantidade, 0);
  }
}

// helper color method - add inside class
