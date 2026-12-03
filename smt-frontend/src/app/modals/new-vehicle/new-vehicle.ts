import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Supabase } from '../../services/supabase';
import { firstValueFrom, Subject } from 'rxjs';
import { messageAlert, TYPES, VEHICLE_TYPES, VEHICLES } from '../../constants';
import { Main } from '../../services/main';

@Component({
  selector: 'app-new-vehicle',
  imports: [
    CommonModule,
    FormsModule,
  ],
  templateUrl: './new-vehicle.html',
  styleUrl: './new-vehicle.css',
})
export class NewVehicle implements OnInit {
  
  constructor(
    public modalRef: BsModalRef,
    private Supabase: Supabase,
    private Main: Main,
    private ChangeDetector: ChangeDetectorRef
  ) { }

  vehicle!: any;
  new_vehicle: any = {};
  inserting: boolean = false;
  public onClose: Subject<any> = new Subject<any>();

  vehicle_types: any[] = VEHICLE_TYPES;

  fuel_types: any[] = ['DIESEL','ELECTRICO','GASOLINA'];
  
  capacities: any[] = [25, 30, 35];
  user_loged: any;
  errors: any[] = [];
  material_transporteds: any[] = [];

  async ngOnInit() {
    this.user_loged = this.Main.getSession();
    let result_material_transporteds: any = await firstValueFrom(this.Supabase.select(TYPES, {filters: {category: 'MATERIAL_TRANSPORTED'}}));
    this.material_transporteds = result_material_transporteds;
    if (this.vehicle) {
      this.new_vehicle = structuredClone(this.vehicle);
      this.new_vehicle.editing = true;
      this.ChangeDetector.detectChanges();
    } else {
      this.new_vehicle = {
        company_id: this.user_loged.currentCompany.id,
        material_type: 'ORO',
        is_active: true,
        is_available: true,
        has_maintenance_scheduled: false
      };
      this.ChangeDetector.detectChanges();
    }
  }

  async validateLicensePlate() {
    this.errors = this.errors.filter((e: any) => e.code !== "placa");
    let result_license_plate: any = await firstValueFrom(this.Supabase.select(VEHICLES, {filters: {license_plate: this.new_vehicle.license_plate}}));
    console.log(result_license_plate);
    if (result_license_plate.length) {
      if (this.new_vehicle.editing && result_license_plate.length === 1) {
        this.ChangeDetector.detectChanges();
        return true;
      } else {
        this.errors.push({code: 'placa', message: "Ya existe el número de licencia de la placa"});
        messageAlert("Validación", "Ya existe el número de licencia de la placa. Verificar!", "warning");
        this.ChangeDetector.detectChanges();
        return false;
      }
    }
    this.ChangeDetector.detectChanges();
    return true;
  }

  async save() {
    if (this.inserting) {
      return;
    }
    if (!this.new_vehicle.editing && !(await this.validateLicensePlate())) {
      return;
    } else {
      let result_license_plate: any = await firstValueFrom(this.Supabase.select(VEHICLES, {filters: {license_plate: this.new_vehicle.license_plate}}));
      if (result_license_plate.length > 1) {
        messageAlert("Validación", "Ya existe el número de licencia de la placa. Verificar!", "warning");
        this.ChangeDetector.detectChanges();
        return;
      }
    }
    this.inserting = true;

    if (this.new_vehicle.editing) {
      let new_vehicle = structuredClone(this.new_vehicle);
      delete new_vehicle.editing;
      delete new_vehicle.documents;
      let result_update: any = await firstValueFrom(
        this.Supabase.update(VEHICLES, this.new_vehicle.id, new_vehicle)
      );
      if (!result_update) {
        messageAlert("Error", "Hubo un problema al actualizar el vehículo", "error");
        this.inserting = false;
        return;
      }
      messageAlert("Éxito", "Se actualizó correctamente el vehículo", "success");
    } else {
      this.new_vehicle.company_id = this.user_loged.currentCompany.id;
      let result_vehicle: any = await firstValueFrom(
        this.Supabase.insert(VEHICLES, this.new_vehicle)
      );
      if (!result_vehicle) {
        messageAlert("Error", "Hubo un problema al insertar el vehículo", "error");
        this.inserting = false;
        return;
      }
      messageAlert("Éxito", "Se guardó correctamente el vehículo", "success");
    }

    this.onClose.next({
      registered: true
    });
    this.modalRef.hide();
  }
}
