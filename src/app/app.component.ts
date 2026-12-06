import {Component} from '@angular/core';
import {AbstractControl, ValidationErrors, ValidatorFn} from "@angular/forms";

// Giới hạn độ dài khớp với kiểm tra ở backend (CourseServiceImpl / LessonServiceImpl)
export const NAME_MAX_LENGTH = 200;
export const DESCRIPTION_MAX_LENGTH = 500;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Học trực tuyến';

  constructor() {
  }
}

export function whitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    // Giá trị có thể là null (vd: sau form.reset()) -> coi như rỗng thay vì lỗi khi gọi trim()
    const isWhitespace = String(control.value ?? '').trim().length === 0;
    return isWhitespace ? {'whitespace': true} : null;
  };
}

// Nội dung lỗi để hiện cho người dùng. Mất kết nối / lỗi không phải JSON thì error.error.message không có,
// trước đây khi đó màn hình không báo gì (vd: bấm Đăng nhập lúc backend tắt)
export function apiErrorMessage(error: any, fallback = "Có lỗi xảy ra, vui lòng thử lại"): string {
  if (error?.status === 0) return "Không kết nối được máy chủ, vui lòng thử lại";
  return error?.error?.message || fallback;
}

// Ngày kết thúc không được trước ngày bắt đầu (dùng cho form có startDate / endDate)
export function dateRangeValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;
    return start && end && end < start ? {'dateRange': true} : null;
  };
}

// @ts-ignore
export function checkRole(roles: any): string {
  if (roles != null) {
    let role: string = JSON.stringify(roles);
    let indexTeacher = role.indexOf("TEACHER");
    let indexStudent = role.indexOf("STUDENT");
    let indexAdmin = role.indexOf("ADMIN");
    if (indexTeacher > 0) {
      return "TEACHER"
    }
    if (indexStudent > 0) {
      return "STUDENT"
    }
    if (indexAdmin > 0) {
      return "ADMIN"
    }
    return ""
  }
}

// Tên icon Material cho 5 ngôi sao theo điểm đánh giá (dùng chung cho các trang hiển thị rating)
export function starIcons(rate: any): string[] {
  const value = Number(rate) || 0;
  return [1, 2, 3, 4, 5].map(s => value >= s ? 'star' : (value >= s - 0.5 ? 'star_half' : 'star_border'));
}
