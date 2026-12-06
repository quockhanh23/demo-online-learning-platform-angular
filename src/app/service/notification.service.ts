import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable, of, Subject} from "rxjs";
import {map, switchMap} from "rxjs/operators";
import {PageNotification} from "../model/pageNotification";
import {Notification} from "../model/notification";

const API_URL = "http://localhost:8080/api/notifications"

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  // Báo cho header tải lại số thông báo chưa đọc khi trang khác vừa đánh dấu đã đọc
  readonly changed = new Subject<void>()

  constructor(private http: HttpClient) {
  }

  // Toàn bộ thông báo của người dùng (backend chỉ có API phân trang):
  // tải trang đầu, nếu còn thì tải lại 1 lần với size = tổng số
  getAllNotifications(idUserReceiver: any): Observable<Notification[]> {
    const FIRST = 50
    return this.getAllNotificationPage(idUserReceiver, 0, FIRST).pipe(
      switchMap(first => {
        const loaded = first?.content ?? []
        const total = first?.page?.totalElements ?? loaded.length
        return total > loaded.length
          ? this.getAllNotificationPage(idUserReceiver, 0, total).pipe(map(p => p?.content ?? []))
          : of(loaded)
      })
    )
  }

  // Id của mọi thông báo chưa đọc
  getUnreadIds(idUserReceiver: any): Observable<string[]> {
    return this.getAllNotifications(idUserReceiver).pipe(
      map(list => list.filter(n => n?.status == 'ACTIVE' && n?.id).map(n => n.id as string))
    )
  }

  getAllNotificationPage(idUserReceiver: any, page: any, size: any): Observable<PageNotification> {
    return this.http.get<PageNotification>(API_URL +
      `/getAllNotificationPage?idUserReceiver=${idUserReceiver}&page=${page}&size=${size}`)
  }

  updateNotification(idNotification: any): Observable<any> {
    return this.http.put<any>(API_URL + `/updateNotification?idNotification=${idNotification}`, {})
  }

  updateAllStatus(ids: any[]): Observable<any> {
    return this.http.put<any>(API_URL + `/updateAllStatus`, ids);
  }
}
