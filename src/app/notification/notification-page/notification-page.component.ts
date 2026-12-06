import {Component, OnInit} from '@angular/core';
import {PageNotification} from "../../model/pageNotification";
import {NotificationService} from "../../service/notification.service";
import {Notification} from "../../model/notification";

@Component({
  selector: 'app-notification-page',
  templateUrl: './notification-page.component.html',
  styleUrls: ['./notification-page.component.css']
})
export class NotificationPageComponent implements OnInit {

  currentPage?: number = 0;
  currentPageAddOne?: number = 1;
  previousPageNumber?: number = 1;
  currentNumber?: number = 2;
  nextPageNumber?: number = 3;
  pageNotification?: PageNotification
  notifications?: Notification[]
  idUserLogin?: any

  constructor(private notificationService: NotificationService) {
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.getAllNotificationPage(0, 10)
  }

  getAllNotificationPage(page: any, size: any) {
    this.notificationService.getAllNotificationPage(this.idUserLogin, page, size).subscribe(rs => {
      this.pageNotification = rs;
      if (this.pageNotification != null) {
        this.notifications = this.pageNotification?.content
        if (this.notifications != null) {
          for (let i = 0; i < this.notifications?.length; i++) {
            let content = this.notifications[i]?.content;
            if (content != null) {
              const lastSpaceIndex = content.lastIndexOf(' ');
              let lastValue = '<b>' + content.substring(lastSpaceIndex, content.length) + '</b>'
              content = content.substring(0, lastSpaceIndex)
              // @ts-ignore
              this.notifications[i]?.content = content + lastValue
            }
          }
        }
      }
    })
  }

  updateNotification(idNotification: any) {
    if (idNotification == null) return
    this.notificationService.updateNotification(idNotification).subscribe(() => {
      this.getAllNotificationPage(this.currentPage, 10);
      this.notificationService.changed.next()
    })
  }

  // Đánh dấu đã đọc mọi thông báo chưa đọc của người dùng (trước đây chỉ trang đang xem)
  updateAllStatus() {
    this.notificationService.getUnreadIds(this.idUserLogin).subscribe(ids => {
      if (!ids.length) return
      this.notificationService.updateAllStatus(ids).subscribe(() => {
        this.getAllNotificationPage(this.currentPage, 10)
        this.notificationService.changed.next()
      })
    })
  }

  previousPage() {
    if (this.currentPage != null && this.currentPage > 0) {
      this.currentPage--;
      this.currentPageAddOne = this.currentPage + 1
      this.getAllNotificationPage(this.currentPage, 10);
      if (this.currentPage == 0 || this.currentPage == 1) {
        this.currentNumber = 2
        this.previousPageNumber = 1
        this.nextPageNumber = 3
      } else {
        this.currentNumber = this.currentPage + 1
        this.previousPageNumber = this.currentPage
        this.nextPageNumber = this.currentPage + 2
      }
    }
  }

  nextPage() {
    const totalPages = this.pageNotification?.page?.totalPages ?? 0
    if (this.currentPage != null && this.currentPage + 1 < totalPages) {
      this.currentPage++;
      this.currentPageAddOne = this.currentPage + 1
      this.getAllNotificationPage(this.currentPage, 10);
    }
  }
}
