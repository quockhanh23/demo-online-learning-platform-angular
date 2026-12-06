import {Component, OnInit} from '@angular/core';
import {LessonService} from "../../service/lesson.service";
import {ActivatedRoute, Router} from "@angular/router";
import {FormBuilder, FormControl, FormGroup} from "@angular/forms";
import {UploadService} from "../../service/upload-service.service";
import {DomSanitizer, SafeResourceUrl} from "@angular/platform-browser";
import {Lesson} from "../../model/lesson";

@Component({
  selector: 'app-lesson-create',
  templateUrl: './lesson-create.component.html',
  styleUrls: ['./lesson-create.component.css']
})
export class LessonCreateComponent implements OnInit {

  idCourse: any
  sourceUrl = ''
  video: SafeResourceUrl = ''
  checkUploadDone = true;
  checkHaveVideo = false;
  lesson?: Lesson
  idUserLogin?: any
  messageError?: string

  lessonForm: FormGroup = this.formBuilder.group({
    lessonName: new FormControl(''),
  });

  constructor(private lessonService: LessonService,
              private uploadService: UploadService,
              private activatedRoute: ActivatedRoute,
              private sanitizer: DomSanitizer,
              private formBuilder: FormBuilder,
              private router: Router) {
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idCourse = rs.get('id')
    })
  }

  createLesson() {
    let lesson = {
      lessonName: this.lessonForm.value.lessonName,
      idCourse: this.idCourse,
      sourceUrl: this.sourceUrl
    }
    this.messageError = undefined
    // Người tạo là tài khoản đang đăng nhập (trước đây gán cứng id 1)
    this.lessonService.createLesson(lesson, this.idUserLogin).subscribe(rs => {
      this.lesson = rs
      this.checkHaveVideo = false;
      this.router.navigate(['/detailLesson', this.lesson?.id]).then()
    }, error => {
      this.messageError = error?.error?.message || "Không tạo được bài học"
    })
  }

  onFileSelected(event: any) {
    this.messageError = undefined
    this.sourceUrl = ""
    this.checkHaveVideo = false;
    const file = event.target.files[0];
    if (file) {
      this.checkUploadDone = false;
      this.uploadService.getSignature().subscribe(signatureData => {
        this.uploadService.uploadVideo(file, signatureData).subscribe(
          res => {
            this.sourceUrl = res.secure_url
            this.checkHaveVideo = true;
            this.checkUploadDone = true;
            if (this.sourceUrl != null) {
              this.video = this.sanitizer.bypassSecurityTrustResourceUrl(this.sourceUrl);
            }
          },
          err => {
            // Tắt spinner và báo lỗi thay vì quay mãi
            this.checkUploadDone = true;
            this.messageError = err?.error?.error?.message || "Tải video lên thất bại, vui lòng thử lại";
          }
        );
      }, err => {
        this.checkUploadDone = true;
        this.messageError = err?.error?.message || "Không lấy được chữ ký tải lên, vui lòng thử lại";
      });
    }
  }
}
