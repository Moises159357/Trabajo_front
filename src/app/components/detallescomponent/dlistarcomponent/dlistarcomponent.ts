import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Detalle } from '../../../models/detalle.model';
import { LenteDTO } from '../../../models/LenteDTO';
import { RecetasDTO } from '../../../models/RecetasDTO';
import { DetallesService } from '../../../services/detallesservice'; 
import { Lentesservice } from '../../../services/lentesservice'; 
import { Recetasservice } from '../../../services/recetasservice'; 

@Component({
  selector: 'app-dlistarcomponent',
  standalone: true,
  imports: [MatButtonModule, MatTableModule, RouterLink],
  templateUrl: './dlistarcomponent.html',
  styleUrl: './dlistarcomponent.css',
})
export class Dlistarcomponent implements OnInit {
   displayedColumns = [
    'historial',
    'receta',
    'tratamiento',
    'intervencion',
    'lente',
    'observaciones',
    'acciones',
  ];

  detallesPrueba: Detalle[] = [];
  recetas: RecetasDTO[] = [];
  lentes: LenteDTO[] = [];
  error = '';

  constructor(
    private  detallesService: DetallesService,
    private  recetasService: Recetasservice,
    private lentesService: Lentesservice,
    private cdr:ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarCatalogos();
    this.cargarDetalles();
  }

  cargarCatalogos(): void {
    forkJoin({
      recetas: this.recetasService.getListRecetas(),
      lentes: this.lentesService.getListLentes(),
    }).subscribe({
      next: ({ recetas, lentes }) => {
        this.recetas = recetas;
        this.lentes = lentes;
      },
      error: (error: HttpErrorResponse) => {
        this.error = `No se pudieron cargar las recetas y los lentes: ${this.mensajeError(error)}`;
      },
    });
  }

  cargarDetalles(): void {
    this.error = '';
    this.detallesService.listar().subscribe({
      next: (data) => {
        this.detallesPrueba = data;
        this.cdr.detectChanges()
        console.log(data)
      },
      error: (error: HttpErrorResponse) => {
        this.error = `No se pudieron cargar los detalles: ${this.mensajeError(error)}`;
      },
    });
  }

  nombreReceta(id: number): string {
    const receta = this.recetas.find((item) => item.idReceta === id);
    return receta
      ? `#${receta.idReceta} · ${receta.fechaInicio} – ${receta.fechaFin}`
      : `Receta #${id}`;
  }

  nombreLente(id: number): string {
    const lente = this.lentes.find((item) => item.idLente === id);
    return lente ? `${lente.modelo} (${lente.marca})` : `Lente #${id}`;
  }

  eliminar(detalle: Detalle): void {
    if (!window.confirm(`¿Eliminar el detalle #${detalle.idDetalle}?`)) {
      return;
    }

    this.error = '';
    this.detallesService.eliminar(detalle.idDetalle).subscribe({
      next: () => this.cargarDetalles(),
      error: (error: HttpErrorResponse) => {
        this.error = `No se pudo eliminar el detalle: ${this.mensajeError(error)}`;
      },
    });
  }

  private mensajeError(error: HttpErrorResponse): string {
    return error.error?.message ?? error.message;
  }
}
