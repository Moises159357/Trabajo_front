import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { timeout } from 'rxjs';
import { Detalle } from '../../../models/detalle.model';
import { RecetasDTO } from '../../../models/RecetasDTO';
import { ReporteLenteDTO } from '../../../models/ReporteLenteDTO';
import { DetallesService } from '../../../services/detallesservice';
import { Recetasservice } from '../../../services/recetasservice';

interface ReporteReceta {
  receta: RecetasDTO;
  totalDetalles: number;
}

@Component({
  imports: [BaseChartDirective],
  selector: 'app-reporte-detallescomponent',
  styleUrl: './reporte-detallescomponent.css',
  templateUrl: './reporte-detallescomponent.html',
})
export class ReporteDetallescomponent implements OnInit {
  detalles: Detalle[] = [];
  lentes: ReporteLenteDTO[] = [];
  recetas: ReporteReceta[] = [];

  cargandoDetalles = true;
  cargandoLentes = true;
  cargandoRecetas = true;
  errorDetalles = '';
  errorLentes = '';
  errorRecetas = '';

  chartDataDetalles: ChartData<'bar'> = { labels: [], datasets: [] };
  chartDataLentes: ChartData<'doughnut'> = { labels: [], datasets: [] };
  chartDataRecetas: ChartData<'bar'> = { labels: [], datasets: [] };
  private recetasBase: RecetasDTO[] | null = null;

  chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' },
    },
  };

  constructor(
    private readonly detallesService: DetallesService,
    private readonly recetasService: Recetasservice,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarDetalles();
    this.cargarLentesMasUsados();
    this.cargarRecetas();
  }

  private cargarDetalles(): void {
    this.detallesService.listar().pipe(timeout(15000)).subscribe({
      next: (detalles) => {
        this.detalles = detalles;
        const conteoPorHistorial = new Map<number, number>();
        detalles.forEach((detalle) => {
          conteoPorHistorial.set(
            detalle.idHistorial,
            (conteoPorHistorial.get(detalle.idHistorial) ?? 0) + 1,
          );
        });

        const historiales = [...conteoPorHistorial.entries()].sort((a, b) => b[1] - a[1]);
        this.chartDataDetalles = {
          labels: historiales.map(([idHistorial]) => `Historial ${idHistorial}`),
          datasets: [
            {
              label: 'Detalles registrados',
              data: historiales.map(([, total]) => total),
              borderWidth: 1,
            },
          ],
        };
        this.cargandoDetalles = false;
        this.actualizarReporteRecetas();
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Error al cargar reporte de detalles:', error);
        this.errorDetalles = this.mensajeError(error, 'detalles');
        this.cargandoDetalles = false;
        this.actualizarReporteRecetas();
        this.cdr.detectChanges();
      },
    });
  }

  private cargarLentesMasUsados(): void {
    this.detallesService.lentesMasUsados().pipe(timeout(15000)).subscribe({
      next: (lentes) => {
        this.lentes = lentes;
        this.chartDataLentes = {
          labels: lentes.map((lente) => `${lente.marca} ${lente.modelo}`.trim()),
          datasets: [
            {
              label: 'Detalles asociados',
              data: lentes.map((lente) => lente.totalDetalles),
              borderWidth: 1,
            },
          ],
        };
        this.cargandoLentes = false;
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Error al cargar reporte de lentes más usados:', error);
        this.errorLentes = this.mensajeError(error, 'lentes más usados');
        this.cargandoLentes = false;
        this.cdr.detectChanges();
      },
    });
  }

  private cargarRecetas(): void {
    this.recetasService.getListRecetas().pipe(timeout(15000)).subscribe({
      next: (recetas) => {
        this.recetasBase = recetas;
        this.actualizarReporteRecetas();
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Error al cargar reporte de recetas:', error);
        this.errorRecetas = this.mensajeError(error, 'recetas');
        this.cargandoRecetas = false;
        this.cdr.detectChanges();
      },
    });
  }

  private actualizarReporteRecetas(): void {
    if (this.recetasBase === null || this.cargandoDetalles) {
      return;
    }

    if (this.errorDetalles) {
      this.errorRecetas = 'No se pudieron cargar los detalles asociados a las recetas.';
      this.cargandoRecetas = false;
      return;
    }

    const detallesPorReceta = new Map<number, number>();
    this.detalles.forEach((detalle) => {
      detallesPorReceta.set(
        detalle.idReceta,
        (detallesPorReceta.get(detalle.idReceta) ?? 0) + 1,
      );
    });

    this.recetas = this.recetasBase
      .map((receta) => ({
        receta,
        totalDetalles: detallesPorReceta.get(receta.idReceta) ?? 0,
      }))
      .sort((a, b) => b.totalDetalles - a.totalDetalles);
    this.chartDataRecetas = {
      labels: this.recetas.map(({ receta }) => `Receta ${receta.idReceta}`),
      datasets: [
        {
          label: 'Detalles asociados',
          data: this.recetas.map(({ totalDetalles }) => totalDetalles),
          borderWidth: 1,
        },
      ],
    };
    this.cargandoRecetas = false;
    this.cdr.detectChanges();
  }

  private mensajeError(error: unknown, recurso: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 401 || error.status === 403) {
        return `No tienes autorización para consultar ${recurso}. Inicia sesión nuevamente.`;
      }
      if (error.status === 0) {
        return `No se pudo conectar con el backend al cargar ${recurso}. Verifica que esté iniciado en http://localhost:8080.`;
      }
      if (error.status === 404) {
        return `El endpoint de ${recurso} no fue encontrado.`;
      }
    }

    if (error instanceof Error && error.name === 'TimeoutError') {
      return `La consulta de ${recurso} tardó demasiado y fue cancelada.`;
    }

    return `No se pudo cargar el reporte de ${recurso}.`;
  }
}
