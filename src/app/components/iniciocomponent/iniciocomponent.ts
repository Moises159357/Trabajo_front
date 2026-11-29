import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router'; 

interface ProcedimientoVisual {
  titulo: string;
  subtitulo: string;
  imagen: string;
  alt: string;
  descripcion: string;
}

@Component({
  selector: 'app-iniciocomponent',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './iniciocomponent.html',
  styleUrl: './iniciocomponent.css'
})
export class Iniciocomponent {
  pilaresClinicos: string[] = [
    'Evaluación preventiva y diagnóstico oftalmológico preciso',
    'Seguimiento clínico digital y recetas sin papel',
    'Atención orientada al cuidado integral de tu visión'
  ];

  procedimientos: ProcedimientoVisual[] = [
    {
      titulo: 'Protección de Ojos',
      subtitulo: 'Proceso de cuidado y prevención ocular',
      imagen: '/proteccion.jpg',
      alt: 'Proceso de protección y examen ocular',
      descripcion:
        'Evaluamos tu agudeza visual, superficie ocular y fatiga frente a pantallas para definir medidas preventivas, protección UV y controles periódicos adaptados a tu rutina.'
    },
    {
      titulo: 'Miopía',
      subtitulo: 'Cómo se realiza su evaluación y corrección',
      imagen: '/miopia.jpg',
      alt: 'Evaluación y corrección de miopía',
      descripcion:
        'Medimos cómo enfoca la luz en tu ojo para determinar la graduación exacta y realizar la corrección mediante lentes oftálmicos, lentes de contacto o alternativas refractivas según indicación médica.'
    },
    {
      titulo: 'Láser en los Ojos',
      subtitulo: 'Para qué funciona el tratamiento láser',
      imagen: '/laser.jpg',
      alt: 'Procedimiento con láser en los ojos',
      descripcion:
        'Permite moldear con alta precisión la córnea o tratar estructuras oculares específicas para corregir defectos refractivos y mejorar la calidad visual de forma ambulatoria.'
    },
    {
      titulo: 'Cataratas',
      subtitulo: 'Cómo lo tratamos en consulta y cirugía',
      imagen: '/cataratas.jpg',
      alt: 'Tratamiento de cataratas con lente intraocular',
      descripcion:
        'Tratamos la opacidad del cristalino mediante cirugía especializada para retirar el cristalino afectado e implantar un lente intraocular que devuelva nitidez y claridad visual.'
    }
  ];
}