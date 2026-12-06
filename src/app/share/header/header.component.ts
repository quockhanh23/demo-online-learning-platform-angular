import {Component, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from "rxjs";
import {NotificationService} from "../../service/notification.service";
import {Notification} from "../../model/notification";

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, OnDestroy {

  idUser?: any
  username?: any
  token?: any
  count: any
  role?: any
  isAdmin = false;
  isTeacher = false;
  // Menu thu gọn trên màn hình nhỏ
  menuOpen = false;
  isStudent = false;
  // 10 thông báo mới nhất hiện trong menu chuông
  latestNotifications: Notification[] = []
  // Số chưa đọc và id của chúng tính trên toàn bộ thông báo (trước đây chỉ tính trong 10 cái đầu)
  countNotification = 0;
  unreadIds: string[] = [];
  intervalId: any;
  private changedSub?: Subscription

  constructor(private notificationService: NotificationService) {
    this.idUser = localStorage.getItem("idUser")
    this.username = localStorage.getItem("username")
    this.token = localStorage.getItem("token")
    this.role = localStorage.getItem("roles")
    this.getAllNotificationPage(0, 10)
  }

  ngOnInit(): void {
    this.checkAdmin();
    this.startInterval()
    this.changedSub = this.notificationService.changed.subscribe(() => this.getAllNotificationPage(0, 10))
  }

  get badgeText(): string {
    return this.countNotification > 9 ? '9+' : String(this.countNotification)
  }

  // Mỗi trang tự đặt <app-header> nên header bị tạo lại khi chuyển trang: phải dừng interval cũ
  ngOnDestroy(): void {
    this.stopInterval()
    this.changedSub?.unsubscribe()
  }

  startInterval() {
    this.intervalId = setInterval(() => {
      this.getAllNotificationPage(0, 10)
    }, 60000);
  }

  stopInterval() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  checkAdmin() {
    if (this.role != null) {
      let index = this.role?.indexOf("ADMIN")
      if (index > 0) this.isAdmin = true;
      this.isTeacher = this.role.indexOf("TEACHER") > 0;
      this.isStudent = this.role.indexOf("STUDENT") > 0;
    }
  }

  logout() {
    localStorage.clear()
    this.stopInterval()
  }

  getAllNotificationPage(page: any, size: any) {
    if (this.idUser == null) return
    this.notificationService.getAllNotifications(this.idUser).subscribe(list => {
      this.latestNotifications = list.slice(0, size)
      this.unreadIds = list.filter(n => n?.status == 'ACTIVE' && n?.id).map(n => n.id as string)
      this.countNotification = this.unreadIds.length
    })
  }

  updateNotification(idNotification: any) {
    this.notificationService.updateNotification(idNotification).subscribe(() => {
      this.notificationService.changed.next()
    })
  }

  // Đánh dấu đã đọc mọi thông báo chưa đọc (không chỉ 10 cái đang hiện trong menu)
  updateAllStatus() {
    if (this.unreadIds.length > 0) {
      this.notificationService.updateAllStatus(this.unreadIds).subscribe(() => {
        this.notificationService.changed.next()
      })
    }
  }
}
