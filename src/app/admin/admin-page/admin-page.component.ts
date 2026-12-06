import {Component, OnInit} from '@angular/core';
import {AdminService} from "../../service/admin.service";
import {PageUser} from "../../model/page-user";
import {UserDTO} from "../../model/user-dto";

@Component({
  selector: 'app-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.css']
})
export class AdminPageComponent implements OnInit {

  currentPage?: number = 0;
  currentPageAddOne?: number = 1;
  size?: number = 0;
  pageUser?: PageUser
  userDTOs?: UserDTO[]
  idUserLogin?: any
  // Vai trò đang lọc (undefined = tất cả)
  roleFilter?: string

  constructor(private adminService: AdminService) {
    this.idUserLogin = localStorage.getItem("idUser")
    let beforeUrl = window.location.pathname;
    localStorage.setItem("beforeUrl", beforeUrl)
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  action(idUser: any, action: any) {
    this.adminService.action(this.idUserLogin, idUser, action).subscribe(() => {
      this.loadUsers();
    })
  }

  // Chọn "Tất cả": bỏ lọc vai trò, quay về trang đầu
  changeToGetAllUser() {
    this.roleFilter = undefined
    this.goToFirstPage()
  }

  getAllUserByRole(role: any) {
    this.roleFilter = role
    this.goToFirstPage()
  }

  // Bấm "Tìm": giữ bộ lọc vai trò hiện tại, tìm lại từ trang đầu
  search() {
    this.goToFirstPage()
  }

  private goToFirstPage() {
    this.currentPage = 0
    this.currentPageAddOne = 1
    this.loadUsers()
  }

  // Tải trang hiện tại, giữ nguyên bộ lọc vai trò và từ khóa đang dùng
  loadUsers() {
    const page = this.currentPage ?? 0
    if (this.roleFilter) {
      this.adminService.getAllUserByRole(page, 10, this.roleFilter, this.idUserLogin, this.getSearchText())
        .subscribe(rs => this.setPage(rs))
    } else {
      this.adminService.getAllUser(page, 10, this.getSearchText(), this.idUserLogin)
        .subscribe(rs => this.setPage(rs))
    }
  }

  private getSearchText(): string {
    const searchElement = document.getElementById("search") as HTMLInputElement | null;
    return searchElement?.value || '';
  }

  private setPage(rs: PageUser) {
    this.pageUser = rs;
    this.userDTOs = this.pageUser?.content;
    this.size = this.pageUser?.content?.length
  }

  previousPage() {
    if (this.currentPage != null && this.currentPage > 0) {
      this.currentPage--;
      this.currentPageAddOne = this.currentPage + 1
      this.loadUsers();
    }
  }

  nextPage() {
    const totalPages = this.pageUser?.page?.totalPages ?? 0
    if (this.currentPage != null && this.currentPage + 1 < totalPages) {
      this.currentPage++;
      this.currentPageAddOne = this.currentPage + 1
      this.loadUsers();
    }
  }
}
