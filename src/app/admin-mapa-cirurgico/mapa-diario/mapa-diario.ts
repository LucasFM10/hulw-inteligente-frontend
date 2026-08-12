import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { MapaCirurgicoDia, MapaCirurgicoItem } from '../mapa-cirurgico.models';

@Component({
  selector: 'app-mapa-diario',
  standalone: true,
  imports: [CommonModule, RotuloEnumPipe],
  templateUrl: './mapa-diario.html',
})
export class MapaDiario {
  @Input({ required: true }) dia!: MapaCirurgicoDia;
  @Output() abrirItem = new EventEmitter<MapaCirurgicoItem>();

  horario(item: MapaCirurgicoItem): string {
    return `${(item.horario_inicio || '--:--').slice(0, 5)}-${(item.horario_fim || '--:--').slice(0, 5)}`;
  }

  prontidaoClasse(prontidao: string): string {
    if (prontidao === 'PRONTO') return 'bg-emerald-50 text-emerald-800 ring-emerald-600/20';
    if (prontidao === 'IMPEDIMENTO') return 'bg-red-50 text-red-800 ring-red-600/20';
    return 'bg-amber-50 text-amber-800 ring-amber-600/20';
  }
}
