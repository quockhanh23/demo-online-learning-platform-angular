import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {LessonService} from "../../service/lesson.service";
import {UploadService} from "../../service/upload-service.service";
import {ActivatedRoute} from "@angular/router";
import {DomSanitizer, SafeResourceUrl} from "@angular/platform-browser";
import {Lesson} from "../../model/lesson";
import {NAME_MAX_LENGTH, whitespaceValidator} from "../../app.component";

@Component({
  selector: 'app-lesson-update',
  templateUrl: './lesson-update.component.html',
  styleUrls: ['./lesson-update.component.css']
})
export class LessonUpdateComponent implements OnInit {

  idLesson: any
  video: SafeResourceUrl = ''
  checkHaveVideo = false;
  lesson?: Lesson
  idUserLogin?: any
  message?: string
  messageError?: string
  readonly nameMax = NAME_MAX_LENGTH

  lessonForm: FormGroup = this.formBuilder.group({
    lessonName: new FormControl('', [Validators.required, whitespaceValidator(), Validators.maxLength(NAME_MAX_LENGTH)]),
  });

  constructor(private lessonService: LessonService,
              private uploadService: UploadService,
              private activatedRoute: ActivatedRoute,
              private sanitizer: DomSanitizer,
              private formBuilder: FormBuilder) {
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idLesson = rs.get('id')
    })
    // Điền sẵn tên hiện tại để giáo viên chỉ sửa phần cần đổi
    this.lessonService.getDetailLesson(this.idLesson).subscribe(rs => {
      this.lesson = rs
      this.lessonForm.patchValue({lessonName: rs?.lessonName})
    }, error => {
      this.messageError = error?.error?.message || "Không tải được thông tin bài học"
    })
  }

  get lessonName() {
    return this.lessonForm.get('lessonName')
  }

  updateLesson() {
    if (this.lessonForm.invalid) {
      this.lessonForm.markAllAsTouched()
      return
    }
    let lesson = {
      lessonName: this.lessonForm.value.lessonName.trim(),
      id: this.idLesson
    }
    this.message = undefined
    this.messageError = undefined
    this.lessonService.updateLesson(lesson, this.idUserLogin).subscribe(rs => {
      this.lesson = rs
      this.checkHaveVideo = false;
      this.message = "Cập nhật bài học thành công!"
    }, error => {
      this.messageError = error?.error?.message || "Cập nhật bài học thất bại"
    })
  }
}
