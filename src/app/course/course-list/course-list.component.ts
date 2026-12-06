import {Component, OnInit} from '@angular/core';
import {CourseService} from "../../service/course.service";
import {PageCourse} from "../../model/pageCourse";
import {Course} from "../../model/course";
import {LessonService} from "../../service/lesson.service";
import {Lesson} from "../../model/lesson";
import {checkRole, starIcons} from "../../app.component";
import {AdminService} from "../../service/admin.service";
import {PageUser} from "../../model/page-user";
import {UserDTO} from "../../model/user-dto";
import {CompleteCourse} from "../../model/complete-course";
import {SummaryService} from "../../service/summary.service";

@Component({
  selector: 'app-course-list',
  templateUrl: './course-list.component.html',
  styleUrls: ['./course-list.component.css']
})
export class CourseListComponent implements OnInit {

  pageCourse?: PageCourse
  course?: Course
  sizeLessons = 0
  previewLessons: Lesson[] = []
  currentPage?: number = 0;
  currentPageAddOne?: number = 1;
  previousPageNumber?: number = 1;
  currentNumber?: number = 2;
  nextPageNumber?: number = 3;
  size?: number = 0;
  roles?: any
  idUserLogin?: any
  role?: any
  pageUser?: PageUser
  userDTOs?: UserDTO[]
  completeCourses?: CompleteCourse[]
  completeCourse?: CompleteCourse

  constructor(private courseService: CourseService,
              private adminService: AdminService,
              private summaryService: SummaryService,
              private lessonService: LessonService) {
    this.roles = localStorage.getItem("roles")
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.getAllCourse(0, 8);
    this.role = checkRole(this.roles)
    this.getAllUserByRole()
  }

  checkCompleteCourse(course: any) {
    // Khách chưa đăng nhập thì không có tiến độ học
    if (this.idUserLogin == null) return
    this.summaryService.checkCompleteCourse(this.idUserLogin).subscribe(rs => {
      this.completeCourses = rs
      if (this.completeCourses != null) {
        for (let i = 0; i < this.completeCourses.length; i++) {
          if (course?.id == this.completeCourses[i].idCourse) {
            this.completeCourse = this.completeCourses[i]
            break
          }
        }
      }
    })
  }

  scrollToTop() {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  getAllUserByRole() {
    // API bắt buộc idUserLogin: khách chưa đăng nhập thì không gọi (tránh gửi idUserLogin=null gây lỗi 500)
    if (this.idUserLogin == null) return
    this.adminService.getAllUserByRole(this.currentPage, 6, "TEACHER", this.idUserLogin).subscribe(rs => {
      this.pageUser = rs;
      this.userDTOs = this.pageUser?.content;
      this.size = this.pageUser?.content?.length
    })
  }

  getAllCourse(page: any, size: any) {
    let search = (document.getElementById("search") as HTMLSelectElement).value
    if (search == null) search = ""
    this.courseService.getAllCourse(page, size, search).subscribe(rs => {
      this.pageCourse = rs;
      this.size = this.pageCourse.content?.length
    })
  }

  getDetailCourse(idCourse: any) {
    this.courseService.getDetailCourse(idCourse).subscribe(rs => {
      this.course = rs
      this.getAllLessonByCourse(0, 8, this.course?.id, "")
      this.completeCourse = undefined
      this.checkCompleteCourse(this.course)
    })
  }

  stars = starIcons

  // Trang chủ chỉ xem trước vài bài học, danh sách đầy đủ nằm ở trang chi tiết khóa học
  readonly PREVIEW_LESSONS = 6

  getAllLessonByCourse(page: any, size: any, idCourse: any, searchText: string) {
    this.previewLessons = []
    this.sizeLessons = 0
    this.lessonService.getAllLessonByCourseList(idCourse, searchText).subscribe(rs => {
      this.sizeLessons = rs?.length ?? 0;
      this.previewLessons = (rs ?? []).slice(0, this.PREVIEW_LESSONS);
    });
  }

  // Tìm kiếm luôn bắt đầu lại từ trang đầu
  search() {
    this.currentPage = 0
    this.currentPageAddOne = 1
    this.getAllCourse(0, 8)
  }

  previousPage() {
    if (this.currentPage != null && this.currentPage > 0) {
      this.currentPage--;
      this.currentPageAddOne = this.currentPage + 1
      this.getAllCourse(this.currentPage, 8);
      this.scrollToTop()
    }
  }

  nextPage() {
    const totalPages = this.pageCourse?.page?.totalPages ?? 0
    if (this.currentPage != null && this.currentPage + 1 < totalPages) {
      this.currentPage++;
      this.currentPageAddOne = this.currentPage + 1
      this.getAllCourse(this.currentPage, 8);
      this.scrollToTop()
    }
  }
}
