import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { MapaCirurgicoDia, MapaCirurgicoItem } from '../mapa-cirurgico.models';

@Component({
  selector: 'app-mapa-semanal',
  standalone: true,
  imports: [CommonModule, RotuloEnumPipe],
  templateUrl: './mapa-semanal.html',
})
export class MapaSemanal {
  @Input({ required: true }) dias: MapaCirurgicoDia[] = [];
  @Output() abrirItem = new EventEmitter<MapaCirurgicoItem>();
  @Output() abrirDia = new EventEmitter<string>();

  horario(item: MapaCirurgicoItem): string {
    return `${(item.horario_inicio || '--:--').slice(0, 5)}-${(item.horario_fim || '--:--').slice(0, 5)}`;
  }
}
