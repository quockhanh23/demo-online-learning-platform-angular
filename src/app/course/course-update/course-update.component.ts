import {Component, OnInit} from '@angular/core';
import {Course} from "../../model/course";
import {Lesson} from "../../model/lesson";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {CourseService} from "../../service/course.service";
import {ActivatedRoute} from "@angular/router";
import {apiErrorMessage, dateRangeValidator, DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH, whitespaceValidator} from "../../app.component";

@Component({
  selector: 'app-course-update',
  templateUrl: './course-update.component.html',
  styleUrls: ['./course-update.component.css']
})
export class CourseUpdateComponent implements OnInit {

  messageError?: string
  message?: string

  course?: Course
  idCourse?: any
  value?: any
  items?: Lesson[]
  roles?: any
  idUserLogin?: any

  readonly nameMax = NAME_MAX_LENGTH
  readonly descriptionMax = DESCRIPTION_MAX_LENGTH

  courseForm: FormGroup = this.formBuilder.group({
    courseName: new FormControl('', [Validators.required, whitespaceValidator(), Validators.maxLength(NAME_MAX_LENGTH)]),
    courseDescription: new FormControl('', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]),
    startDate: new FormControl('', [Validators.required]),
    endDate: new FormControl('', [Validators.required]),
  }, {validators: dateRangeValidator()});

  constructor(private courseService: CourseService,
              private formBuilder: FormBuilder,
              private activatedRoute: ActivatedRoute) {
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idCourse = rs.get('id')
    })
    this.getDetailCourse(this.idCourse);
  }

  getDetailCourse(idCourse: any) {
    this.courseService.getDetailCourse(idCourse).subscribe(rs => {
      this.course = rs
      // Điền sẵn dữ liệu hiện tại để người dùng chỉ sửa phần cần đổi
      this.courseForm.patchValue({
        courseName: rs?.courseName,
        courseDescription: rs?.courseDescription,
        startDate: rs?.startDate?.substring(0, 10),
        endDate: rs?.endDate?.substring(0, 10),
      })
    })
  }

  updateCourse() {
    let course: Course = {
      id: this.course?.id,
      courseName: this.courseForm.value.courseName,
      courseDescription: this.courseForm.value.courseDescription,
      startDate: this.courseForm.value.startDate,
      endDate: this.courseForm.value.endDate,
    };
    this.messageError = undefined
    this.message = undefined
    this.courseService.updateCourse(course, this.idUserLogin).subscribe(rs => {
      this.course = rs
      this.message = "Cập nhật khóa học thành công!"
    }, error => {
      this.messageError = apiErrorMessage(error, "Cập nhật khóa học thất bại")
    })
  }
}
