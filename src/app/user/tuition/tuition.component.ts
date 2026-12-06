import {Component, OnInit} from '@angular/core';
import {Tuition} from "../../model/tuition";
import {TuitionService} from "../../service/tuition.service";

@Component({
  selector: 'app-tuition',
  templateUrl: './tuition.component.html',
  styleUrls: ['./tuition.component.css']
})
export class TuitionComponent implements OnInit {

  title = "Hóa đơn học phí"
  tuitions?: Tuition[]
  idUserLogin?: any

  constructor(private tuitionService: TuitionService) {
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.tuitionService.getAllTuitionByIdUser(this.idUserLogin).subscribe(rs => {
      this.tuitions = rs
    })
  }

}
