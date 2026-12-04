import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Supabase } from '../../services/supabase';
import { Main } from '../../services/main';
import { firstValueFrom } from 'rxjs';
import { loadingAlert, messageAlert, QUOTE_MOVEMENTS, QUOTES, ROUTE_SEGMENTS, ROUTES, STATUS_COMPLETED, TRANSPORT_ASSIGNMENTS, TYPES, USERS, VEHICLES } from '../../constants';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NewQuote } from '../../modals/new-quote/new-quote';
import moment from 'moment';

@Component({
  selector: 'app-quote',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TabsModule
  ],
  templateUrl: './quote.html',
  styleUrl: './quote.css',
})
export class Quote implements OnInit {

  constructor(
    private Supabase: Supabase,
    private modalService: BsModalService,
    private Main: Main,
    private ChangeDetector: ChangeDetectorRef
  ) {

  }
  
  modalRef?: BsModalRef;
  user_loged: any;
  material_transporteds: any[] = [];
  quotes: any[] = [];
  quote_movements: any[] = [];
  quote_movements_filtereds: any[] = [];
  totals: any = {};
  filters: any = {};
  drivers: any[] = [];
  routes: any[] = [];
  vehicles: any[] = [];
  transport_assignments: any[] = [];
  current_date: any;
  resume: any = {};
  now: any;
  async ngOnInit() {
    loadingAlert("Cargando información de Cotización de la Empresa");
    this.current_date = moment().format('YYYY-MM-DD');
    this.now = moment();
    // this.filters.start_date = this.current_date;
    this.user_loged = await this.Main.getSession();
    let result_material_transporteds: any = await firstValueFrom(this.Supabase.select(TYPES, {filters: {category: "MATERIAL_TRANSPORTED"}}));
    this.material_transporteds = result_material_transporteds;

    let result_quotes: any = await firstValueFrom(this.Supabase.select(QUOTES, {filters: {company_id: this.user_loged.currentCompany.id}}));
    this.quotes = result_quotes;

    let result_quote_movements: any = await firstValueFrom(this.Supabase.select(QUOTE_MOVEMENTS, {filters: {company_id: this.user_loged.currentCompany.id}}));
    this.quote_movements = result_quote_movements;
    this.totals.total_quote_movements = this.quote_movements.length;
    this.totals.total_material_transporteds = this.material_transporteds.length;
    this.totals.total_contribution_collected = this.quote_movements.reduce((m: number, i: any) => {return m + i.total}, 0);
    this.totals.total_quotes = this.quotes.length;
    if (!this.quotes.length) {
      Swal.close();
      messageAlert("Aviso", "No tienes ninguna configuración de Cotización", "warning");
    }

    let filter: any = {
      company_id: this.user_loged.currentCompany.id
    };

    let filter_transport: any = {...filter};
    filter_transport.status = STATUS_COMPLETED;
    let result_transport_assignments: any = await firstValueFrom(
      this.Supabase.select(TRANSPORT_ASSIGNMENTS, { filters: filter_transport, order: {column: 'created_at', direction: 'desc'} })
    );
    this.transport_assignments = result_transport_assignments;

    let filter_driver: any = {...filter};
    
    filter_driver.role = 'conductor';
    let result_drivers: any = await firstValueFrom(
      this.Supabase.select(USERS, { filters: filter_driver })
    );

    this.drivers = result_drivers;

    let filter_route: any = {...filter};
    let result_routes: any = await firstValueFrom(
      this.Supabase.select(ROUTES, { filters: filter_route })
    );

    this.routes = result_routes;

    let filter_vehicle: any = {...filter};
    let result_vehicles: any = await firstValueFrom(
      this.Supabase.select(VEHICLES, { filters: filter_vehicle })
    );

    this.vehicles = result_vehicles;

    this.quote_movements.map((q: any) => {
      q.transport_assignment = this.transport_assignments.find((t: any) => t.id === q.transport_assignment_id);
      if (q.transport_assignment) {
        q.route = this.routes.find((r: any) => r.id === q.transport_assignment.route_id);
        q.vehicle = this.vehicles.find((v: any) => v.id === q.transport_assignment.vehicle_id);
        q.driver = this.drivers.find((d: any) => d.id === q.transport_assignment.driver_id);
      }
    })

    this.changeFilters(true);
  }

  changeFilters(its_initial: boolean = false) {
    if (!its_initial) {
      loadingAlert("Filtrando Cotizaciones");
    }
    this.quote_movements_filtereds = structuredClone(this.quote_movements);
    if (this.filters.route) {
      this.quote_movements_filtereds = this.quote_movements_filtereds.filter((q: any) => q.route.id === this.filters.route.id);
    }
    
    if (this.filters.vehicle) {
      this.quote_movements_filtereds = this.quote_movements_filtereds.filter((q: any) => q.vehicle.id === this.filters.vehicle.id);
    }

    if (this.filters.driver) {
      this.quote_movements_filtereds = this.quote_movements_filtereds.filter((q: any) => q.driver.id === this.filters.driver.id);
    }

    if (this.filters.material_type) {
      this.quote_movements_filtereds = this.quote_movements_filtereds.filter((q: any) => q.material_type === this.filters.material_type.code);
    }

    if (this.filters.start_date && !this.filters.end_date) {
      this.quote_movements_filtereds = this.quote_movements_filtereds.filter((q: any) => moment(q.created_at).isSame(moment(this.filters.start_date), 'day'));
    } else if (this.filters.start_date && this.filters.end_date) {
      this.quote_movements_filtereds = this.quote_movements_filtereds.filter((q: any) => moment(q.created_at).isBetween(moment(this.filters.start_date), moment(this.filters.end_date)));
    }

    console.log(this.quote_movements_filtereds);
    this.resume.total = this.quote_movements_filtereds.reduce((m: number, i: any) => { return m + i.total}, 0);
    Swal.close();
    this.ChangeDetector.detectChanges();
  }

  toggleQuote() {
    this.modalRef = this.modalService.show(NewQuote, { 
      class: 'modal-lg'
    });

    this.modalRef.onHidden?.subscribe(() => {
      console.log('El modal se cerró correctamente');

      // Ejecuta aquí lo que necesites
      this.ngOnInit();
    });
  }

  resetDate(field: string) {
    this.filters[field] = undefined;
    this.changeFilters();
  }
}
