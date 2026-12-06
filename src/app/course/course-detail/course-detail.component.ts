import {Component, ElementRef, HostListener, OnInit, ViewChild} from '@angular/core';
import {CourseService} from "../../service/course.service";
import {Course} from "../../model/course";
import {ActivatedRoute} from "@angular/router";
import {LessonService} from "../../service/lesson.service";
import {Lesson} from "../../model/lesson";
import {UserService} from "../../service/user.service";
import {UserDTO} from "../../model/user-dto";
import {ReviewService} from "../../service/review.service";
import {Review} from "../../model/review";
import {AdminService} from "../../service/admin.service";
import {PageUser} from "../../model/page-user";
import {checkRole, starIcons} from "../../app.component";
import {SummaryService} from "../../service/summary.service";
import {CompleteCourse} from "../../model/complete-course";

declare var bootstrap: any;

@Component({
  selector: 'app-course-detail',
  templateUrl: './course-detail.component.html',
  styleUrls: ['./course-detail.component.css']
})
export class CourseDetailComponent implements OnInit {

  course?: Course
  review?: Review
  userDTO?: UserDTO
  idCourse?: any
  value?: any
  sizeLessons = 0
  lessons: Lesson[] = []
  roles?: any
  rolesCheck?: any
  idUserLogin?: any
  isTeacher = false;
  isStudent = false;
  selected: any = -1
  hoverStar = 0
  messageError?: string
  stars = starIcons

  // Icon của ô chọn sao: khi rê chuột thì theo vị trí chuột, còn lại theo điểm trung bình hiện tại
  pickerIcon(s: number): string {
    if (this.hoverStar > 0) return s <= this.hoverStar ? 'star' : 'star_border';
    return starIcons(this.course?.rate)[s - 1];
  }
  pageUser?: PageUser
  userDTOs?: UserDTO[]
  completeCourses?: CompleteCourse[]
  completeCourse?: CompleteCourse

  constructor(private courseService: CourseService,
              private lessonService: LessonService,
              private reviewService: ReviewService,
              private userService: UserService,
              private summaryService: SummaryService,
              private adminService: AdminService,
              private activatedRoute: ActivatedRoute,) {
    this.idUserLogin = localStorage.getItem("idUser")
    this.roles = localStorage.getItem("roles")
    let beforeUrl = window.location.pathname;
    localStorage.setItem("beforeUrl", beforeUrl)
    this.checkTeacher();
    this.rolesCheck = checkRole(this.roles)
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idCourse = rs.get('id')
      this.checkCompleteCourse();
    })
    this.getDetailCourse(this.idCourse)
    // Các thông tin theo người dùng chỉ lấy khi đã đăng nhập (trước đây gửi idUser=null làm backend lỗi 500)
    if (this.idUserLogin == null) return
    this.courseService.checkRegister(this.idCourse, this.idUserLogin).subscribe(rs => {
      this.value = rs.value
    })
    this.reviewService.getDetailReview(this.idCourse, this.idUserLogin).subscribe(rs => {
      this.review = rs
    })
  }

  checkCompleteCourse() {
    if (this.idUserLogin == null) return
    this.summaryService.checkCompleteCourse(this.idUserLogin).subscribe(rs => {
      this.completeCourses = rs
      if (this.completeCourses != null) {
        for (let i = 0; i < this.completeCourses.length; i++) {
          if (this.idCourse == this.completeCourses[i].idCourse) {
            this.completeCourse = this.completeCourses[i]
            break
          }
        }
      }
    })
  }

  scrollTo() {
    const el = document.getElementById('sectionCourse');
    el?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  // Chỉ học sinh đã đăng nhập mới được chấm sao khóa học đang mở
  get canRate(): boolean {
    return this.idUserLogin != null && this.isStudent && this.course?.status == 'ACTIVE'
  }

  getStarValue(value: any) {
    if (!this.canRate) return
    this.selected = value;
    this.getDetailReview(value);
  }

  getDetailReview(value: any) {
    this.reviewService.getDetailReview(this.idCourse, this.idUserLogin).subscribe(rs => {
      this.review = rs
      if (this.review == null) {
        this.createReview(value)
      }
    })
  }

  createReview(selected: number) {
    if (selected != -1) {
      let review = {
        starLevel: this.selected,
        idCourse: this.idCourse,
        idUserAction: this.idUserLogin
      }
      this.messageError = undefined
      this.reviewService.createReview(review).subscribe(rs => {
        this.review = rs
        this.getDetailCourse(this.idCourse)
      }, error => {
        this.messageError = error?.error?.message || "Không gửi được đánh giá"
      })
    }
  }

  getAllUserByDepartment(idDepartment: any) {
    // API bắt buộc idUserLogin: khách chưa đăng nhập thì không gọi
    if (idDepartment == null || this.idUserLogin == null) return
    this.adminService.getAllUserByDepartment(0, 6, idDepartment, this.idUserLogin).subscribe(rs => {
      this.pageUser = rs;
      this.userDTOs = this.pageUser?.content;
    })
  }

  getDetailCourse(idCourse: any) {
    this.courseService.getDetailCourse(idCourse).subscribe(rs => {
      this.course = rs
      this.getAllUserByDepartment(this.course?.idDepartment)
      this.getAllLessonByCourse(0, 10, this.course?.id)
      this.userService.getDetailUser(this.course?.idUser).subscribe(rs => {
        this.userDTO = rs
      })
    })
  }

  checkTeacher() {
    if (this.roles != null) {
      let role: string = JSON.stringify(this.roles);
      let indexTeacher = role.indexOf("TEACHER");
      this.isTeacher = indexTeacher > 0;
      let indexStudent = role.indexOf("STUDENT");
      this.isStudent = indexStudent > 0;
    }
  }

  courseRegister() {
    if (this.idUserLogin == null) return
    this.messageError = undefined
    this.courseService.registerCourse(this.idCourse, this.idUserLogin).subscribe(() => {

      const modalEl = document.getElementById('exampleModal');
      const modal = new bootstrap.Modal(modalEl);
      modal.show();

      setTimeout(() => {
        modal.hide();
      }, 1000);

      this.courseService.checkRegister(this.idCourse, this.idUserLogin).subscribe(rs => {
        this.value = rs.value
      })
    }, error => {
      this.messageError = error?.error?.message || "Đăng kí khóa học thất bại"
    })
  }

  getAllLessonByCourse(page: any, size: any, idCourse: any) {
    const searchLesson = (document.getElementById("searchLesson") as HTMLSelectElement).value;

    this.lessons = [];
    this.sizeLessons = 0;

    this.lessonService.getAllLessonByCourseList(idCourse, searchLesson).subscribe(rs => {
      this.lessons = rs ?? [];
      this.sizeLessons = this.lessons.length;
      // Chờ Angular vẽ xong các thẻ rồi mới đo lại số trang của slider
      setTimeout(() => {
        // Danh sách mới (vd: sau khi tìm kiếm) thì về đầu ngay, không cuộn mượt
        this.slider?.nativeElement.scrollTo({left: 0, behavior: 'instant' as ScrollBehavior});
        this.updateSlider();
      });
    });
  }

  // ---------- Slider bài học ----------
  // Trượt theo từng "trang" (bằng bề rộng khung nhìn); số thẻ mỗi trang do CSS quyết định theo kích thước màn hình

  @ViewChild('slider') slider?: ElementRef<HTMLElement>;
  slidePage = 0
  slidePages: number[] = []

  // Bước trượt của 1 trang = số thẻ nhìn thấy trọn vẹn × (bề rộng thẻ + khoảng cách)
  private sliderMetrics() {
    const el = this.slider?.nativeElement
    const slides = el?.querySelectorAll<HTMLElement>('.slide')
    if (!el || !slides?.length || !el.clientWidth) return null
    const step = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : slides[0].offsetWidth
    // Thẻ cuối trong khung không có khoảng cách phía sau nên cộng thêm 1 khoảng cách trước khi chia
    const gap = step - slides[0].offsetWidth
    const perView = Math.max(1, Math.floor((el.clientWidth + gap + 1) / step))
    return {el, stride: perView * step, pages: Math.ceil(slides.length / perView)}
  }

  @HostListener('window:resize')
  updateSlider() {
    const m = this.sliderMetrics()
    if (!m) {
      this.slidePages = []
      this.slidePage = 0
      return
    }
    if (m.pages != this.slidePages.length) this.slidePages = Array.from({length: m.pages}, (_, i) => i)
    // Cuối dải thì luôn là trang cuối (trang cuối có thể ít thẻ hơn)
    const atEnd = m.el.scrollLeft + m.el.clientWidth >= m.el.scrollWidth - 2
    this.slidePage = atEnd ? m.pages - 1 : Math.min(Math.round(m.el.scrollLeft / m.stride), m.pages - 1)
  }

  goToSlide(index: number) {
    const m = this.sliderMetrics()
    if (!m) return
    const target = Math.min(Math.max(index, 0), m.pages - 1)
    m.el.scrollTo({left: target * m.stride, behavior: 'smooth'})
    this.slidePage = target
  }

  prevSlide() {
    this.goToSlide(this.slidePage - 1)
  }

  nextSlide() {
    this.goToSlide(this.slidePage + 1)
  }
}
