import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild, inject, signal } from '@angular/core';
import { WebrtcTeleconsultaService } from '../../core/services/webrtc-teleconsulta.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime, switchMap } from 'rxjs';
import { Alerta, ConsultaAsincrona, EntradaSala, PacienteBusqueda, ResultadoRppg, Riesgo, Sprint5Service, Verificacion, mensajeError } from './sprint5.service';

const ESTILO = `.s5{max-width:1100px;margin:24px auto;padding:28px;font-family:inherit;background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.s5 h2{font-size:24px;font-weight:700;color:#0f2b5b;margin:0 0 6px}.s5 h3{font-size:16px;font-weight:600;margin:22px 0 8px;color:#0f2b5b}
.s5 .intro{color:#475569;margin:0 0 20px;line-height:1.5;max-width:820px}
.s5 input,.s5 select,.s5 textarea{border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin:4px 8px 8px 0;font:inherit}.s5 label{margin-right:8px;font-weight:500}
.s5 table{width:100%;border-collapse:collapse}.s5 th,.s5 td{padding:10px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:middle}
.s5 th{background:#f8fafc;font-weight:600;color:#334155;font-size:13px}
.s5 button{padding:8px 14px;border-radius:8px;border:1px solid #1d4ed8;background:#1d4ed8;color:#fff;cursor:pointer;margin:2px 4px 2px 0;font-weight:500}
.s5 button:disabled{opacity:.5;cursor:not-allowed}.s5 button.sec{background:#fff;color:#1d4ed8}.s5 button.peligro{background:#fff;color:#b91c1c;border-color:#b91c1c}
.s5 .err{color:#b91c1c}.s5 .ok{color:#15803d}
.s5 .chip{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600}
.verde{background:#dcfce7;color:#166534}.ambar{background:#fef3c7;color:#92400e}.rojo{background:#fee2e2;color:#991b1b}.gris{background:#f1f5f9;color:#475569}
.s5 .vacio{padding:28px;text-align:center;color:#64748b;background:#f8fafc;border-radius:12px;margin-top:8px}
.s5 .caja{padding:14px 16px;border-radius:12px;margin:12px 0;background:#eff6ff;border:1px solid #bfdbfe}
.s5 .caja.bien{background:#f0fdf4;border-color:#bbf7d0}.s5 .caja.aviso{background:#fffbeb;border-color:#fde68a}.s5 .caja.mal{background:#fef2f2;border-color:#fecaca}
.s5 .tarjeta{border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px}
.s5 .fotos img{width:110px;height:110px;object-fit:cover;border-radius:10px;margin:6px 6px 0 0;cursor:zoom-in;border:1px solid #e5e7eb}`;
const ESTILO_CHIP = `.s5{max-width:1100px;margin:24px auto;padding:28px;font-family:inherit;background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
h2{font-size:24px;font-weight:700;color:#0f2b5b;margin:0 0 6px}h3{font-size:16px;font-weight:600;margin:22px 0 8px;color:#0f2b5b}
.intro{color:#475569;margin:0 0 20px;line-height:1.5;max-width:820px}
input,select,textarea{border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin:4px 8px 8px 0;font:inherit}label{margin-right:8px;font-weight:500}
table{width:100%;border-collapse:collapse}th,td{padding:10px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:middle}
th{background:#f8fafc;font-weight:600;color:#334155;font-size:13px}
button{padding:8px 14px;border-radius:8px;border:1px solid #1d4ed8;background:#1d4ed8;color:#fff;cursor:pointer;margin:2px 4px 2px 0;font-weight:500}
button:disabled{opacity:.5;cursor:not-allowed}button.sec{background:#fff;color:#1d4ed8}button.peligro{background:#fff;color:#b91c1c;border-color:#b91c1c}
.err{color:#b91c1c}.ok{color:#15803d}
.chip{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600}
.verde{background:#dcfce7;color:#166534}.ambar{background:#fef3c7;color:#92400e}.rojo{background:#fee2e2;color:#991b1b}.gris{background:#f1f5f9;color:#475569}
.vacio{padding:28px;text-align:center;color:#64748b;background:#f8fafc;border-radius:12px;margin-top:8px}
.caja{padding:14px 16px;border-radius:12px;margin:12px 0;background:#eff6ff;border:1px solid #bfdbfe}
.caja.bien{background:#f0fdf4;border-color:#bbf7d0}.caja.aviso{background:#fffbeb;border-color:#fde68a}.caja.mal{background:#fef2f2;border-color:#fecaca}
.tarjeta{border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px}
.fotos img{width:110px;height:110px;object-fit:cover;border-radius:10px;margin:6px 6px 0 0;cursor:zoom-in;border:1px solid #e5e7eb}`;

const CHIP: Record<string, [string, string]> = {
  CORRECTO: ['Funciona', 'verde'], ADVERTENCIA: ['Lento', 'ambar'], ERROR: ['No funciona', 'rojo'],
  ALTA: ['Urgente', 'rojo'], MEDIA: ['Media', 'ambar'], BAJA: ['Sin urgencia', 'verde'],
  ALTO: ['Riesgo alto', 'rojo'], MEDIO: ['Riesgo medio', 'ambar'], BAJO: ['Riesgo bajo', 'verde'],
  SECA: ['Tos seca', 'gris'], SANA: ['Suena sana', 'verde'], CON_SIGNOS: ['Signos respiratorios', 'ambar'], NO_CONCLUYENTE: ['No concluyente', 'ambar'], PRODUCTIVA: ['Tos con flema', 'gris'], ACTIVA: ['Activa', 'rojo'], ATENDIDA: ['Atendida', 'verde'],
  RECORDATORIO: ['Recordatorio enviado', 'verde'], REASIGNADA: ['Cupo liberado', 'gris'], REASIGNAR: ['Cupo liberado', 'gris'],
};

/** Etiqueta de color con texto entendible en lugar del código interno. */
@Component({ selector: 'app-s5-chip', standalone: true, styles: [ESTILO_CHIP],
  template: `<span class="chip" [class]="'chip ' + (c()[1])">{{c()[0]}}</span>` })
export class ChipS5 { @Input() v: string | null = ''; c() { return CHIP[(this.v ?? '').toUpperCase()] ?? [this.v ?? '–', 'gris']; } }

/** Buscador de pacientes por nombre o CI (en lugar de escribir un número interno). */
@Component({ selector: 'app-s5-paciente', standalone: true, imports: [CommonModule, FormsModule], styles: [ESTILO + `.lista{border:1px solid #e5e7eb;border-radius:10px;max-width:460px;margin-top:-4px}
.lista div{padding:9px 12px;cursor:pointer;border-bottom:1px solid #f1f5f9}.lista div:hover{background:#eff6ff}.sel{display:inline-flex;gap:10px;align-items:center;padding:8px 12px;background:#eff6ff;border-radius:10px}`],
  template: `<div class="s5" style="all:unset;display:block">
<ng-container *ngIf="!elegido; else sel">
<input style="width:420px" placeholder="🔎 Escriba el nombre o CI del paciente" [(ngModel)]="texto" (ngModelChange)="buscar$.next($event)" (focus)="buscar$.next(texto)">
<div class="lista" *ngIf="resultados().length"><div *ngFor="let p of resultados()" (click)="elegir(p)"><b>{{p.nombre}}</b> <span style="color:#64748b">· CI {{p.ci}}</span></div></div>
<div *ngIf="buscado() && !resultados().length" style="color:#64748b">No se encontraron pacientes.</div>
</ng-container>
<ng-template #sel><span class="sel">👤 <b>{{elegido!.nombre}}</b> · CI {{elegido!.ci}} <button class="sec" (click)="elegido=null;resultados.set([]);cambio.emit(null)">Cambiar</button></span></ng-template></div>` })
export class SelectorPaciente implements OnInit {
  private api = inject(Sprint5Service);
  @Output() cambio = new EventEmitter<PacienteBusqueda | null>();
  texto = ''; elegido: PacienteBusqueda | null = null; resultados = signal<PacienteBusqueda[]>([]); buscado = signal(false);
  buscar$ = new Subject<string>();
  ngOnInit() { this.buscar$.pipe(debounceTime(250), switchMap((q) => this.api.buscarPacientes(q))).subscribe((r) => { this.resultados.set(r); this.buscado.set(true); }); }
  elegir(p: PacienteBusqueda) { this.elegido = p; this.resultados.set([]); this.cambio.emit(p); }
}

/** CU37 – Administración: publicar nueva versión de la plantilla de consentimiento. */
@Component({ selector: 'app-cu37-plantillas', standalone: true, imports: [CommonModule, FormsModule, ChipS5, SelectorPaciente], styles: [ESTILO], template: `
<div class="s5"><h2>Consentimientos informados</h2>
<p class="intro">Aquí se redacta el texto que el paciente firma en la app antes de una teleconsulta o de compartir sus datos. Si publica una versión nueva, los pacientes deberán volver a firmar. También puede consultar qué firmó cada paciente.</p>
<h3>Texto del consentimiento</h3>
<label>Tipo <select [(ngModel)]="tipo" (change)="cargar()"><option value="TELECONSULTA">Teleconsulta</option><option value="DATOS">Uso y envío de datos</option></select></label>
<span *ngIf="vigente() as v" class="chip verde">Versión vigente: {{v.version}}</span><span *ngIf="!vigente()" class="chip ambar">Sin versión publicada</span>
<textarea rows="10" style="width:100%" [(ngModel)]="texto"></textarea>
<button (click)="publicar()" [disabled]="texto.length < 20 || texto === original">Publicar nueva versión</button>
<span *ngIf="texto === original" style="color:#64748b;font-size:13px">Modifique el texto para publicar una versión nueva.</span>
<div class="caja mal" *ngIf="error()">{{error()}}</div><div class="caja bien" *ngIf="info()">{{info()}}</div>
<h3>Consentimientos de un paciente</h3>
<app-s5-paciente (cambio)="verPaciente($event?.id_paciente)"></app-s5-paciente>
<table *ngIf="firmas().length"><tr><th>Documento</th><th>Versión</th><th>Firmado el</th><th>Estado</th></tr>
<tr *ngFor="let f of firmas()"><td>{{f.tipo === 'DATOS' ? 'Uso y envío de datos' : 'Teleconsulta'}}</td><td>{{f.version}}</td><td>{{f.firmado_en | date:'dd/MM/yyyy HH:mm'}}</td>
<td><span class="chip" [class]="f.estado === 'VIGENTE' ? 'chip verde' : 'chip rojo'">{{f.estado === 'VIGENTE' ? 'Vigente' : 'Revocado'}}</span></td></tr></table>
<div class="vacio" *ngIf="buscoPaciente() && !firmas().length">Este paciente todavía no firmó ningún consentimiento.</div></div>` })
export class PlantillasConsentimiento implements OnInit {
  private api = inject(Sprint5Service);
  tipo = 'TELECONSULTA'; texto = ''; original = '';
  vigente = signal<{ version: number } | null>(null); error = signal(''); info = signal('');
  firmas = signal<{ tipo: string; version: number; estado: string; firmado_en: string }[]>([]); buscoPaciente = signal(false);
  ngOnInit() { this.cargar(); }
  cargar() { this.info.set(''); this.api.plantillaVigente(this.tipo).subscribe({ next: (v) => { this.vigente.set(v); this.texto = this.original = v.texto; },
    error: () => { this.vigente.set(null); this.texto = this.original = ''; } }); }
  publicar() {
    if (!confirm('¿Publicar la nueva versión? Todos los pacientes tendrán que volver a firmar.')) return;
    this.error.set(''); this.api.publicarPlantilla(this.tipo, this.texto).subscribe({
    next: () => { this.cargar(); this.info.set('Versión publicada. Los pacientes verán el texto nuevo y deberán firmarlo.'); },
    error: (e) => this.error.set(mensajeError(e)) }); }
  verPaciente(id?: number) { this.firmas.set([]); this.buscoPaciente.set(false); if (!id) return;
    this.api.consentimientosPaciente(id).subscribe({ next: (r) => { this.firmas.set(r); this.buscoPaciente.set(true); }, error: (e) => this.error.set(mensajeError(e)) }); }
}

/** CU38 – Panel de sala de espera virtual del médico. */
@Component({ selector: 'app-cu38-sala', standalone: true, imports: [CommonModule, ChipS5], styles: [ESTILO], template: `
<div class="s5"><h2>Sala de espera virtual</h2>
<p class="intro">Pacientes que ya entraron desde la app para su teleconsulta, con el resultado de la prueba de su cámara, micrófono e internet. Al hacer clic en <b>Hacer pasar</b>, el celular del paciente le avisa y usted entra a la videollamada. La lista se actualiza sola cada 5 segundos.</p>
<table *ngIf="entradas().length"><tr><th>Paciente</th><th>Hora de la cita</th><th>Esperando</th><th>Cámara</th><th>Micrófono</th><th>Internet</th><th></th></tr>
<tr *ngFor="let e of entradas()"><td><b>{{e.paciente}}</b></td><td>{{e.hora}}</td><td>{{espera(e.ingreso_en)}}</td>
<td><app-s5-chip [v]="e.resultado['camara']"/></td><td><app-s5-chip [v]="e.resultado['microfono']"/></td><td><app-s5-chip [v]="e.resultado['red']"/></td>
<td><button (click)="admitir(e)">Hacer pasar</button></td></tr></table>
<div class="vacio" *ngIf="cargado() && !entradas().length">🕐 No hay pacientes esperando en este momento.<br><small>Cuando un paciente entre desde la app aparecerá aquí automáticamente.</small></div>
<div class="caja mal" *ngIf="error()">{{error()}}</div></div>` })
export class SalaEsperaMedico implements OnInit {
  private api = inject(Sprint5Service); private router = inject(Router);
  entradas = signal<EntradaSala[]>([]); error = signal(''); cargado = signal(false);
  ngOnInit() { this.cargar(); const t = setInterval(() => document.body.contains(document.querySelector('app-cu38-sala')) ? this.cargar() : clearInterval(t), 5000); }
  cargar() { this.api.salaEspera().subscribe({ next: (r) => { this.entradas.set(r); this.cargado.set(true); this.error.set(''); }, error: (e) => this.error.set(mensajeError(e)) }); }
  espera(desde: string) { const m = Math.max(0, Math.round((Date.now() - new Date(desde).getTime()) / 60000)); return m < 1 ? 'recién llegó' : `${m} min`; }
  admitir(e: EntradaSala) { this.api.admitir(e.id).subscribe({ next: () => this.router.navigate(['/admin/consulta-virtual'], { queryParams: { cita: e.id_cita } }), error: (x) => this.error.set(mensajeError(x)) }); }
}

/** CU39 – Revisión manual de identidad (recepción). */
@Component({ selector: 'app-cu39-revision', standalone: true, imports: [CommonModule], styles: [ESTILO], template: `
<div class="s5"><h2>Revisión de identidad</h2>
<p class="intro">Pacientes cuya selfie no coincidió con la foto de su carnet después de 3 intentos en la app. Llámelos o pídales que vengan con su carnet y decida si aprueba su identidad. Las fotos no se guardan por privacidad.</p>
<table *ngIf="pendientes().length"><tr><th>Paciente</th><th>Parecido de la última foto</th><th>Intentos</th><th></th></tr>
<tr *ngFor="let v of pendientes()"><td><b>{{v.paciente ?? 'Paciente ' + v.id_paciente}}</b></td>
<td>{{v.similitud != null ? ((v.similitud * 100) | number:'1.0-0') + ' %' : '–'}}</td><td>{{v.intentos}}</td>
<td><button (click)="decidir(v,'aprobar')">Aprobar identidad</button><button class="peligro" (click)="decidir(v,'rechazar')">Rechazar</button></td></tr></table>
<div class="vacio" *ngIf="cargado() && !pendientes().length">✅ No hay verificaciones pendientes de revisión.</div>
<div class="caja bien" *ngIf="info()">{{info()}}</div></div>` })
export class RevisionIdentidad implements OnInit {
  private api = inject(Sprint5Service); pendientes = signal<Verificacion[]>([]); cargado = signal(false); info = signal('');
  ngOnInit() { this.cargar(); }
  cargar() { this.api.pendientesIdentidad().subscribe((r) => { this.pendientes.set(r); this.cargado.set(true); }); }
  decidir(v: Verificacion, d: 'aprobar' | 'rechazar') {
    const nombre = v.paciente ?? 'este paciente';
    if (!confirm(d === 'aprobar' ? `¿Confirma que verificó en persona la identidad de ${nombre}?` : `¿Rechazar la identidad de ${nombre}? No podrá usar teleconsultas.`)) return;
    this.api.revisarIdentidad(v.id, d).subscribe(() => { this.info.set(`Identidad de ${nombre} ${d === 'aprobar' ? 'aprobada' : 'rechazada'}.`); this.cargar(); }); }
}

/** CU40 + CU41 – Exploración en teleconsulta: signos por cámara (rPPG) y anotación de capturas. */
@Component({ selector: 'app-cu40-41-exploracion', standalone: true, imports: [CommonModule, FormsModule], styles: [ESTILO + `.lienzo{position:relative;display:inline-block}.lienzo canvas{position:absolute;left:0;top:0}`], template: `
<div class="s5"><h2>Exploración remota</h2>
<p class="intro">Durante la videollamada: mida el pulso del paciente con la cámara (debe quedarse quieto, con buena luz, 20 segundos) y dibuje sobre su imagen para señalar zonas; el paciente ve los trazos en su celular.</p>
<p *ngIf="!stream" class="err">Abra esta herramienta desde la teleconsulta activa: mide y anota sobre el video del paciente.</p>
<p *ngIf="stream" class="ok">Video del paciente en vivo · {{enviando() ? 'los trazos se envían al paciente' : 'canal de anotaciones aún no conectado'}}</p>
<div class="lienzo"><video #video autoplay muted playsinline width="640" height="480"></video>
<canvas #dibujo width="640" height="480" (mousedown)="trazando=true;iniciar($event)" (mousemove)="trazar($event)" (mouseup)="trazando=false"></canvas></div>
<div><button (click)="medir()" [disabled]="midiendo()">{{midiendo() ? 'Midiendo… ' + restante() + ' s' : 'Medir signos (20 s)'}}</button>
<button class="sec" (click)="guardarCaptura()">Capturar y guardar anotación</button>
<button class="sec" (click)="limpiar()">Borrar trazos</button>
<input placeholder="Nota para la captura (opcional)" [(ngModel)]="nota" style="min-width:260px"></div>
<div *ngIf="resultado() as r" class="caja" [class.bien]="r.registrado" [class.aviso]="!r.registrado">
<b *ngIf="r.registrado">Pulso: {{r.lpm}} latidos/min · Respiración: {{r.rpm ?? 'no se pudo medir'}}{{r.rpm ? ' por min' : ''}}</b>
<b *ngIf="!r.registrado">No se pudo medir con seguridad</b>
<div>{{r.registrado ? 'Señal clara y estable: valor guardado en la consulta.' : r.mensaje}}</div>
<small>Estimación orientativa por cámara (rPPG); no reemplaza un oxímetro o tensiómetro.</small></div><p class="err">{{error()}}</p><p class="ok">{{info()}}</p></div>` })
export class ExploracionRemota implements OnInit, OnChanges {
  @ViewChild('video', { static: true }) video!: ElementRef<HTMLVideoElement>;
  @ViewChild('dibujo', { static: true }) dibujo!: ElementRef<HTMLCanvasElement>;
  /** Stream remoto del paciente (WebRTC) que entrega la teleconsulta. */
  @Input() stream: MediaStream | null = null;
  @Input() idCita = 0;
  private api = inject(Sprint5Service);
  private rtc = inject(WebrtcTeleconsultaService);
  nota = ''; trazando = false; enviando = signal(false);
  midiendo = signal(false); restante = signal(0); resultado = signal<ResultadoRppg | null>(null); error = signal(''); info = signal('');
  ngOnInit() {
    if (!this.idCita) this.idCita = Number(new URLSearchParams(location.search).get('cita') ?? 0);
    this.ngOnChanges();
  }
  ngOnChanges() { if (this.video) this.video.nativeElement.srcObject = this.stream; }
  /** Promedia el RGB de la región de la frente (tercio central superior) a 30 fps durante 20 s. */
  medir() {
    if (!this.stream) { this.error.set('No hay video del paciente'); return; }
    const fps = 30, total = fps * 20, rgb: number[][] = [];
    const c = document.createElement('canvas'); c.width = 64; c.height = 32; const ctx = c.getContext('2d', { willReadFrequently: true })!;
    const v = this.video.nativeElement; this.midiendo.set(true);
    const t = setInterval(() => {
      ctx.drawImage(v, v.videoWidth * 0.35, v.videoHeight * 0.12, v.videoWidth * 0.3, v.videoHeight * 0.12, 0, 0, 64, 32);
      const d = ctx.getImageData(0, 0, 64, 32).data; let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4; rgb.push([r / n, g / n, b / n]); this.restante.set(Math.ceil((total - rgb.length) / fps));
      if (rgb.length >= total) { clearInterval(t); this.midiendo.set(false);
        this.api.medirRppg(this.idCita, fps, rgb).subscribe({ next: (x) => this.resultado.set(x), error: (e) => this.error.set(mensajeError(e)) }); }
    }, 1000 / fps);
  }
  private pos(e: MouseEvent) { const r = this.dibujo.nativeElement.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  private enviar(tipo: 'inicio' | 'punto' | 'limpiar', x = 0, y = 0) {
    const c = this.dibujo.nativeElement;
    this.enviando.set(this.rtc.enviarAnotacion({ tipo, x: x / c.width, y: y / c.height }));
  }
  iniciar(e: MouseEvent) { const ctx = this.dibujo.nativeElement.getContext('2d')!; const [x, y] = this.pos(e); ctx.beginPath(); ctx.moveTo(x, y);
    this.enviar('inicio', x, y); }
  trazar(e: MouseEvent) { if (!this.trazando) return; const ctx = this.dibujo.nativeElement.getContext('2d')!; const [x, y] = this.pos(e);
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.lineTo(x, y); ctx.stroke(); this.enviar('punto', x, y); }
  limpiar() { const c = this.dibujo.nativeElement; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); this.enviar('limpiar'); }
  guardarCaptura() {
    const c = document.createElement('canvas'); c.width = 640; c.height = 480; const ctx = c.getContext('2d')!;
    ctx.drawImage(this.video.nativeElement, 0, 0, 640, 480); ctx.drawImage(this.dibujo.nativeElement, 0, 0);
    this.api.guardarCaptura(this.idCita, c.toDataURL('image/png'), this.nota).subscribe({
      next: () => this.info.set('Captura anotada guardada en la consulta'), error: (e) => this.error.set(mensajeError(e)) });
  }
}

/** CU42 + CU44 – Evolución de movilidad articular y análisis de tos del paciente. */
@Component({ selector: 'app-cu42-44-seguimiento', standalone: true, imports: [CommonModule, ChipS5, SelectorPaciente], styles: [ESTILO], template: `
<div class="s5"><h2>Seguimiento del paciente</h2>
<p class="intro">Mediciones que el paciente hace en casa con la app: cuánto mueve una articulación (rehabilitación) y el análisis de su tos con IA. Busque al paciente para ver su evolución.</p>
<app-s5-paciente (cambio)="cargar($event?.id_paciente)"></app-s5-paciente>
<ng-container *ngIf="id">
<h3>Movilidad articular</h3>
<table *ngIf="movilidad().length"><tr><th>Fecha</th><th>Articulación</th><th>Ángulo máximo</th><th>Del rango normal</th></tr>
<tr *ngFor="let m of movilidad()"><td>{{m.medido_en | date:'dd/MM/yyyy HH:mm'}}</td><td>{{nombreArt(m.articulacion)}}</td><td><b>{{m.angulo_max | number:'1.0-0'}}°</b></td>
<td><div style="background:#e5e7eb;border-radius:6px;width:160px;height:10px"><div [style.width.%]="pct(m)" style="background:#1d4ed8;height:10px;border-radius:6px"></div></div> {{pct(m)}} %</td></tr></table>
<div class="vacio" *ngIf="!movilidad().length">El paciente aún no registró mediciones de movilidad.</div>
<h3>Análisis de tos</h3>
<table *ngIf="tos().length"><tr><th>Fecha</th><th>Tipo</th><th>¿Suena sana?</th><th>Seguridad de la IA</th><th>Toses detectadas</th></tr>
<tr *ngFor="let t of tos()"><td>{{t.creado_en | date:'dd/MM/yyyy HH:mm'}}</td><td><app-s5-chip [v]="t.clase"/></td><td><app-s5-chip [v]="t.salud ?? '–'"/></td><td>{{t.confianza | percent}}</td><td>{{t.episodios}}</td></tr></table>
<div class="vacio" *ngIf="!tos().length">El paciente aún no grabó su tos.</div>
<p style="color:#64748b;font-size:13px">Los resultados de IA son orientativos y deben interpretarse junto con la evaluación clínica.</p>
</ng-container>
<div class="caja mal" *ngIf="error()">{{error()}}</div></div>` })
export class SeguimientoPaciente {
  private api = inject(Sprint5Service); id = 0; error = signal('');
  movilidad = signal<{ articulacion: string; angulo_max: number; medido_en: string }[]>([]);
  tos = signal<{ clase: string; confianza: number; episodios: number; creado_en: string; salud?: string | null }[]>([]);
  private normal: Record<string, number> = { HOMBRO: 180, CODO: 150, RODILLA: 135, CADERA: 120, MUNECA: 80 };
  nombreArt(a: string) { return ({ HOMBRO: 'Hombro', CODO: 'Codo', RODILLA: 'Rodilla', CADERA: 'Cadera', MUNECA: 'Muñeca' } as Record<string, string>)[a] ?? a; }
  pct(m: { articulacion: string; angulo_max: number }) { return Math.min(100, Math.round(m.angulo_max / (this.normal[m.articulacion] ?? 180) * 100)); }
  cargar(id?: number) { this.error.set(''); this.id = id ?? 0; this.movilidad.set([]); this.tos.set([]); if (!id) return;
    this.api.movilidad(id).subscribe({ next: (r) => this.movilidad.set([...r].reverse()), error: (e) => this.error.set(mensajeError(e)) });
    this.api.tos(id).subscribe({ next: (r) => this.tos.set([...r].reverse()), error: (e) => this.error.set(mensajeError(e)) }); }
}

/** CU43 – Bandeja priorizada de consultas asíncronas. */
@Component({ selector: 'app-cu43-bandeja', standalone: true, imports: [CommonModule, FormsModule, ChipS5], styles: [ESTILO], template: `
<div class="s5"><h2>Consultas asíncronas</h2>
<p class="intro">Consultas que los pacientes enviaron por la app con fotos y una descripción, sin videollamada. La IA las ordena: <b>las urgentes aparecen primero</b>. Responda por escrito; el paciente lo verá en su app.</p>
<div *ngFor="let c of bandeja()" class="tarjeta" [style.border-left]="'5px solid ' + (c.prioridad === 'ALTA' ? '#dc2626' : c.prioridad === 'MEDIA' ? '#d97706' : '#16a34a')">
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><app-s5-chip [v]="c.prioridad"/> <b>{{c.paciente ?? 'Paciente'}}</b>
<span style="color:#64748b">· responder antes de {{c.plazo | date:'dd/MM HH:mm'}}</span><span class="chip rojo" *ngIf="c.vencida">Plazo vencido</span></div>
<p style="font-size:15px;margin:10px 0">“{{c.descripcion}}”</p>
<div class="fotos" *ngIf="c.fotos?.length"><a *ngFor="let f of c.fotos" [href]="src(f)" target="_blank"><img [src]="src(f)" alt="Foto enviada por el paciente"></a></div>
<div style="color:#64748b;font-size:13px;margin:8px 0">IA: probabilidad de lesión o caso urgente {{c.puntaje_ia | percent}} (orientativo)</div>
<textarea rows="3" style="width:100%" [(ngModel)]="respuestas[c.id]" placeholder="Escriba su respuesta e indicaciones para el paciente"></textarea>
<button (click)="responder(c)" [disabled]="(respuestas[c.id] ?? '').trim().length < 5">Enviar respuesta</button></div>
<div class="vacio" *ngIf="cargado() && !bandeja().length">📭 No hay consultas pendientes. ¡Bandeja al día!</div>
<div class="caja bien" *ngIf="info()">{{info()}}</div><div class="caja mal" *ngIf="error()">{{error()}}</div></div>` })
export class BandejaAsincrona implements OnInit {
  private api = inject(Sprint5Service); bandeja = signal<ConsultaAsincrona[]>([]); respuestas: Record<number, string> = {};
  error = signal(''); info = signal(''); cargado = signal(false);
  private orden: Record<string, number> = { ALTA: 0, MEDIA: 1, BAJA: 2 };
  ngOnInit() { this.cargar(); }
  src(f: string) { return f.startsWith('data:') ? f : 'data:image/jpeg;base64,' + f; }
  cargar() { this.api.bandejaAsincrona().subscribe((r) => { this.bandeja.set([...r].sort((a, b) => (this.orden[a.prioridad] - this.orden[b.prioridad]) || a.plazo.localeCompare(b.plazo))); this.cargado.set(true); }); }
  responder(c: ConsultaAsincrona) { this.error.set(''); this.api.responder(c.id, this.respuestas[c.id] ?? '').subscribe({
    next: () => { this.info.set(`Respuesta enviada a ${c.paciente ?? 'el paciente'}.`); this.cargar(); }, error: (e) => this.error.set(mensajeError(e)) }); }
}

/** CU46 – Panel de riesgo de inasistencia. */
@Component({ selector: 'app-cu46-inasistencias', standalone: true, imports: [CommonModule, FormsModule, ChipS5], styles: [ESTILO], template: `
<div class="s5"><h2>Riesgo de inasistencia</h2>
<p class="intro">La IA estima qué pacientes probablemente <b>no asistirán</b> a su cita (según faltas anteriores, anticipación, horario, etc.). Envíe un <b>recordatorio</b> a los de riesgo alto o <b>libere el cupo</b> para dárselo al siguiente de la lista de espera.</p>
<label>Día <input type="date" [(ngModel)]="fecha"></label><button (click)="calcular()" [disabled]="calculando()">{{calculando() ? 'Calculando…' : 'Calcular riesgo'}}</button>
<table *ngIf="riesgos().length"><tr><th>Paciente</th><th>Cita</th><th>Probabilidad de faltar</th><th>Nivel</th><th>Acción tomada</th><th></th></tr>
<tr *ngFor="let r of riesgos()"><td><b>{{r.paciente ?? '–'}}</b></td><td>{{r.fecha | date:'dd/MM'}} {{r.hora}} <small style="color:#64748b">{{r.modalidad === 'TELEMEDICINA' ? 'Video' : 'Presencial'}}</small></td>
<td>{{r.probabilidad | percent}}</td><td><app-s5-chip [v]="r.nivel"/></td><td><app-s5-chip *ngIf="r.accion" [v]="r.accion"/><span *ngIf="!r.accion">–</span></td>
<td><ng-container *ngIf="!r.accion"><button (click)="actuar(r,'recordatorio')">Enviar recordatorio</button><button class="peligro" (click)="actuar(r,'reasignar')">Liberar cupo</button></ng-container></td></tr></table>
<div class="vacio" *ngIf="cargado() && !riesgos().length">Elija un día y presione <b>Calcular riesgo</b> para ver las citas.</div>
<div class="caja bien" *ngIf="info()">{{info()}}</div><div class="caja mal" *ngIf="error()">{{error()}}</div></div>` })
export class PanelInasistencias implements OnInit {
  private api = inject(Sprint5Service); fecha = ''; riesgos = signal<Riesgo[]>([]); error = signal(''); info = signal(''); cargado = signal(false); calculando = signal(false);
  ngOnInit() { this.api.riesgos().subscribe((r) => { this.riesgos.set(r); this.cargado.set(true); }); }
  calcular() { this.calculando.set(true); this.api.calcularRiesgos(this.fecha || undefined).subscribe({ next: () => { this.calculando.set(false); this.ngOnInit(); },
    error: (e) => { this.calculando.set(false); this.error.set(mensajeError(e)); } }); }
  actuar(r: Riesgo, a: 'recordatorio' | 'reasignar') {
    if (a === 'reasignar' && !confirm(`¿Liberar el cupo de ${r.paciente ?? 'este paciente'}? Su cita se cancelará y se ofrecerá al siguiente de la lista de espera.`)) return;
    this.error.set(''); this.api.actuarRiesgo(r.id_cita, a).subscribe({ next: () => { this.info.set(a === 'recordatorio' ? `Recordatorio enviado a ${r.paciente}.` : 'Cupo liberado y ofrecido a la lista de espera.'); this.ngOnInit(); },
      error: (e) => this.error.set(mensajeError(e)) }); }
}

/** CU47 – Vigilancia epidemiológica. */
@Component({ selector: 'app-cu47-epidemiologia', standalone: true, imports: [CommonModule, ChipS5], styles: [ESTILO], template: `
<div class="s5"><h2>Vigilancia epidemiológica</h2>
<p class="intro">Cuenta los diagnósticos de cada semana y los compara con las semanas anteriores. Si una enfermedad aumenta más de lo normal (posible brote), se crea una <b>alerta</b> para avisar a las autoridades y tomar medidas.</p>
<button (click)="detectar()" [disabled]="analizando()">{{analizando() ? 'Analizando…' : 'Analizar esta semana'}}</button>
<div class="caja" [class.bien]="!nuevas()" [class.aviso]="nuevas()" *ngIf="info()">{{info()}}</div>
<table *ngIf="alertas().length"><tr><th>Enfermedad</th><th>Semana</th><th>Casos</th><th>Lo normal (umbral)</th><th>Estado</th><th></th></tr>
<tr *ngFor="let a of alertas()"><td><b>{{a.enfermedad}}</b> <small style="color:#64748b">{{a.codigo_cie}}</small></td><td>{{a.semana | date:'dd/MM/yyyy'}}</td>
<td><b>{{a.casos}}</b></td><td>hasta {{a.umbral | number:'1.0-1'}}</td><td><app-s5-chip [v]="a.estado"/></td>
<td><button *ngIf="a.estado==='ACTIVA'" class="sec" (click)="atender(a)">Marcar como atendida</button></td></tr></table>
<div class="vacio" *ngIf="cargado() && !alertas().length">✅ No hay alertas: ninguna enfermedad aumentó más de lo normal.</div></div>` })
export class VigilanciaEpidemiologica implements OnInit {
  private api = inject(Sprint5Service); alertas = signal<Alerta[]>([]); info = signal(''); cargado = signal(false); analizando = signal(false); nuevas = signal(0);
  ngOnInit() { this.api.alertas().subscribe((r) => { this.alertas.set(r); this.cargado.set(true); }); }
  detectar() { this.analizando.set(true); this.api.detectarBrotes().subscribe((r) => { this.analizando.set(false); this.nuevas.set(r.alertas_nuevas.length);
    this.info.set(r.alertas_nuevas.length ? `⚠️ ${r.alertas_nuevas.length} alerta(s) nueva(s) de posible brote.` : 'Análisis terminado: no se detectaron aumentos anormales esta semana.'); this.ngOnInit(); }); }
  atender(a: Alerta) { if (!confirm(`¿Marcar como atendida la alerta de ${a.enfermedad}?`)) return; this.api.atenderAlerta(a.id).subscribe(() => this.ngOnInit()); }
}

/** CU48 – Intercambio HL7 FHIR R4. */
@Component({ selector: 'app-cu48-fhir', standalone: true, imports: [CommonModule, FormsModule, SelectorPaciente], styles: [ESTILO], template: `
<div class="s5"><h2>Intercambio de historias clínicas (HL7 FHIR)</h2>
<p class="intro">FHIR es el formato internacional para pasar historias clínicas entre hospitales. <b>Exportar</b> descarga la historia de un paciente en ese formato para enviarla a otro hospital; <b>Importar</b> carga una historia recibida de otro hospital. Requiere que el paciente haya firmado el consentimiento de uso de datos.</p>
<h3>1. Exportar historia de un paciente</h3>
<app-s5-paciente (cambio)="paciente = $event; bundle.set('')"></app-s5-paciente>
<div><button (click)="exportar()" [disabled]="!paciente">Descargar historia (FHIR)</button></div>
<h3>2. Importar historia de otro hospital</h3>
<input placeholder="Nombre del hospital de origen" [(ngModel)]="institucion" style="width:300px">
<label class="sec" style="display:inline-block;padding:8px 14px;border:1px solid #1d4ed8;border-radius:8px;color:#1d4ed8;cursor:pointer">📂 Elegir archivo .json<input type="file" accept=".json" (change)="archivo($event)" style="display:none"></label>
<div class="caja mal" *ngIf="error()">{{error()}}</div><div class="caja bien" *ngIf="info()">{{info()}}</div>
<details *ngIf="bundle()"><summary style="cursor:pointer;color:#1d4ed8">Ver contenido técnico del archivo</summary>
<pre style="max-height:260px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px;font-size:12px">{{bundle()}}</pre></details></div>` })
export class IntercambioFhir {
  private api = inject(Sprint5Service); paciente: PacienteBusqueda | null = null; institucion = ''; bundle = signal(''); error = signal(''); info = signal('');
  private nombres: Record<string, string> = { Patient: 'datos del paciente', Encounter: 'consultas', Condition: 'diagnósticos', Observation: 'mediciones', MedicationRequest: 'recetas', AllergyIntolerance: 'alergias', Consent: 'consentimientos' };
  private resumen(c: Record<string, number>) { return Object.entries(c).map(([k, v]) => `${v} ${this.nombres[k] ?? k}`).join(', '); }
  exportar() { if (!this.paciente) return; this.error.set(''); this.info.set(''); const p = this.paciente;
    this.api.exportarFhir(p.id_paciente).subscribe({
    next: (b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: 'application/fhir+json' }));
      a.download = `historia-${p.nombre.replace(/\s+/g, '_')}-fhir.json`; a.click();
      const c: Record<string, number> = {}; for (const e of (b as { entry: { resource: { resourceType: string } }[] }).entry) c[e.resource.resourceType] = (c[e.resource.resourceType] ?? 0) + 1;
      this.bundle.set(JSON.stringify(b, null, 2)); this.info.set(`Historia de ${p.nombre} descargada: ${this.resumen(c)}.`); },
    error: (e) => this.error.set(mensajeError(e)) }); }
  async archivo(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0]; if (!f) return; this.error.set(''); this.info.set('');
    let bundle: object; try { bundle = JSON.parse(await f.text()); } catch { this.error.set('El archivo no es una historia FHIR válida (debe ser un .json).'); return; }
    this.api.importarFhir(this.institucion || f.name, bundle).subscribe({
      next: (r) => this.info.set(`Historia importada correctamente: ${this.resumen(r.recursos)}.`),
      error: (e) => this.error.set(mensajeError(e)) });
  }
}
